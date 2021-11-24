const passport = require('passport');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });
const query = require('../query');
const create_file = require('../utils/create_file');
const logger = require('../utils/logger')('profile.js');

module.exports = app => {
  app.put('/api/profile', AUTHENTICATE, async (req, res) => {
    try {
      let new_profile_url;
      const {
        blob,
        profile_url,
        id,
        is_avatar_changed,
        first_name,
        last_name,
        title,
        telephone,
      } = req.body;

      // create new file if profile picture is updated
      if (is_avatar_changed && blob) {
        const new_file = create_file(blob);
        const { file_name, folder, uuid } = new_file;
        new_profile_url = `${folder}/${uuid}/${file_name}`;
      }

      // set profile_url to null if profile picture is deleted
      if (is_avatar_changed && !blob) {
        new_profile_url = null;
      }

      // do nothing if no change
      if (!is_avatar_changed && !blob) {
        new_profile_url = profile_url;
      }

      // delete original profile picture image if logo is changed
      if (is_avatar_changed && profile_url) {
        const folder = `${profile_url.split('/')[0]}/${
          profile_url.split('/')[1]
        }`;
        fs.unlinkSync(`${keys.path_resource}/${profile_url}`);
        fs.rmdirSync(`${keys.path_resource}/${folder}`);
      }

      await query.update_user_info(
        id,
        first_name,
        last_name,
        title,
        telephone,
        new_profile_url
      );
      logger.info(`Profile updated: ${id}`);
      return res.status(201).send({is_success:true, message: 'Profile has been updated' });
    } catch (err) {
      logger.error(`Error while updating profile: ${err}`);
      return res.status(200).send({is_success:false, message:err.message});
    }
  });

  app.delete('/api/profile', AUTHENTICATE, async (req, res) => {
    try {
      const { id, password } = req.body;
      const user = await query.get_user_by_value('id', id);
      const match = await bcrypt.compare(password, user.rows[0].password);

      if (match) {
        logger.info(`Account deleted: ${id}`);
        await query.delete_user_account(id);
        return res.status(200).send({
          is_success: true,
          message: 'Account has been successfully deleted',
          description: '',
        });
      } else {
        logger.info('Incorrect password');
        return res.status(200).send({
          is_success: false,
          message: 'Incorrect password',
          description:
            'The provided password is incorrect. Please check your password and try again',
        });
      }
    } catch (err) {
      logger.error(`Error while deleting profile: ${err}`);
      return res.status(200).send({is_success:false, message:err.message});
    }
  });
};
