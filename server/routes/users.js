const passport = require('passport');
const query = require('../query');

module.exports = app => {
  // Get user with matching email
  app.get('/api/user', passport.authenticate('jwt', { session: false }), async (req, res) => {
    if (req.user.role === 'VIEWER' || req.user.role === 'CREATOR') {
      return res.status(401).send('Unauthorized Route');
    }

    try {
      const user = await query.get_user_without_company_by_value('email', req.query.email);
      return res.status(200).send(user.rows);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  // Send invitation to user
  app.put('/api/user', passport.authenticate('jwt', { session: false }), async (req, res) => {
    const { id, ...rest } = req.body

    if (req.user.role === 'VIEWER' || req.user.role === 'CREATOR') {
      return res.status(401).send('Unauthorized Route');
    }

    try {
      await query.update_user_invitation(id, rest);
      return res.status(200).send(`Invitation sent to user ID ${id}`);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  // Accept or decline invitation
  app.put('/api/user/invite', passport.authenticate('jwt', { session: false }), async (req, res) => {
    const { accept } = req.query;
    const { company_id, id, ...rest } = req.body;

    if (accept === 'true') {
      try {
        await query.update_user_company_id(company_id, id);
        await query.delete_user_invitation(id, { company_id, ...rest });
        return res.status(200).send(`User ID ${id}'s role has been updated`);
      } catch (err) {
        return res.status(400).send(err);
      }
    } else {
      try {
        await query.delete_user_invitation(id, { company_id, ...rest });
        return res.status(200).send(`Invitation to company ID ${company_id} has been declined`);
      } catch (err) {
        return res.status(400).send(err);
      }
    }
  });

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
        const users_in_same_company = without_self.filter(({ role, company_id }) => role !== 'ADMIN' && company_id === req.user.company_id);
        return res.status(200).send(users_in_same_company);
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