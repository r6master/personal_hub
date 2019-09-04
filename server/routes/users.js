const passport = require('passport');
const query = require('../query');

module.exports = app => {
  app.get('/api/users', passport.authenticate('jwt', { session: false }), async (req, res) => {
    if (req.user.role === 'ADMIN' || req.user.role === 'MANAGER') {
      try {
        const users = await query.get_user_by_role_company();
        return res.status(200).send(users.rows);
      } catch (err) {
        return res.status(400).send(err);
      }
    }

    return res.status(401).send('Unauthorized Route');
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