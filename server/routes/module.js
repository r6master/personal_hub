const passport = require('passport');
const query = require('../query');

module.exports = app => {
  app.get('/api/module', passport.authenticate('jwt', { session: false }), async (req, res) => {
    if (req.query.id === undefined) {
      return res.status(400).send('Company ID is required');
    }
    try {
      const module = await query.get_company_module(req.query.id);
      return res.status(200).send(module.rows);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.post('/api/module', passport.authenticate('jwt', { session: false }), async (req, res) => {
    const { company_id, module_id } = req.body;

    try {
      await query.create_company_module(company_id, module_id);
      return res.status(201).send(`Module ${module_id} has been added to company ${company_id}`);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.delete('/api/module', passport.authenticate('jwt', { session: false }), async (req, res) => {
    const { company_id, module_id } = req.body;

    try {
      await query.delete_company_module(company_id, module_id);
      return res.status(201).send(`Removed module ${module_id} from company ${company_id}`);
    } catch (err) {
      return res.status(400).send(err);
    }
  });
};