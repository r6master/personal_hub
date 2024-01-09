const { AUTHENTICATE } = require("../services/authentication");
const query = require("../query");
const logger = require("../utils/logger")("favorite.js");
const apiFilter = require("../utils/api_filter");
const storage = require("../utils/storage");
module.exports = (app) => {
    app.get("/api/favorite_users", AUTHENTICATE, async (req, res) => {
        const { id } = req.user;

        let { keyword, availability, sort_key, sort_order, page, limit } = req.query;

        try {
            keyword = apiFilter.validateFilter(keyword, false);
            availability = apiFilter.validateDefaultValueFilter(availability, 0);
            sort_order = apiFilter.validateSortOrder(sort_order);
            sort_key = apiFilter.validateSortKey("user", sort_key);
            page = apiFilter.validateDefaultValueFilter(page, 0);
            limit = apiFilter.validateDefaultValueFilter(limit, 10);

            //전체 데이터 가져오기
            const usersResult = await query.get_profile_favorite_users(
                id,
                sort_key,
                sort_order,
                keyword,
                availability,
            );

            //해당 페이지 데이터 가져오기
            const users = usersResult.rows.filter((user, index) => {
                if (index >= page * limit && index < (page + 1) * limit) {
                    return user;
                }
            });

            const profileUrlConvertedUsers = await Promise.all(users.map(async(user)=> {
                if(user.profile_url){
                    user.profile_url = await(storage.convertResourceAddress(
                        user.profile_url
                    ))
                }
                return user
            }))

            return res.status(201).send({
                is_success: true,
                result: {
                    page:parseInt(page,10),
                    limit:parseInt(limit,10),
                    users: profileUrlConvertedUsers,
                    total_count: usersResult.rowCount,
                },
                message: "",
            });
        } catch (err) {
            logger.error(
                `Error while selecting user favorite user list: ${err}`
            );
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.post("/api/favorite_user", AUTHENTICATE, async (req, res) => {
        try {
            const { id } = req.user;
            const { user_id } = req.body;

            // FIXME: 반복문 없이 한 번에 처리할 수 있도록 수정
            // user_id.forEach(async(userId)=> {
                const users = await query.insert_profile_favorite_user(
                    id,
                    user_id
                );
            // })
            // const users = await query.insert_profile_favorite_user(
            //     id,
            //     user_id
            // );

            return res.status(201).send({
                is_success: true,
                message: "",
            });
        } catch (err) {
            logger.error(`Error while inserting user favorite user: ${err}`);
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.delete("/api/favorite_user", AUTHENTICATE, async (req, res) => {
        try {
            const { id } = req.user;
            const { user_id } = req.body;

            const users = await query.delete_profile_favorite_user(
                id,
                user_id
            );

            return res.status(201).send({
                is_success: true,
                message: "",
            });
        } catch (err) {
            logger.error(`Error while inserting user favorite user: ${err}`);
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.get("/api/favorite_users_assignable", AUTHENTICATE, async (req, res) => {
            const { id, company_id } = req.user;

            let { keyword, limit } = req.query;

            try {
                keyword = apiFilter.validateFilter(keyword, false);
                limit = apiFilter.validateDefaultValueFilter(limit, 5);

                const result =
                    await query.get_favorite_users_assignable(
                        id, company_id ? company_id : null,
                        limit,
                        keyword
                    );

                    const profileUrlConvertedUsers = await Promise.all(result.rows.map(async(user)=> {
                        if(user.profile_url){
                            user.profile_url = await(storage.convertResourceAddress(
                                user.profile_url
                            ))
                        }
                        return user
                    }))

                return res.status(200).send({
                    is_success: true,
                    result: {
                        users: profileUrlConvertedUsers,
                    },
                    message: "",
                });
            } catch (err) {
                logger.error(
                    `Error while selecting user favorite user list: ${err}`
                );
                return res.status(200).send({
                    is_success: false,
                    message: err.message,
                });
            }
        }
    );
};
