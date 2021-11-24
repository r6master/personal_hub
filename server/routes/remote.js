const passport = require('passport');
const query = require('../query');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

module.exports = app => {
  app.get('/api/remote', AUTHENTICATE, async (req, res) => {
    try {
      const domain = `%@${req.user.email.split('@')[1]}`;
      const remote_users = await query.get_remote_user_list(domain, req.user.id);
      return res.status(200).send({is_success:true, users:remote_users.rows, message:''});
    } catch (err) {
      return res.status(200).send({is_success:false, message:err.message});
    }
  });
};