const passport = require('passport');
const query = require('../query');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });
const create_file = require('../utils/create_file');
const create_resource = require('../utils/create_resource');

module.exports = app => {
  app.get('/api/companies', AUTHENTICATE, async (_req, res) => {
    try {
      const company = await query.get_company_list();
      const merged_company = company.rows.reduce((acc, curr) => {
        const duplicate = acc.find(({ name }) => name === curr.name);
        if (duplicate) {
          duplicate.domain.push({ company_id: curr.id, name: curr.domain });
          return acc;
        } else {
          return acc.concat({
            ...curr,
            domain: [{ company_id: curr.id, name: curr.domain }]
          });
        }
      }, []);

      return res.status(200).send(merged_company);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.get('/api/company', AUTHENTICATE, async (req, res) => {
    try {
      const company_data = await query.get_company_info_by_domain(req.query.domain);
      const merged_company = company_data.rows.reduce((acc, curr) => {
        const duplicate = acc.find(({ name }) => name === curr.name);
        if (duplicate) {
          duplicate.domain.push({ company_id: curr.id, name: curr.domain });
          return acc;
        } else {
          return acc.concat({
            ...curr,
            domain: [{ company_id: curr.id, name: curr.domain }]
          });
        }
      }, []);

      return res.status(200).send(merged_company[0]);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.get('/api/company_by_id', AUTHENTICATE, async (req, res) => {
    try {
      const company_data = await query.get_company_info_by_id(req.query.company_id);
      const merged_company = company_data.rows.reduce((acc, curr) => {
        const duplicate = acc.find(({ name }) => name === curr.name);
        if (duplicate) {
          duplicate.domain.push({ company_id: curr.id, name: curr.domain });
          return acc;
        } else {
          return acc.concat({
            ...curr,
            domain: [{ company_id: curr.id, name: curr.domain }]
          });
        }
      }, []);

      return res.status(200).send(merged_company[0]);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.post('/api/company', AUTHENTICATE, async (req, res) => {
    try {
      let new_company;
      const { blob, company_id, company_name, description, name, type, privacy_level, time_updated, updator_id } = req.body;
      const company = await query.get_company_by_value('name', company_name);
      if (company.rowCount > 0) {
        return res.status(200).send({ message: 'Company already exists' });
      }
      if (blob) {
        const path_to_file = create_file(name, blob, type);
        await create_resource(company_id, description, name, privacy_level, time_updated, type, updator_id, path_to_file);
        new_company = await query.create_company(company_name.toLowerCase(), description, path_to_file);
      } else {
        new_company = await query.create_company(company_name.toLowerCase(), description);
      }
      return res.status(201).send(new_company.rows);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.put('/api/company', AUTHENTICATE, async (req, res) => {
    try {
      const { blob, company_id, description, name, type, logo_name, privacy_level, time_updated, updator_id } = req.body;
      if (blob) {
        const path_to_file = create_file(logo_name, blob, type);
        await create_resource(company_id, description, logo_name, privacy_level, time_updated, type, updator_id, path_to_file);
        await query.modify_company(company_id, name, description, path_to_file);
      } else {
        await query.modify_company(company_id, name, description);
      }
      return res.status(200).send({ message: 'Company info has been modified' });
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.delete('/api/company', AUTHENTICATE, async (req, res) => {
    try {
      await query.delete_company(req.body.id);
      return res.status(201).send({ message: `Company ID: ${req.body.id} has been deleted` });
    } catch (err) {
      return res.status(400).send(err);
    }
  });
};