const passport = require('passport');
const query = require('../query');
const check_domain = require('../utils/check_domain');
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

  app.get('/api/domain', AUTHENTICATE, async (req, res) => {
    if (!req.query.company_id) {
      return res.status(200).send({ message: 'Company ID is required' });
    }

    try {
      const domain = await query.get_company_domain_list_for_manager(req.query.company_id);
      return res.status(200).send(domain.rows);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.post('/api/domain', AUTHENTICATE, async (req, res) => {
    try {
      let data;
      const { company_id, domain } = req.body;
      const is_valid_domain = await check_domain(domain);
      if (is_valid_domain) {
        const new_domain = await query.create_company_domain(company_id, domain);
        data = new_domain.rows[0]
      } else {
        data = { message: 'The domain you have entered is either already taken or is a public domain. Please choose a different domain name' };
      }
      return res.status(201).send(data);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.delete('/api/domain', AUTHENTICATE, async (req, res) => {
    try {
      await query.delete_company_domain(req.body.id);
      return res.status(200).send({ message: 'Domain has been deleted' });
    } catch (err) {
      return res.status(400).send(err);
    }
  });
}