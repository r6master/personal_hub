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

  // Update user's company id & add to user_group_role table
  app.put('/api/user/add', AUTHENTICATE, async (req, res) => {
    const {
      company_id,
      user_id,
      role_id,
      group_l1,
      group_l2,
      group_l3,
      group_l4,
    } = req.body;

    if (req.user.role === 'VIEWER' || req.user.role === 'CREATOR') {
      return res.status(401).send('Unauthorized Route');
    }

    if (!req.body.id) {
      return res.status(400).send('Cannot add user. User Id is not provided');
    }

    try {
      await query.update_user_company_id(company_id, user_id);
      await query.create_user_group_role(
        company_id,
        user_id,
        role_id,
        group_l1,
        group_l2,
        group_l3,
        group_l4
      );
      return res
        .status(201)
        .send(`Added user ${user_id} to company ${company_id}`);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  // Update user_group_role table
  app.put('/api/user/modify', AUTHENTICATE, async (req, res) => {
    const {
      user_id,
      role_id,
      group_l1,
      group_l2,
      group_l3,
      group_l4,
    } = req.body;

    if (req.user.role === 'VIEWER' || req.user.role === 'CREATOR') {
      return res.status(401).send('Unauthorized Route');
    }

    if (!req.body.id) {
      return res
        .status(400)
        .send('Cannot update this user. User Id is not provided');
    }

    try {
      await query.update_user_group_role(
        user_id,
        role_id,
        group_l1,
        group_l2,
        group_l3,
        group_l4
      );
      return res.status(201).send(`Modified user ${user_id}'s information`);
    } catch (err) {
      console.error(err);
      return res.status(400).send(err);
    }
  });

  //Create user's role
  app.post('/api/user/role', AUTHENTICATE, async (req, res) => {
    const { user_id, company_id, role_id } = req.body;

    if (req.user.role === 'VIEWER' || req.user.role === 'CREATOR') {
      return res.status(401).send('Unauthorized Route');
    }

    if (!req.body.id) {
      return res
        .status(400)
        .send('Cannot update this user. User Id is not provided');
    }

    try {
      await query.create_user_role(user_id, company_id, role_id);
      return res.status(201).send(`Updated user ${user_id}' role`);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  //Update user's role
  app.put('/api/user/role', AUTHENTICATE, async (req, res) => {
    const { user_id, role_id } = req.body;

    if (req.user.role === 'VIEWER' || req.user.role === 'CREATOR') {
      return res.status(401).send('Unauthorized Route');
    }

    if (!req.body.id) {
      return res
        .status(400)
        .send('Cannot update this user. User Id is not provided');
    }

    try {
      await query.update_user_role(user_id, role_id);
      return res.status(201).send(`Updated user ${user_id}' role`);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  //Remove user from group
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

  app.put('/api/ban_user', AUTHENTICATE, async (req, res) => {
    try {
      await query.ban_user(req.body.id);
      return res
        .status(201)
        .send({ message: 'User has been successfully banned' });
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.put('/api/unban_user', AUTHENTICATE, async (req, res) => {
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
