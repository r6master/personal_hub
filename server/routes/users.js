const passport = require('passport');
const query = require('../query');

module.exports = app => {
  app.get('/api/users', passport.authenticate('jwt', { session: false }), async (req, res) => {
    if (req.user.role === 'VIEWER' || req.user.role === 'CREATOR') {
      return res.status(401).send('Unauthorized Route');
    }

    try {
      const users = await query.get_all_users();
      return res.status(200).send(users.rows);
    } catch (err) {
      return res.status(400).send(err);
    }
  });
};