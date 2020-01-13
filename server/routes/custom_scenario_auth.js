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

  app.post('/api/custom_scenario_auth', AUTHENTICATE, async (req, res) => {
    const { scenario_id, user_id, role } = req.body;

    if (!scenario_id) {
      return res.status(400).send('Scenario ID is required');
    }

    try {
      await query.create_custom_scenario_auth(scenario_id, user_id, role);
      return res.status(201).send('Custom auth has been added');
    } catch (err) {
      console.error(err)
      return res.status(400).send(err);
    }
  });

  app.put('/api/custom_scenario_auth', AUTHENTICATE, async (req, res) => {
    const { scenario_id, user_id, role } = req.body;

    if (!scenario_id) {
      return res.status(400).send('Scenario ID is required');
    }

    try {
      await query.modify_custom_scenario_auth_role(scenario_id, user_id, role);
      return res.status(200).send('Custom auth has been modified');
    } catch (err) {
      console.error(err)
      return res.status(400).send(err);
    }
  });

  app.delete('/api/custom_scenario_auth', AUTHENTICATE, async (req, res) => {
    const { scenario_id, user_id } = req.body;

    if (!scenario_id) {
      return res.status(400).send('Scenario ID is required');
    }

    try {
      await query.delete_custom_scenario_auth(scenario_id, user_id);
      return res.status(200).send('Custom auth has been removed');
    } catch (err) {
      console.error(err)
      return res.status(400).send(err);
    }
  });
};