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
};