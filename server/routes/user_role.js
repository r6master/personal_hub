const passport = require('passport');
const query = require('../query');
const logger = require('../utils/logger')('user_role.js');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

module.exports = app => {
  app.put('/api/user_role', AUTHENTICATE, async (req, res) => {
    let { id, role_name, role_id } = req.body;

    if (!req.body.id) {
      return res.status(200).send({is_success:false, message: 'You must provide user id' });
    }

    try {
      role_name = apiFilter.validateFilter(role_name);

      const user_role = await query.get_user_role_by_value('user_id', id);

      if (user_role.rowCount === 0) {
        await query.create_user_role(id, role_id);
      } else {
        await query.modify_user_role(id, role_id);
        if (role_name === 'Company Admin') {
          await query.set_user_as_company_admin(id);
        } else {
          await query.revoke_user_as_company_admin(id);
        }
      }

      logger.info(`User role updated: ${JSON.stringify(req.body)}`);
      return res.status(201).send({is_success:true, message: 'User role has been changed' });
    } catch (err) {
      logger.error(`Error while updating user role: ${err}`);
      return res.status(200).send({is_success:false, message:err.message});
    }
  });
};
