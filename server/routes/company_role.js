const passport = require('passport');
const query = require('../query');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

module.exports = app => {
  app.get('/api/company_roles', AUTHENTICATE, async (req, res) => {
    try {
      const company_roles = await query.get_company_roles_by_company_id(
        req.query.company_id
      );
      return res.status(200).send(company_roles.rows);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.get('/api/company_role', AUTHENTICATE, async (req, res) => {
    if (!req.query.company_id) {
      return res.status(200).send({ message: 'Company ID is required' });
    }

    try {
      const company_role = await query.get_company_roles_for_managers(
        req.query.company_id
      );
      return res.status(200).send(company_role.rows);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.post('/api/company_role', AUTHENTICATE, async (req, res) => {
    try {
      const { company_id, name, description } = req.body;
      const company_roles = await query.get_company_roles_by_company_id(
        company_id
      );
      const is_duplicate = company_roles.rows.find(
        role => role.name.toLowerCase().trim() === name.toLowerCase().trim()
      );

      if (is_duplicate) {
        return res.status(200).send({
          is_success: false,
          message: 'Duplicate role name',
          description: 'Please enter a different role name',
        });
      }

      const new_company_role = await query.create_company_role({
        company_id,
        name,
        description,
        is_default: false,
      });
      return res.status(201).send({
        is_success: true,
        message: 'New role added',
        description: 'New role has been successfully added',
        result: new_company_role.rows[0],
      });
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.put('/api/company_role', AUTHENTICATE, async (req, res) => {
    if (req.body.data.every(({ is_default }) => !is_default)) {
      return res.status(200).send({
        is_sucess: false,
        message: 'Default role required',
        description: 'A default role must be checked',
      });
    }

    if (req.body.data.filter(({ is_default }) => is_default).length > 1) {
      return res.status(200).send({
        is_sucess: false,
        message: 'Too many default roles checked',
        description: 'Only one default role must be checked',
      });
    }

    try {
      for (const role of req.body.data) {
        const { id, name, description, is_default } = role;
        await query.modify_company_role({ id, name, description, is_default });
      }
      return res.status(201).send({
        is_success: true,
        message: 'Role modified',
        description: 'Role information has been successfully modified',
      });
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.delete('/api/company_role', AUTHENTICATE, async (req, res) => {
    try {
      await query.delete_company_role(req.body.id);
      return res.status(200).send({ message: 'Company role has been deleted' });
    } catch (err) {
      return res.status(400).send(err);
    }
  });
};
