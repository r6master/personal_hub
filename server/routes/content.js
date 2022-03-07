const passport = require("passport");
const query = require("../query");
const apiFilter = require("../utils/api_filter");
const getExtension = require("../utils/get_extension");
const AUTHENTICATE = passport.authenticate("jwt", {
    session: false,
});
const logger = require("../utils/logger")("content.js");
const storage = require("../utils/storage");
const {
    randomColor
} = require("../utils/random_string");

module.exports = (app) => {
    app.get("/api/contents", AUTHENTICATE, async (req, res) => {
        const {
            id
        } = req.user;
        let {
            type,
            keyword,
            creator_name,
            privacy_level,
            sort_key,
            sort_order,
            page,
            limit
        } = req.query;

        try {
            let total_count;
            let content_list;

            // validate filters
            type = apiFilter.validateTypeFilter(type);
            privacy_level = apiFilter.validateFilter(privacy_level, true);
            creator_name = apiFilter.validateFilter(creator_name, false);
            type = apiFilter.validateFilter(type, false);
            keyword = apiFilter.validateFilter(keyword, false);

            sort_key = apiFilter.validateSortKey('content', sort_key);

            //get guide list
            total_count = await query.get_content_count({
                user_id: id,
                type,
                keyword,
                creator_name,
                privacy_level,
            });
            content_list = await query.get_content_list({
                user_id: id,
                type,
                keyword,
                creator_name,
                privacy_level,
                sort_key,
                sort_order,
                page,
                limit,
            });

            await Promise.all(
                content_list.rows.map(async (element) => {
                    element.thumbnail_url = await storage.convertResourceAddress(
                        element.thumbnail_url
                    );

                    if(element.url){
                        element.extension = getExtension(element.url);
                    }

                    element.url = await storage.convertResourceAddress(
                        element.url
                    );
                    

                    if (element.profile_url !== null) {
                        element.profile_url = await storage.convertResourceAddress(
                            element.profile_url
                        );
                    } else {
                        element["profile_color"] = randomColor(
                            element.first_name + element.last_name
                        );
                    }
                })
            );

            logger.info("Content list requested");
            return res.status(200).send({
                is_success: true,
                result: {
                    page,
                    limit,
                    contents: await Promise.all(
                        content_list.rows.map(async (content) => {
                            const liked_content = await query.check_liked_content(
                                content.id,
                                req.user.id
                            );
                            const is_liked = liked_content.rowCount === 0 ? false : true;
                            return {
                                ...content,
                                is_liked,
                                download_count: parseInt(content.download_count),
                                like_count: parseInt(content.like_count),
                                comment_count: parseInt(content.comment_count),
                            };
                        })
                    ),
                    total_count: total_count.rows[0].total_count,
                },
                message: "",
            });
        } catch (err) {
            logger.error(`Error while fetching contents list: ${err}`);
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });
};