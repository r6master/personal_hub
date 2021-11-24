const passport = require('passport');
const query = require('../query');
const AUTHENTICATE = passport.authenticate('jwt', {
    session: false
});

module.exports = app => {
    app.get('/api/permission', AUTHENTICATE, async (req, res) => {
        try {
            const permissions = await query.get_company_feature_based_on_module(
                req.query.company_id
            );
            return res.status(200).send({
                is_success: true,
                permissions: permissions.rows,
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