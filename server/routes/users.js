const passport = require('passport');
const query = require('../query');

module.exports = app => {
  // Get all users from the database
  app.get('/api/users', passport.authenticate('jwt', { session: false }), async (req, res) => {
    if (req.user.role === 'VIEWER' || req.user.role === 'CREATOR') {
      return res.status(401).send('Unauthorized Route');
    }

    try {
      const users = await query.get_all_users();
      const without_self = users.rows.filter(({ id, role }) => req.user.id !== id && role !== 'ADMIN');

      if (req.user.role === 'ADMIN') {
        return res.status(200).send(without_self);
      }

      if (req.user.role === 'MANAGER') {
        if (req.user.company_id === null) {
          return res.status(400).send('You are not assigned to a company');
        }
        const users_with_same_domain = without_self.filter(({ role, email }) => role !== 'ADMIN' && email.split('@')[1] === req.user.email.split('@')[1]);
        return res.status(200).send(users_with_same_domain);
      }
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  // Update users role and/or company id
  app.put('/api/users', passport.authenticate('jwt', { session: false }), async (req, res) => {
    const { role, company_id, id } = req.body;

    if (role) {
      try {
        await query.update_user_role(role, id);
        return res.status(200).send(`User ID ${id}'s role has been updated`);
      } catch (err) {
        return res.status(400).send(err);
      }
    } else {
      try {
        await query.update_user_company_id(company_id, id);
        return res.status(200).send(`User ID ${id}'s company id has been updated`);
      } catch (err) {
        return res.status(400).send(err);
      }
    }
  });
};