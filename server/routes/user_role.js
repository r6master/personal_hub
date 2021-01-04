const passport = require('passport');
const query = require('../query');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

module.exports = app => {
  app.put('/api/user_role', AUTHENTICATE, async (req, res) => {
    const { id, role_name, role_id } = req.body;

    if (!req.body.id) {
      return res.status(200).send({ message: 'You must provide user id' });
    }

    try {
      await query.modify_user_role(id, role_id);
      if (role_name === 'Company Admin') {
        await query.set_user_as_company_admin(id);
      } else {
        await query.revoke_user_as_company_admin(id);
      }
      return res.status(201).send({ message: 'User role has been changed' });
    } catch (err) {
      return res.status(400).send(err);
    }
  });
};
