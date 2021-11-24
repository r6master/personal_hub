const passport = require('passport');
const query = require('../query');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

module.exports = app => {
  app.get('/api/usage', AUTHENTICATE, async (req, res) => {
    try {
      const company_id =
        req.query.company_id === 'null' ? null : req.query.company_id;
      const user_id = req.query.user_id === 'null' ? null : req.query.user_id;
      const request = await query.get_system_usage(company_id, user_id);
      return res.status(200).send({is_success:true, usage:request.rows[0], message:''});
    } catch (err) {
      return res.status(200).send({is_success:false, message:err.message});
    }
  });
};
