const passport = require('passport');
const query = require('../query');
const logger = require('../utils/logger')('user.js');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

module.exports = app => {
  // Get users company user by company id
  app.get('/api/assign_user_company_users', AUTHENTICATE, async (req, res) => {
    try {
      let users;
      users = await query.get_assign_user_list_by_company_id(req.query.company_id, req.query.email);
      return res.status(200).send({is_success:true, users:users.rows, message:''});
    } catch (err) {
      return res.status(200).send({is_success:false, message:err.message});
    }
  });

  // Get user domain user by company id
  app.get('/api/assign_user_domain_user', AUTHENTICATE, async (req, res) => {
    try {
      let users;
      users = await query.get_assign_user_list_by_email(req.query.email);
      return res.status(200).send({is_success:true, users:users.rows, message:''});
    } catch (err) {
      return res.status(200).send({is_success:false, message:err.message});
    }
  });
};