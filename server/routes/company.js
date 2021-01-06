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
      const company_data = await query.get_company_info(req.query.id);
      const company_domain = await query.get_company_domain_by_company_id(
        req.query.id
      );
      const merged_data = {
        ...company_data.rows[0],
        domain: company_domain.rows.map(({ id, domain }) => ({
          id,
          name: domain,
        })),
      };
      return res.status(200).send(merged_data);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.post('/api/company', AUTHENTICATE, async (req, res) => {
    try {
      let new_company;
      const { blob, name, description, selected_role_company } = req.body;
      const company = await query.get_company_by_value(
        'name',
        name.toLowerCase()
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
        new_company = await query.create_company(name, description, url);
      } else {
        new_company = await query.create_company(name, description);
      }

      // -----DISABLED COPY ROLE FROM ANOTHER COMPANY FEATURE-----
      // if (selected_role_company) {
      //   const company_roles = await query.get_company_roles_by_company_id(
      //     selected_role_company
      //   );
      //   company_roles.rows.forEach(
      //     async ({ name, description, is_default }) =>
      //       await query.create_company_role({
      //         company_id: new_company.rows[0].id,
      //         name,
      //         description,
      //         is_default,
      //       })
      //   );
      // } else {
      //   await query.create_default_role_and_permission_set(
      //     new_company.rows[0].id
      //   );
      // }

      const modules = await query.get_modules();
      for (const module of modules.rows) {
        const { is_default, id } = module;
        if (is_default) {
          await query.create_company_module(new_company.rows[0].id, id);
        }
      }
      await query.create_default_role_and_permission_set(
        new_company.rows[0].id
      );
      await query.save_company_group(new_company.rows[0].id, 1, '');
      return res.status(201).send({ message: 'Company has been created' });
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.put('/api/company', AUTHENTICATE, async (req, res) => {
    try {
      let new_logo_url;
      const {
        blob,
        company_id,
        description,
        is_logo_changed,
        logo_url,
        name,
      } = req.body;

      // create new file if company logo is updated
      if (is_logo_changed && blob) {
        const new_file = create_file(blob);
        const { file_name, folder, uuid } = new_file;
        new_logo_url = `${folder}/${uuid}/${file_name}`;
      }

      // set logo_url to null if company logo is deleted
      if (is_logo_changed && !blob) {
        new_logo_url = null;
      }

      // do nothing if no change
      if (!is_logo_changed && !blob) {
        new_logo_url = logo_url;
      }

      // delete original company logo image if logo is changed
      if (is_logo_changed && logo_url) {
        const folder = `${logo_url.split('/')[0]}/${logo_url.split('/')[1]}`;
        fs.unlinkSync(`resource/${logo_url}`);
        fs.rmdirSync(`resource/${folder}`);
      }

      await query.update_company_info(
        company_id,
        name,
        description,
        new_logo_url
      );
      return res.status(200).send({
        id: company_id,
        message: 'Company info has been modified',
      });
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
};
