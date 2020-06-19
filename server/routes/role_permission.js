const passport = require('passport');
const query = require('../query');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

module.exports = app => {
  app.get('/api/role_permissions', AUTHENTICATE, async (_req, res) => {
    try {
      const role_permissions = await query.get_role_permissions();
      const merged_role_permissions = role_permissions.rows.reduce((acc, curr) => {
        const duplicate = acc.find(({ role_id }) => role_id === curr.role_id);
        if (duplicate) {
          duplicate.permissions.push({
            id: curr.permission_id,
            name: curr.permission_name
          });
          return acc;
        } else {
          return acc.concat({
            company_id: curr.company_id,
            role_id: curr.role_id,
            role_name: curr.role_name,
            permissions: curr.permission_id
              ? [{
                id: curr.permission_id,
                name: curr.permission_name
              }]
              : []
          });
        }
      }, []);

      return res.status(200).send(merged_role_permissions);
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
      const merged_role_permission = role_permission.rows.reduce((acc, curr) => {
        const duplicate = acc.find(({ role_id }) => role_id === curr.role_id);
        if (duplicate) {
          duplicate.permissions.push({
            id: curr.permission_id,
            name: curr.permission_name
          });
          return acc;
        } else {
          return acc.concat({
            company_id: curr.company_id,
            role_id: curr.role_id,
            role_name: curr.role_name,
            permissions: curr.permission_id
              ? [{
                id: curr.permission_id,
                name: curr.permission_name
              }]
              : []
          });
        }
      }, []);

      return res.status(200).send(merged_role_permission);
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