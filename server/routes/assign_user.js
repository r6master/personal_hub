const passport = require('passport');
const query = require('../query');
const apiFilter = require("../utils/api_filter");
const logger = require('../utils/logger')('user.js');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });
const {
  randomColor
} = require("../utils/random_string");
const storage = require("../utils/storage");

module.exports = app => {
  app.get('/api/company_assignable_users', AUTHENTICATE, async (req, res) => {
    const {
      id
    } = req.user;
    let {
      company_id,
      keyword,
      limit
    } = req.query;

    try {
      company_id = apiFilter.validateFilter(company_id);
      keyword = apiFilter.validateFilter(keyword, false);
      limit = apiFilter.validateDefaultValueFilter(limit, 5);

      const result = await query.get_company_assignable_users(id, company_id, limit, keyword);

      return res.status(200).send({
        is_success: true,
        result: {
          users: result.rows
        },
        message: "",
      });
    } catch (err) {
      return res.status(200).send({is_success:false, message:err.message});
    }
  });

  app.get('/api/company_user', AUTHENTICATE, async (req, res) => {
    let {
      company_id,
      status,
      keyword,
      sort_key,
      sort_order,
      page,
      limit
    } = req.query;

    try {
      company_id = apiFilter.validateFilter(company_id, false);
       //status : (all | active | suspended | not authorized)
      status = apiFilter.validateFilter(status, false);
      keyword = apiFilter.validateFilter(keyword, false);
      sort_order = apiFilter.validateSortKey("user", sort_order);
      sort_key = apiFilter.validateSortKey("user", sort_key);
      page = apiFilter.validateDefaultValueFilter(page, 0);
      limit = apiFilter.validateDefaultValueFilter(limit, 10);

      const total_count = await query.get_company_user_count(company_id, status, keyword);
      const users = await query.get_company_user(company_id, sort_key, sort_order, page, limit, status, keyword);

      return res.status(200).send({
        is_success: true,
        result: {
          page,
          limit,
          users: users.rows,
          total_count: parseInt(total_count.rows[0].total_count),
        },
        message: "",
      });
    } catch (err) {
      return res.status(200).send({is_success:false, message:err.message});
    }
  });

  app.put('/api/company_user', AUTHENTICATE, async (req, res) => {
    let {
      company_id,
      user_id
    } = req.body;

    try {
      const result = await query.assign_company_user(company_id, user_id);

      return res.status(200).send({
        is_success: true,
        result: result.rows[0],
        message: "",
      });
    } catch (err) {
      return res.status(200).send({is_success:false, message:err.message});
    }
  });

  app.delete('/api/company_user', AUTHENTICATE, async (req, res) => {
    let {
      company_id,
      user_id
    } = req.body;

    try {
      const result = await query.delete_company_user(company_id, user_id);

      return res.status(200).send({
        is_success: true,
        message: "",
      });
    } catch (err) {
      return res.status(200).send({is_success:false, message:err.message});
    }
  });

  //FIXME DELETE
  // Get users company user by company id
  app.get('/api/assign_user_company_users', AUTHENTICATE, async (req, res) => {
    try {
      let users;
      users = await query.DELETE_get_assign_user_list_by_company_id(req.query.company_id, req.query.email);
      
      await Promise.all(
        users.rows.map(async (element) => {
            if (element.profile_url !== null) {
                element.profile_url = await storage.convertResourceAddress(
                    element.profile_url
                );
            } else {
                //FIXME : 이부분은 프론트 엔드 영역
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

  //FIXME DELETE
  // Get user domain user by company id
  app.get('/api/assign_user_domain_user', AUTHENTICATE, async (req, res) => {
    try {
      let users;
      users = await query.DELETE_get_assign_user_list_by_email(req.query.email);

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