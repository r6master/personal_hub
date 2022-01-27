const passport = require("passport");
const query = require("../query");
const keys = require("../../config/keys");
const storage = require("../utils/storage");
const sortKey = require("../utils/check_sort_key");
const AUTHENTICATE = passport.authenticate("jwt", {
    session: false,
});
const logger = require("../utils/logger")("content.js");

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
            let contents_list;
            
            //FIXME : this logic should be removed after frontside
            //Convertsion old type to new one
            if (type) {
                if (type.toUpperCase() === "AR" || type.toUpperCase() === "3DA") {
                    type = '3da';
                } else {
                    type = type.toLowerCase();
                }
            } else {
                type = null;
            }
           
            if(privacy_level == undefined || privacy_level == 'null') {
                privacy_level = null;
            } else {
                privacy_level = privacy_level.toUpperCase();
            }
            if(creator_name == undefined || creator_name == 'null') {
                creator_name = null;
            }
            if(keyword == undefined || keyword == 'null') {
                keyword = null;
            }
            if(!sortKey.checkSortKey('content', sort_key)) {
                sort_key = null;
            }

            //get guide list
            total_count = await query.get_content_count({
                user_id: id,
                type,
                keyword,
                creator_name,
                privacy_level,
            });
            contents_list = await query.get_content_list({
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

            logger.info("Content list requested");
            return res.status(200).send({
                is_success: true,
                contents: {
                    page,
                    limit,
                    results: await Promise.all(
                        contents_list.rows.map(async (content) => {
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