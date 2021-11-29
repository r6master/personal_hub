const passport = require('passport');
const query = require('../query');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

module.exports = app => {
  app.get('/api/modules', AUTHENTICATE, async (_req, res) => {
    try {
      const modules = await query.get_modules();
      return res.status(200).send({is_success:true, modules: modules.rows});
    } catch (err) {
      return res.status(200).send({is_success:false, message:err.message});
    }
  });
};