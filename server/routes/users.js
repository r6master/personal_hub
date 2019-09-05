const passport = require('passport');
const query = require('../query');

module.exports = app => {
  // Get user with matching email
  app.get('/api/user', passport.authenticate('jwt', { session: false }), async (req, res) => {
    if (req.user.role === 'VIEWER' || req.user.role === 'CREATOR') {
      return res.status(401).send('Unauthorized Route');
    }

    try {
      const user = await query.get_user_by_role_company_by_value('email', req.query.email);
      return res.status(200).send(user.rows);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  // Update user's company id
  app.post('/api/user', passport.authenticate('jwt', { session: false }), async (req, res) => {
    const { role, company_id, user_id } = req.body;
    if (req.user.role === 'VIEWER' || req.user.role === 'CREATOR') {
      return res.status(401).send('Unauthorized Route');
    }

    try {
      await query.create_user_auth(user_id, company_id, role);
      return res.status(200).send(`User ID ${user_id}'s company id has been updated`);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  // Get all users from the database
  app.get('/api/users', passport.authenticate('jwt', { session: false }), async (req, res) => {
    if (req.user.role === 'VIEWER' || req.user.role === 'CREATOR') {
      return res.status(401).send('Unauthorized Route');
    }

    try {
      const users = await query.get_user_by_role_company();
      const without_self = users.rows.filter(({ id, role }) => req.user.id !== id && role !== 'ADMIN');

      if (req.user.role === 'ADMIN') {
        return res.status(200).send(without_self);
      }

      if (req.user.role === 'MANAGER') {
        const users_in_same_company = without_self.filter(({ role, company_id }) => role !== 'ADMIN' && company_id === req.user.company_id);
        return res.status(200).send(users_in_same_company);
      }
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  // Update users role and/or company id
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

  // Get all users who are not assigned to a company
  app.get('/api/users/no_company', passport.authenticate('jwt', { session: false }), async (req, res) => {
    if (req.user.role === 'VIEWER' || req.user.role === 'CREATOR') {
      return res.status(401).send('Unauthorized Route');
    }

    try {
      const users = await query.get_user_by_role_company();
      const without_self = users.rows.filter(({ id, role }) => req.user.id !== id && role !== 'ADMIN');
      const users_without_company = without_self.filter(({ company_id }) => company_id === null);
      return res.status(200).send(users_without_company);
    } catch (err) {
      return res.status(400).send(err);
    }
  });
};