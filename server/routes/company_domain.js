const passport = require('passport');
const query = require('../query');
const check_domain = require('../utils/check_domain');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });
const logger = require('../utils/logger')('company_domain.js');

module.exports = app => {
  app.get('/api/company_domain', AUTHENTICATE, async (req, res) => {
    if (!req.query.company_id) {
      return res.status(200).send({ message: 'Company ID is required' });
    }

    try {
      const domain = await query.get_company_domain_by_company_id(
        req.query.company_id
      );
      return res.status(200).send(domain.rows);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.post('/api/company_domain', AUTHENTICATE, async (req, res) => {
    try {
      let data;
      const { company_id, domain } = req.body;
      const is_valid_domain = await check_domain(domain);

      // 사용 가능한 도메인인지 채크
      if (is_valid_domain) {
        const new_domain = await query.create_company_domain(
          company_id,
          domain
        );
        logger.info(`Company domain created: ${domain}`);
        data = new_domain.rows[0];
      } else {
        logger.info(`Invalid domain: ${domain}`);
        data = {
          message:
            'The domain you have entered is either already taken or is a public domain. Please choose a different domain name',
        };
      }
      return res.status(201).send(data);
    } catch (err) {
      logger.error(`Error while creating company domain: ${err}`);
      return res.status(400).send(err);
    }
  });

  app.delete('/api/company_domain', AUTHENTICATE, async (req, res) => {
    try {
      await query.delete_company_domain(req.body.id);
      logger.info(`Company domain deleted: ${req.body.id}`);
      return res.status(200).send({ message: 'Domain has been deleted' });
    } catch (err) {
      logger.error(`Error while deleting company domain: ${err}`);
      return res.status(400).send(err);
    }
  });
};
