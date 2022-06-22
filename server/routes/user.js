const passport = require('passport');
const query = require('../query');
const apiFilter = require("../utils/api_filter");
const logger = require('../utils/logger')('user.js');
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
      return res.status(200).send({is_success:true, users:users.rows, message:''});
    } catch (err) {
      return res.status(200).send({is_success:false, message:err.message});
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
      return res.status(200).send({is_success:true, user:data, message:''});
    } catch (err) {
      return res.status(200).send({is_success:false, message:err.message});
    }
  });

  //Remove user from company
  app.delete('/api/user', AUTHENTICATE, async (req, res) => {
    if (!req.body.id) {
      return res.status(200).send({is_success:false, message: 'Please provide user id' });
    }

    try {
      await query.remove_user_from_company(req.body.id);
      logger.info(`User removed: ${req.body.id}`);
      return res
        .status(200)
        .send({is_success:true, message: 'User has been removed form the company' });
    } catch (err) {
      logger.error(`Error while removing user: ${err}`);
      return res.status(200).send({is_success:false, message:err.message});
    }
  });

  app.put('/api/suspend_user', AUTHENTICATE, async (req, res) => {
    try {
      await query.ban_user(req.body.id);
      logger.info(`User suspended: ${req.body.id}`);
      return res
        .status(201)
        .send({is_success:true, message: 'User has been successfully banned' });
    } catch (err) {
      logger.error(`Error while suspending user: ${err}`);
      return res.status(200).send({is_success:false, message:err.message});
    }
  });

  app.put('/api/unsuspend_user', AUTHENTICATE, async (req, res) => {
    try {
      await query.unban_user(req.body.id);
      logger.info(`User unsuspended: ${req.body.id}`);
      return res.status(201).send({
        is_success:true,
        message: 'User has been successfully unbanned',
      });
    } catch (err) {
      logger.error(`Error while unsuspending user: ${err}`);
      return res.status(200).send({is_success:false, message:err.message});
    }
  });
};
