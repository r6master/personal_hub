const logger = require('../utils/logger')('email_verification.js');
const query = require('../query');
const {
    AUTHENTICATE
} = require('../services/authentication');
module.exports = app => {
    app.put('/api/test_email_auth', AUTHENTICATE, async (req, res) => {
        const {
            is_system_admin
        } = req.user;
        
        const {
            email
        } = req.body;

        try {
            if (is_system_admin) {
                await query.verify_user_email(email);
                return res.status(200).send({
                    is_success: true
                });
            } else {
                return res.status(200).send({
                    is_success: false,
                    message: 'You do not have permission'
                });
            }

        } catch (err) {
            logger.error(`Error while verifiying email: ${err}`);
            return res.status(200).send({
                is_success: false,
                message: err.message
            });
        }
    });
};