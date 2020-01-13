const passport = require('passport');
const query = require('../query');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

module.exports = app => {
  app.get('/api/custom_scenario_auth', AUTHENTICATE, async (req, res) => {
    if (!req.query.id) {
      return res.status(400).send('Scenario ID is required');
    }

    try {
      const data = await query.get_custom_scenario_auth(req.query.id);
      return res.status(200).send(data.rows);
    } catch (err) {
      return res.status(400).send(err);
    }
  });
};