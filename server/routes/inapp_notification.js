const passport = require("passport");
const AUTHENTICATE = passport.authenticate("jwt", {
    session: false,
});

const apiFilter = require("../utils/api_filter");
const logger = require("../utils/logger")("inapp_notification.js");

module.exports = (app) => {
    app.get("/api/inapp_notis", AUTHENTICATE, async (req, res) => {
        try {
            const {
                id
            } = req.user;
            let {
                is_display_read
            } = req.query;

            let total_count;
            let noti_list;

            // validate filters
            is_display_read = apiFilter.validateBoolFilter(is_display_read);
            
            //1. get inApp noti list space list
          

            return res.status(200).send({
                is_success: true,
                result: {
                    notifications: noti_list,
                    total_count,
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

    app.put("/api/inapp_noti", AUTHENTICATE, async (req, res) => {
        try {
            const {
                id,
            } = req.user;

            let {
                noti_id,
                is_read_all,
            } = req.body;
            
            // validate filters
            noti_id = apiFilter.validateFilter(noti_id);
            is_read_all = apiFilter.validateBoolFilter(is_read_all);

            // mark read

            logger.info(`notification successfully marked as read: ${noti_id}`);
            return res.status(201).send({
                is_success: true,
                message: "notification successfully marked as read",
            });
        } catch (err) {
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });


    app.delete("/api/inapp_noti", AUTHENTICATE, async (req, res) => {
        try {
            const {
                id,
            } = req.user;

            let {
                noti_id,
                is_delete_all,
            } = req.body;
            
            // validate filters
            noti_id = apiFilter.validateFilter(noti_id);
            is_delete_all = apiFilter.validateBoolFilter(is_delete_all);

            // mark read

            logger.info(`notification successfully deleted: ${noti_id}`);
            return res.status(201).send({
                is_success: true,
                message: "notification successfully deleted",
            });
        } catch (err) {
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });
};