const passport = require('passport');
const query = require('../query');
const logger = require('../utils/logger')('company_group.js');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

module.exports = app => {
  app.get('/api/company_group', AUTHENTICATE, async (req, res) => {
    if (!req.query.id) {
      return res.status(400).send('Company ID is required');
    }

    try {
      const companyGroup = await query.get_company_group(req.query.id);
      return res.status(200).send(companyGroup.rows);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.post('/api/company_group', AUTHENTICATE, async (req, res) => {
    const { company_id, level } = req.body;

    if (level > 4) {
      return res.status(400).send('Maximum number of supported level is 4');
    }

    try {
      const companyList = await query.get_company_list();
      const selectedCompany = companyList.rows.find(
        ({ id }) => id === parseInt(company_id)
      );

      await query.delete_company_group(selectedCompany.id);

      Array.from(Array(level)).forEach(async (_x, index) => {
        await query.save_company_group(
          selectedCompany.id,
          index + 1,
          req.body[`level${index + 1}`]
        );
      });
      logger.info(`Company group created: ${JSON.stringify(req.body)}`);
      return res
        .status(201)
        .send({ msg: 'Company group added successfully', data: req.body });
    } catch (err) {
      logger.error(`Error while creating company group: ${err}`);
      return res.status(400).send(err);
    }
  });

  app.put('/api/company_group', AUTHENTICATE, async (req, res) => {
    try {
      const { company_id, data } = req.body;
      await query.delete_company_group(company_id);
      data.forEach(
        async ({ company_id, level, name }) =>
          await query.save_company_group(company_id, level, name)
      );
      logger.info(`Company group created: ${JSON.stringify(req.body.data)}`);
      return res
        .status(200)
        .send({ message: 'Company group has been successfully updated' });
    } catch (err) {
      logger.error(`Error while updating company group: ${err}`);
      return res.status(400).send(err);
    }
  });
};
