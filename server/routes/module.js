const passport = require('passport');
const query = require('../query');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

module.exports = app => {
  app.get('/api/modules', AUTHENTICATE, async (_req, res) => {
    try {
      const modules = await query.get_modules();
      return res.status(200).send(modules.rows);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.get('/api/company_module', AUTHENTICATE, async (req, res) => {
    if (!req.query.company_id) {
      return res.status(400).send('Company ID is required');
    }

    try {
      const company_modules = await query.get_company_module(req.query.company_id);
      return res.status(200).send(company_modules.rows);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.post('/api/module', AUTHENTICATE, async (req, res) => {
    const { company_id, module_id } = req.body;

    try {
      await query.delete_company_module(company_id);
      module_id.forEach(async id => await query.create_company_module(company_id, id));
      return res.status(201).send(`Module ${module_id} has been added to company ${company_id}`);
    } catch (err) {
      return res.status(400).send(err);
    }
  });
};