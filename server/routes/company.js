const passport = require('passport');
const fs = require('fs');
const query = require('../query');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });
const create_file = require('../utils/create_file');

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
            domain: [{ company_id: curr.id, name: curr.domain }],
          });
        }
      }, []);
      const merged_company_with_users_count = await Promise.all(
        merged_company.map(async company => {
          const users_count = await query.get_users_count_by_company_id(
            company.id
          );
          return {
            ...company,
            users_count: users_count.rowCount,
          };
        })
      );
      return res.status(200).send(merged_company_with_users_count);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.get('/api/company', AUTHENTICATE, async (req, res) => {
    try {
      const company_data = await query.get_company_info_by_domain(
        req.query.domain
      );
      const merged_company = company_data.rows.reduce((acc, curr) => {
        const duplicate = acc.find(({ name }) => name === curr.name);
        if (duplicate) {
          duplicate.domain.push({ company_id: curr.id, name: curr.domain });
          return acc;
        } else {
          return acc.concat({
            ...curr,
            domain: [{ company_id: curr.id, name: curr.domain }],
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
      const company_data = await query.get_company_info_by_id(
        req.query.company_id
      );
      const users_count = await query.get_users_count_by_company_id(
        req.query.company_id
      );
      const merged_company = company_data.rows.reduce((acc, curr) => {
        const duplicate = acc.find(({ name }) => name === curr.name);
        if (duplicate) {
          duplicate.domain.push({ company_id: curr.id, name: curr.domain });
          return acc;
        } else {
          return acc.concat({
            ...curr,
            domain: [{ company_id: curr.id, name: curr.domain }],
            users_count: users_count.rowCount,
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
      const {
        blob,
        company_name,
        description,
        selected_role_company,
      } = req.body;
      const company = await query.get_company_by_value(
        'name',
        company_name.toLowerCase()
      );

      if (company.rowCount > 0) {
        return res
          .status(200)
          .send({ message: 'Error: Company with that name already exists' });
      }

      if (blob) {
        const new_file = create_file(blob);
        const { file_name, folder, uuid } = new_file;
        const url = `${folder}/${uuid}/${file_name}`;
        new_company = await query.create_company(
          company_name,
          description,
          url
        );
      } else {
        new_company = await query.create_company(company_name, description);
      }

      if (selected_role_company) {
        const company_roles = await query.get_company_roles_by_company_id(
          selected_role_company
        );
        company_roles.rows.forEach(
          async ({ name, is_default_role }) =>
            await query.create_company_role(
              new_company.rows[0].id,
              name,
              is_default_role
            )
        );
      }

      await query.save_company_group(new_company.rows[0].id, 1, '');

      return res.status(201).send({ message: 'Company has been created' });
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.put('/api/company', AUTHENTICATE, async (req, res) => {
    try {
      const { company_id, description, name } = req.body;
      await query.update_company_info(company_id, name, description);
      return res
        .status(200)
        .send({ message: 'Company info has been modified' });
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.delete('/api/company', AUTHENTICATE, async (req, res) => {
    try {
      const { id, logo_url } = req.body;

      if (logo_url) {
        const folder = `${logo_url.split('/')[0]}/${logo_url.split('/')[1]}`;
        fs.unlinkSync(`resource/${logo_url}`);
        fs.rmdirSync(`resource/${folder}`);
      }

      await query.delete_company(id);
      await query.delete_company_role_by_company_id(id);
      await query.delete_role_permission_by_company_id(id);
      return res
        .status(201)
        .send({ message: `Company ID: ${req.body.id} has been deleted` });
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.put('/api/company_logo', AUTHENTICATE, async (req, res) => {
    try {
      const { id, blob, logo_url } = req.body;

      const new_file = create_file(blob);
      const { file_name, folder, uuid } = new_file;
      const new_logo_url = `${folder}/${uuid}/${file_name}`;

      if (logo_url) {
        const folder = `${logo_url.split('/')[0]}/${logo_url.split('/')[1]}`;
        fs.unlinkSync(`resource/${logo_url}`);
        fs.rmdirSync(`resource/${folder}`);
      }

      await query.update_company_logo_url(id, new_logo_url);
      return res.status(201).send(new_logo_url);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.delete('/api/company_logo', AUTHENTICATE, async (req, res) => {
    try {
      const { id, logo_url } = req.body;
      const folder = `${logo_url.split('/')[0]}/${logo_url.split('/')[1]}`;
      await query.delete_company_logo_url(id);
      fs.unlinkSync(`resource/${logo_url}`);
      fs.rmdirSync(`resource/${folder}`);
      return res
        .status(201)
        .send({ message: 'Company logo has been deleted ' });
    } catch (err) {
      return res.status(400).send(err);
    }
  });
};
