const query = require("../query");
const apiFilter = require("../utils/api_filter");
const logger = require("../utils/logger")("assign_user.js");
const { AUTHENTICATE } = require("../services/authentication");
const storage = require("../utils/storage");

module.exports = (app) => {
    app.get("/api/company_assignable_users", AUTHENTICATE, async (req, res) => {
        const { id } = req.user;
        let { company_id, keyword, limit } = req.query;

        try {
            company_id = apiFilter.validateFilter(company_id);
            keyword = apiFilter.validateFilter(keyword, false);
            limit = apiFilter.validateDefaultValueFilter(limit, 5);

            const result = await query.get_company_assignable_users(
                id,
                company_id,
                limit,
                keyword
            );

            return res.status(200).send({
                is_success: true,
                result: {
                    users: result.rows,
                },
                message: "",
            });
        } catch (err) {
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.get("/api/group_assignable_users", AUTHENTICATE, async (req, res) => {
        let { company_id, group_id, keyword, limit } = req.query;

        try {
            company_id = apiFilter.validateFilter(company_id);
            group_id = apiFilter.validateFilter(group_id);
            keyword = apiFilter.validateFilter(keyword, false);
            limit = apiFilter.validateDefaultValueFilter(limit, 5);

            const result = await query.get_group_assignable_users(
                company_id,
                group_id,
                limit,
                keyword
            );

            return res.status(200).send({
                is_success: true,
                result: {
                    users: result.rows,
                },
                message: "",
            });
        } catch (err) {
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.get("/api/company_user", AUTHENTICATE, async (req, res) => {
        let { company_id, status, keyword, sort_key, sort_order, page, limit } =
            req.query;

        try {
            company_id = apiFilter.validateFilter(company_id, false);
            //status : (all | active | suspended | not authorized)
            status = apiFilter.validateFilter(status, false);
            keyword = apiFilter.validateFilter(keyword, false);
            sort_order = apiFilter.validateSortOrder(sort_order);
            sort_key = apiFilter.validateSortKey("user", sort_key);
            page = apiFilter.validateDefaultValueFilter(page, 0);
            limit = apiFilter.validateDefaultValueFilter(limit, 10);

            const total_count = await query.get_company_user_count(
                company_id,
                status,
                keyword
            );
            const users = await query.get_company_user(
                company_id,
                sort_key,
                sort_order,
                page,
                limit,
                status,
                keyword
            );

            for (let key in users.rows) {
                users.rows[key].profile_url =
                    await storage.convertResourceAddress(
                        users.rows[key].profile_url
                    );
            }

            return res.status(200).send({
                is_success: true,
                result: {
                    page,
                    limit,
                    users: users.rows,
                    total_count: parseInt(total_count.rows[0].total_count),
                },
                message: "",
            });
        } catch (err) {
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.put("/api/company_user", AUTHENTICATE, async (req, res) => {
        let { company_id, user_id } = req.body;

        try {
            if (!company_id) {
                return res.status(200).send({
                    is_success: false,
                    message: "company_id is required",
                });
            }

            if (!user_id) {
                return res.status(200).send({
                    is_success: false,
                    message: "user_id is required",
                });
            }

            const result = await query.assign_company_user(company_id, user_id);

            const company_roles = await query.get_company_roles_by_company_id(
                company_id
            );

            const default_role = company_roles.rows.find(
                (element) => element.is_default === true
            );
            await query.create_user_role(user_id, default_role.id);

            return res.status(200).send({
                is_success: true,
                result: result.rows[0],
                message: "",
            });
        } catch (err) {
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.delete("/api/company_user", AUTHENTICATE, async (req, res) => {
        let { company_id, user_id } = req.body;

        try {
            const result = await query.delete_user_from_company(
                company_id,
                user_id
            );
            await query.delete_user_role_by_value(user_id);
            await query.remove_user_from_user_group_by_user_id(user_id);

            return res.status(200).send({
                is_success: true,
                message: "",
            });
        } catch (err) {
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    // Get users company user by company id
    app.get("/api/space_invitable_users", AUTHENTICATE, async (req, res) => {
        try {
            const { id, company_id } = req.user;
            let { space_id, keyword, limit } = req.query;

            space_id = apiFilter.validateFilter(space_id);
            keyword = apiFilter.validateFilter(keyword, false);
            limit = apiFilter.validateDefaultValueFilter(limit, 5);

            if (!space_id || !keyword)
                throw new Error("space_id and keyword is required");

            let users;
            users = await query.get_space_users_invitable(id, company_id, space_id, limit, keyword);
            // users = await query.get_space_users_invitable(
            //     id,
            //     company_id,
            //     space_id,
            //     limit,
            //     keyword
            // );

            await Promise.all(
                users.rows.map(async (element) => {
                    if (element.profile_url !== null) {
                        element.profile_url =
                            await storage.convertResourceAddress(
                                element.profile_url
                            );
                    }
                })
            );

            return res.status(200).send({
                is_success: true,
                users: users.rows,
                message: "",
            });
        } catch (err) {
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    //FIXME DELETE
    // Get user domain user by company id
    app.get("/api/assign_user_domain_user", AUTHENTICATE, async (req, res) => {
        try {
            let users;
            users = await query.get_invite_user_list_by_email(
                req.query.email,
                req.query.space_id
            );

            await Promise.all(
                users.rows.map(async (element) => {
                    if (element.profile_url !== null) {
                        element.profile_url =
                            await storage.convertResourceAddress(
                                element.profile_url
                            );
                    }
                })
            );

            return res.status(200).send({
                is_success: true,
                users: users.rows,
                message: "",
            });
        } catch (err) {
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });
};
