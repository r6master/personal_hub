const passport = require('passport');
const query = require('../query');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

module.exports = app => {
  app.get('/api/scenario_auth', AUTHENTICATE, async (req, res) => {
    if (!req.query.id) {
      return res.status(400).send('Scenario ID is required');
    }

    try {
      const data = await query.get_scenario_auth(req.query.id);
      return res.status(200).send(data.rows);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.post('/api/scenario_auth', AUTHENTICATE, async (req, res) => {
    const { scenario_id, company_id, l1_id, l2_id, l3_id, l4_id } = req.body;

    if (!scenario_id) {
      return res.status(400).send('Scenario ID is required');
    }

    try {
      await query.create_scenario_auth(scenario_id, company_id, l1_id, l2_id, l3_id, l4_id);
      return res.status(201).send('Scenario auth has been created');
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.delete('/api/scenario_auth', AUTHENTICATE, async (req, res) => {
    const { scenario_id, company_id } = req.body.formData;

    if (!scenario_id) {
      return res.status(400).send('Scenario ID is required');
    }

    try {
      await query.delete_scenario_auth(scenario_id, company_id);
      return res.status(200).send('Scenario auth has been deleted');
    } catch (err) {
      console.error(err);
      return res.status(400).send(err);
    }
  });

  app.delete('/api/scenario_auth_group', AUTHENTICATE, async (req, res) => {
    const { scenario_id, company_id, l1_id, l2_id, l3_id, l4_id } = req.body.formData;

    if (!scenario_id) {
      return res.status(400).send('Scenario ID is required');
    }

    try {
      await query.delete_scenario_auth_group(scenario_id, company_id, l1_id, l2_id, l3_id, l4_id);
      return res.status(200).send('Scenario auth has been deleted');
    } catch (err) {
      console.error(err);
      return res.status(400).send(err);
    }
  });
};