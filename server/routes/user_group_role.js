const passport = require('passport');
const query = require('../query');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

module.exports = app => {
  app.get('/api/user_group_roles', AUTHENTICATE, async (req, res) => {
    try {
      const user_group_roles = await query.get_user_group_roles_by_group_id(
        req.query.group_id
      );
      return res.status(200).send(user_group_roles.rows);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.post('/api/user_group_role', AUTHENTICATE, async (req, res) => {
    try {
      const { email, group_id, role_id } = req.body;
      const user_data = await query.get_user_by_value('email', email);

      if (user_data.rowCount !== 1)
        return res.status(200).send({
          message: 'Error! User associated with that email is not found',
        });

      const { id } = user_data.rows[0];
      const is_duplicate = await query.check_user_in_user_group_role(
        id,
        group_id
      );
      if (is_duplicate.rowCount === 1)
        return res.status(200).send({
          message:
            'Error! The user associated with that email is already in the group',
        });
      const new_user_group_role = await query.create_user_group_role(
        user_data.rows[0].id,
        role_id,
        group_id
      );
      const request = await query.get_user_group_role_by_id(
        new_user_group_role.rows[0].id
      );
      return res.status(201).send(request.rows[0]);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.put('/api/user_group_role', AUTHENTICATE, async (req, res) => {
    const { user_id, role_id, group_id } = req.body;

    if (!req.body.user_id) {
      return res.status(200).send({ message: 'You must provide user id' });
    }

    try {
      await query.update_user_group_role(role_id, user_id, group_id);
      return res.status(201).send({ message: 'User role has been changed' });
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.delete('/api/user_group_role', AUTHENTICATE, async (req, res) => {
    try {
      await query.remove_user_from_user_group_role(req.body.id);
      return res
        .status(200)
        .send({ message: 'User has been removed from the company' });
    } catch (err) {
      return res.status(400).send(err);
    }
  });
};
