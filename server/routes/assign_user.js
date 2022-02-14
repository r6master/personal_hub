const passport = require('passport');
const query = require('../query');
const logger = require('../utils/logger')('user.js');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });
const {
  randomColor
} = require("../utils/random_string");
const storage = require("../utils/storage");

module.exports = app => {
  // Get users company user by company id
  app.get('/api/assign_user_company_users', AUTHENTICATE, async (req, res) => {
    try {
      let users;
      users = await query.get_assign_user_list_by_company_id(req.query.company_id, req.query.email);
      
      await Promise.all(
        users.rows.map(async (element) => {
            if (element.profile_url !== null) {
                element.profile_url = await storage.convertResourceAddress(
                    element.profile_url
                );
            } else {
                element["profile_color"] = randomColor(
                    element.first_name + element.last_name
                );
            }
        })
    );
    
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

      await Promise.all(
        users.rows.map(async (element) => {
            if (element.profile_url !== null) {
                element.profile_url = await storage.convertResourceAddress(
                    element.profile_url
                );
            } else {
                element["profile_color"] = randomColor(
                    element.first_name + element.last_name
                );
            }
        })
    );

      return res.status(200).send({is_success:true, users:users.rows, message:''});
    } catch (err) {
      return res.status(200).send({is_success:false, message:err.message});
    }
  });
};