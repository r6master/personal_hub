const passport = require('passport');
const query = require('../query');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

module.exports = app => {
  app.get('/api/permissions', AUTHENTICATE, async (_req, res) => {
    try {
      const permissions = await query.get_permissions();
      return res.status(200).send(permissions.rows);
    } catch (err) {
      console.log(err)
      return res.status(400).send(err);
    }
  });
};