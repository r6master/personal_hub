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
      return res.status(400).send({ message: 'Company ID is required' });
    }

    try {
      const company_modules = await query.get_company_module(req.query.company_id);
      return res.status(200).send(company_modules.rows);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.post('/api/module', AUTHENTICATE, async (req, res) => {
    const { company_id, modules } = req.body;

    try {
      await query.delete_company_module(company_id);
      modules.forEach(async ({ id }) => await query.create_company_module(company_id, id));
      return res.status(201).send({ message: `Company ${company_id}'s modules changed successfully` });
    } catch (err) {
      return res.status(400).send(err);
    }
  });
};