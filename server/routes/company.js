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
        const company = await query.get_company_by_id(req.query.id);
        return res.status(200).send(company.rows);
      } catch (err) {
        return res.status(400).send(err);
      }
    }
  });

  app.post('/api/company', passport.authenticate('jwt', { session: false }), async (req, res) => {
    const { id, name, domain, description } = req.body;

    try {
      const new_company = await query.save_company_data(id, name, domain, description);
      return res.status(201).send(new_company.rows);
    } catch (err) {
      return res.status(400).send(err);
    }
  });
};