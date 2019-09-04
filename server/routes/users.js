const passport = require('passport');
const query = require('../query');

module.exports = app => {
  app.get('/api/users', passport.authenticate('jwt', { session: false }), async (req, res) => {
    if (req.user.role === 'VIEWER' || req.user.role === 'CREATOR') {
      return res.status(401).send('Unauthorized Route');
    }

    try {
      const users = await query.get_user_by_role_company();
      const without_self = users.rows.filter(({ id }) => req.user.id !== id);

      if (req.user.role === 'ADMIN') {
        return res.status(200).send(without_self);
      }

      if (req.user.role === 'MANAGER') {
        const without_admin = without_self.filter(({ role }) => role !== 'ADMIN');
        const users_in_same_company = without_admin.filter(({ company_id }) => company_id === req.user.company_id);
        return res.status(200).send(users_in_same_company);
      }
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.put('/api/users', passport.authenticate('jwt', { session: false }), async (req, res) => {
    const { role, company_id, user_id } = req.body;

    if (req.user.role === 'ADMIN' || req.user.role === 'MANAGER') {
      if (role) {
        try {
          await query.update_user_role(role, user_id, company_id);
          return res.status(200).send(`User ID ${user_id}'s role has been updated`);
        } catch (err) {
          return res.status(400).send(err);
        }
      } else {
        try {
          await query.update_user_company_id(company_id, user_id);
          return res.status(200).send(`User ID ${user_id}'s company id has been updated`);
        } catch (err) {
          return res.status(400).send(err);
        }
      }
    }

    return res.status(401).send('Unauthorized Route');
  });
};