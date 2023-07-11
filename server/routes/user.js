const query = require("../query");
const apiFilter = require("../utils/api_filter");
const logger = require("../utils/logger")("user.js");
const { AUTHENTICATE } = require("../services/authentication");

module.exports = (app) => {
    // Get all users by company id
    app.get("/api/users", AUTHENTICATE, async (req, res) => {
        try {
            let users;
            if (req.query.company_id) {
                users = await query.get_user_list_by_company_id(
                    req.query.company_id
                );
            } else {
                users = await query.get_all_users_list();
            }
            return res
                .status(200)
                .send({ is_success: true, users: users.rows, message: "" });
        } catch (err) {
            return res
                .status(200)
                .send({ is_success: false, message: err.message });
        }
    });

    // Get user with matching email
    app.get("/api/user", AUTHENTICATE, async (req, res) => {
        try {
            const { id } = req.query;
            const user = await query.get_user_by_value("id", id);
            const group_roles = await query.get_user_group_and_role(id);
            const { password, ...without_password } = user.rows[0];
            const data = { ...without_password, group_roles: group_roles.rows };
            return res
                .status(200)
                .send({ is_success: true, user: data, message: "" });
        } catch (err) {
            return res
                .status(200)
                .send({ is_success: false, message: err.message });
        }
    });

    //Remove user from company
    app.delete("/api/user", AUTHENTICATE, async (req, res) => {
        if (!req.body.id) {
            return res
                .status(200)
                .send({ is_success: false, message: "Please provide user id" });
        }

        try {
            await query.remove_user_from_company(req.body.id);
            logger.info(`User removed: ${req.body.id}`);
            return res.status(200).send({
                is_success: true,
                message: "User has been removed form the company",
            });
        } catch (err) {
            logger.error(`Error while removing user: ${err}`);
            return res
                .status(200)
                .send({ is_success: false, message: err.message });
        }
    });

    app.put("/api/suspend_user", AUTHENTICATE, async (req, res) => {
        try {
            await query.ban_user(req.body.id);
            logger.info(`User suspended: ${req.body.id}`);
            return res.status(201).send({
                is_success: true,
                message: "User has been successfully banned",
            });
        } catch (err) {
            logger.error(`Error while suspending user: ${err}`);
            return res
                .status(200)
                .send({ is_success: false, message: err.message });
        }
    });

    app.put("/api/unsuspend_user", AUTHENTICATE, async (req, res) => {
        try {
            await query.unban_user(req.body.id);
            logger.info(`User unsuspended: ${req.body.id}`);
            return res.status(201).send({
                is_success: true,
                message: "User has been successfully unbanned",
            });
        } catch (err) {
            logger.error(`Error while suspending user: ${err}`);
            return res
                .status(200)
                .send({ is_success: false, message: err.message });
        }
    });

    app.get("/api/personal_access_log", AUTHENTICATE, async (req, res) => {
        let { user_id, sort_key, sort_order, page, limit } = req.query;

        try {
            sort_order = apiFilter.validateDefaultValueFilter(
                sort_order,
                "desc"
            );
            sort_key = apiFilter.validateDefaultValueFilter(
                sort_key,
                "time_access"
            );
            sort_key = apiFilter.validateSortKey("user", sort_key);
            page = apiFilter.validateDefaultValueFilter(page, 0);
            limit = apiFilter.validateDefaultValueFilter(limit, 10);

            const result = await query.get_personal_access_log(
                user_id,
                sort_key,
                sort_order,
                page,
                limit
            );
            const count = await query.get_personal_access_count(user_id);

            return res.status(200).send({
                is_success: true,
                result: {
                    page,
                    limit,
                    logs: result.rows,
                    total_count: parseInt(count.rows[0].total_count),
                },
                message: "",
            });
        } catch (err) {
            return res
                .status(200)
                .send({ is_success: false, message: err.message });
        }
    });

    app.get("/api/company_access_log", AUTHENTICATE, async (req, res) => {
        let { company_id, sort_key, sort_order, page, limit } = req.query;

        try {
            sort_order = apiFilter.validateDefaultValueFilter(
                sort_order,
                "desc"
            );
            sort_key = apiFilter.validateDefaultValueFilter(
                sort_key,
                "time_access"
            );
            sort_key = apiFilter.validateSortKey("user", sort_key);
            page = apiFilter.validateDefaultValueFilter(page, 0);
            limit = apiFilter.validateDefaultValueFilter(limit, 10);

            const result = await query.get_company_access_log(
                company_id,
                sort_key,
                sort_order,
                page,
                limit
            );
            const count = await query.get_company_access_count(company_id);

            return res.status(200).send({
                is_success: true,
                result: {
                    page,
                    limit,
                    logs: result.rows,
                    total_count: parseInt(count.rows[0].total_count),
                },
                message: "",
            });
        } catch (err) {
            return res
                .status(200)
                .send({ is_success: false, message: err.message });
        }
    });

    app.put("/api/invite_user", AUTHENTICATE, async (req, res) => {
        const { company_id, sender, receiver } = req.body;

        try {
            if (!company_id) {
                return res
                .status(200)
                .send({ is_success: false, message: 'Not possible to bind company info' });
            }

            //send
            for(let i=0; i<receiver.length; i++) {
                const targetUser = receiver[i];
                let email;

                //check user status
                const checkResult = await query.check_if_existed_user(targetUser);

                //check already joined
                if (checkResult.rowCount == 1) {
                    const isAssigned = checkResult.rows[0].company_id;

                    //not assigned yet
                    if (!isAssigned) {
                        //assign to target company
                        await query.user_assign_company(company_id, targetUser);

                        //compose email
                        email = 'ASSIGNED EMAIL HERE';
                    }
                } else {
                    //not joined yet
                    //compose email
                    email = 'USER INVITATION EMAIL HERE';
                }

                if (email) {
                    //send email
                }
            }
       
            return res.status(200).send({
                is_success: true,
                message: "",
            });
        } catch (err) {
            return res
                .status(200)
                .send({ is_success: false, message: err.message });
        }
    });
};
