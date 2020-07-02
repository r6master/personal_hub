const passport = require('passport');
const query = require('../query');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

module.exports = app => {
  app.get('/api/user_group_roles', AUTHENTICATE, async (req, res) => {
    try {
      const user_group_roles = await query.get_user_group_roles_by_group_id(req.query.group_id);
      return res.status(200).send(user_group_roles.rows);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.delete('/api/user_group_role', AUTHENTICATE, async (req, res) => {
    try {
      console.log(req.body)
      return res.status(200).send({ message: 'User has been removed from the company' });
    } catch (err) {
      return res.status(400).send(err);
    }
  });
};