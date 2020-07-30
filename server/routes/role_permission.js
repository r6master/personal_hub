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
            id: curr.feature_id,
            name: curr.permission_name
          });
          return acc;
        } else {
          return acc.concat({
            company_id: curr.company_id,
            role_id: curr.role_id,
            role_name: curr.role_name,
            permissions: curr.feature_id
              ? [{
                id: curr.feature_id,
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
            id: curr.feature_id,
            name: curr.permission_name
          });
          return acc;
        } else {
          return acc.concat({
            company_id: curr.company_id,
            role_id: curr.role_id,
            role_name: curr.role_name,
            permissions: curr.feature_id
              ? [{
                id: curr.feature_id,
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
    try {
      req.body.forEach(async ({ company_id, permissions, role_id, role_name }) => {
        await query.delete_role_permission(role_id);
        await query.update_role_name(role_id, role_name);
        permissions.forEach(async ({ id }) => await query.create_role_permission(company_id, id, role_id));
      });
      return res.status(201).send({ message: 'Permissions have been updated successfully' });
    } catch (err) {
      return res.status(400).send(err);
    }
  });
};