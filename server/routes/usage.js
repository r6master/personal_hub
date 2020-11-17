const passport = require('passport');
const query = require('../query');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

module.exports = app => {
  app.get('/api/usage', AUTHENTICATE, async (req, res) => {
    try {
      const request = await query.get_system_usage(req.query.id);
      return res.status(200).send(request.rows);
    } catch (err) {
      return res.status(400).send(err);
    }
  });
};
