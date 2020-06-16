const passport = require('passport');
const query = require('../query');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

module.exports = app => {
  app.get('/api/domains', AUTHENTICATE, async (_req, res) => {
    try {
      const domains = await query.get_company_domain_list();
      return res.status(200).send(domains.rows);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.post('/api/domain', AUTHENTICATE, async (req, res) => {
    try {
      const { company_id, domain } = req.body;
      await query.create_company_domain(company_id, domain);
      return res.status(201).send({ message: 'Domain has been created' });
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.delete('/api/domain', AUTHENTICATE, async (req, res) => {
    try {
      await query.delete_company_domain(req.body.id);
      return res.status(201).send({ message: 'Domain has been created' });
    } catch (err) {
      return res.status(400).send(err);
    }
  });
}