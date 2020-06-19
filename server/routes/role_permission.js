const passport = require('passport');
const query = require('../query');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

module.exports = app => {
  app.get('/api/role_permissions', AUTHENTICATE, async (_req, res) => {
    try {
      const role_permissions = await query.get_role_permissions();
      return res.status(200).send(role_permissions.rows);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.get('/api/role_permission', AUTHENTICATE, async (req, res) => {
    if (!req.query.company_id) {
      return res.status(200).send({ message: 'Company ID is required' });
    }

    try {
      const role_permission = await query.get_role_permissions_for_managers(req.query.company_id);
      return res.status(200).send(role_permission.rows);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.post('/api/role_permission', AUTHENTICATE, async (req, res) => {
    const { company_id, permissions } = req.body;

    try {
      await query.delete_role_permission(company_id);
      permissions.forEach(async ({ id }) => await query.create_role_permission(company_id, id));
      return res.status(201).send({ message: `Company ${company_id}'s role permissions changed successfully` });
    } catch (err) {
      return res.status(400).send(err);
    }
  });
};