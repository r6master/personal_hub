const passport = require("passport");
const AUTHENTICATE = passport.authenticate("jwt", {
    session: false,
});
const firebase = require("../utils/firebase_transporter");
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

            let noti_list;

            // validate filters
            is_display_read = apiFilter.validateBoolFilter(is_display_read);

            let query;
            if (is_display_read) {
                // display all
                query = null;
            } else {
                // display unread only
                query = ['time_read', '==', null];
            }
            
            //get inApp noti list space list
            noti_list = await firebase.readData(['users', id, 'notification'], query);

            return res.status(200).send({
                is_success: true,
                result: {
                    notifications: noti_list,
                    total_count: noti_list.length,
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
                is_read,
                is_read_all,
            } = req.body;
            
            // validate filters
            noti_id = apiFilter.validateFilter(noti_id);
            is_read = apiFilter.validateBoolFilter(is_read);
            is_read_all = apiFilter.validateBoolFilter(is_read_all);

            if (noti_id) {
                let query;
                let data = {time_read: Date.now()};

                if(is_read_all) {
                    query = ['users', id, 'notification'];
                } else {
                    query = ['users', id, 'notification', noti_id];
                }

                if(is_read != null && is_read == false) {
                    //mark unread
                    data = {time_read: null};
                }
    
                // mark read noti
                const result = await firebase.updateData(query, data);
                
                logger.info(`notification successfully updated: ${noti_id}`);
                return res.status(200).send({
                    is_success: true,
                    message: "notification successfully updated",
                });
            } else {
                logger.info('notification id is not provided');
                return res.status(200).send({
                    is_success: false,
                    message: 'notification id is not provided',
                });
            }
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

            if (noti_id) {
                let query;

                if(is_delete_all) {
                    query = ['users', id, 'notification'];
                } else {
                    query = ['users', id, 'notification', noti_id];
                }

                // delete noti
                const result = await firebase.deledeData(query);

                logger.info(`notification successfully deleted: ${noti_id}`);
                return res.status(200).send({
                    is_success: true,
                    message: "notification successfully deleted",
                });
            } else {
                logger.info('notification id is not provided');
                return res.status(200).send({
                    is_success: false,
                    message: 'notification id is not provided',
                });
            }

        } catch (err) {
            logger.error(err.message);

            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });
};