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
      let is_default_role;
      const { company_id, role } = req.body;
      const company_roles = await query.get_company_roles_by_company_id(
        company_id
      );

      if (company_roles.rowCount > 0) is_default_role = false;
      else is_default_role = true;

      const new_company_role = await query.create_company_role(
        company_id,
        role,
        is_default_role
      );
      return res.status(201).send(new_company_role.rows[0]);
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
