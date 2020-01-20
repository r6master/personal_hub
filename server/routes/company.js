const passport = require('passport');
const query = require('../query');

module.exports = app => {
  app.get('/api/company', passport.authenticate('jwt', { session: false }), async (req, res) => {
    if (req.query.id === undefined) {
      try {
        const company = await query.get_company_list();
        return res.status(200).send(company.rows);
      } catch (err) {
        return res.status(400).send(err);
      }
    } else {
      try {
        const company = await query.get_company_by_value('id', req.query.id);
        return res.status(200).send(company.rows);
      } catch (err) {
        return res.status(400).send(err);
      }
    }
  });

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

  app.post('/api/company', passport.authenticate('jwt', { session: false }), async (req, res) => {
    const { id, name, description, domain } = req.body;

    try {
      const company = await query.get_company_by_value('name', name);
      if (company.rowCount > 0) {
        return res.status(400).send('Company already exists!');
      } else {
        const new_company = await query.save_company_data(id, name.toLowerCase(), description, domain.toLowerCase());
        return res.status(201).send(new_company.rows);
      }
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.delete('/api/company', passport.authenticate('jwt', { session: false }), async (req, res) => {
    try {
      await query.delete_company(req.query.id);
      return res.status(201).send(`Company ID: ${req.query.id} has been deleted`);
    } catch (err) {
      return res.status(400).send(err);
    }
  });
};