const bcrypt = require('bcryptjs');
const passport = require('passport');
const query = require('../query');
const logger = require('../utils/logger')('update_password.js');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });
const config = require('../../config/keys');

module.exports = app => {
  // update password from profile security page
  app.put('/api/update_password', AUTHENTICATE, async (req, res) => {
    try {
      const { current_password, new_password } = req.body;
      const { email, id } = req.user;

      const user = await query.get_user_by_value('email', email);
      const match = await bcrypt.compare(
        current_password,
        user.rows[0].password
      );

      if (match) {
        bcrypt.hash(new_password, 8, async (err, hash) => {
          if (err) return next(err);
          logger.info(`Password updated: ${id}`);
          await query.update_user_password(hash, id);
          return res
            .status(200)
            .send({ is_success:true, message: 'Password has been successfully updated' });
        });
      } else {
        logger.info('The current password you entered is incorrect');
        return res.status(200).send({
          is_success:false,
          message: 'Error: The current password you entered is incorrect',
        });
      }
    } catch (err) {
      logger.error(`Error while updating password: ${err}`);
      return res.status(200).send({is_success:false, message:err.message});
    }
  });

  // update password from email
  app.post('/api/update_password', async (req, res, next) => {
    try {
      const { password, id } = req.body;
      bcrypt.hash(password, 8, async (err, hash) => {
        if (err) return next(err);
        await query.update_user_password(hash, id);
        logger.info(`Password updated: ${id}`);
        return res.status(200).send(`
          <div style='height: 80vh; display: flex; justify-content: center; align-items: center; flex-direction: column; text-align: center'>
            <div>
              <img src='/icon/logo_zinnotech.png' alt='logo' />
            </div>
            <div>
              <p>Your password has been updated successfully!</p>
              <a href='${config.server_address}' style='text-decoration: none;'>
                <button style='padding: 1em; background-color: #1890ff; border-radius: 0.5em; border: none; color: white'>Go to login</button>
              </a>
            </div>
          </div>
        `);
      });
    } catch (err) {
      logger.error(`Error while updating password: ${err}`);
      return res.status(200).send({is_success:false, message:err.message});
    }
  });
};
