const passport = require('passport');
const query = require('../query');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

module.exports = app => {
  // Get all users by company id
  app.get('/api/users', AUTHENTICATE, async (req, res) => {
    try {
      let users;
      if (req.query.company_id) {
        users = await query.get_user_list_by_company_id(req.query.company_id);
      } else {
        users = await query.get_all_users_list();
      }
      return res.status(200).send(users.rows);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  // Get user with matching email
  app.get('/api/user', AUTHENTICATE, async (req, res) => {
    try {
      const { id } = req.query;
      const user = await query.get_user_by_value('id', id);
      const group_roles = await query.get_user_group_and_role(id);
      const { password, ...without_password } = user.rows[0];
      const data = { ...without_password, group_roles: group_roles.rows };
      return res.status(200).send(data);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  //Remove user from company
  app.delete('/api/user', AUTHENTICATE, async (req, res) => {
    if (!req.body.id) {
      return res.status(200).send({ message: 'Please provide user id' });
    }

    try {
      await query.remove_user_from_company(req.body.id);
      return res
        .status(201)
        .send({ message: 'User has been removed form the company' });
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.put('/api/set_company_admin', AUTHENTICATE, async (req, res) => {
    try {
      await query.set_user_as_company_admin(req.body.id);
      return res
        .status(201)
        .send({ message: 'User has been successfully set as company admin' });
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.put('/api/revoke_company_admin', AUTHENTICATE, async (req, res) => {
    try {
      await query.revoke_user_as_company_admin(req.body.id);
      return res.status(201).send({
        message: `User's company admin role has been successfully revoked`,
      });
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.put('/api/suspend_user', AUTHENTICATE, async (req, res) => {
    try {
      await query.ban_user(req.body.id);
      return res
        .status(201)
        .send({ message: 'User has been successfully banned' });
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.put('/api/unsuspend_user', AUTHENTICATE, async (req, res) => {
    try {
      await query.unban_user(req.body.id);
      return res.status(201).send({
        message: 'User has been successfully unbanned',
      });
    } catch (err) {
      return res.status(400).send(err);
    }
  });
};
