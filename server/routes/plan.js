const passport = require('passport');
const query = require('../query');
const apiFilter = require("../utils/api_filter");
const logger = require('../utils/logger')('user.js');
const AUTHENTICATE = passport.authenticate('jwt', {
    session: false
});

module.exports = app => {
    // Get all plan list
    app.get('/api/plans', AUTHENTICATE, async (req, res) => {
        try {
            let plans = await query.get_plan_list();
            return res.status(200).send({
                is_success: true,
                result: plans.rows,
                message: ''
            });
        } catch (err) {
            return res.status(200).send({
                is_success: false,
                message: err.message
            });
        }
    });

};