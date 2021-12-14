const passport = require('passport');
const query = require('../query');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

module.exports = app => {
  app.get('/api/privacy_level', AUTHENTICATE, async (req, res) => {
    try {
      const data = await query.get_privacy_level();
      return res.status(200).send({is_success:true, privacy_level:data.rows, message:''});
    } catch (err) {
      return res.status(200).send({is_success:false, message:err.message});
    }
  });
};