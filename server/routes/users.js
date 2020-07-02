const passport = require('passport');
const query = require('../query');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

module.exports = app => {
  app.get('/api/users', AUTHENTICATE, async (req, res) => {
    try {
      const users = await query.get_user_list_by_company_id(req.query.company_id);
      return res.status(200).send(users.rows);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.get('/api/managers', AUTHENTICATE, async (req, res) => {
    if (!req.user.is_admin) {
      return res.status(401).send('Unauthorized Route');
    }

    try {
      const managers = await query.get_all_managers(req.query.id);
      return res.status(200).send(managers.rows);
    } catch (err) {
      return res.status(400).send(err);
    }
  });
};