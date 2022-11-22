const passport = require('passport');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const { AUTHENTICATE } = require('../services/authentication');
const query = require('../query');
// const create_file = require('../utils/create_file');
const storage = require('../utils/storage');
const logger = require('../utils/logger')('profile.js');
const apiFilter = require('../utils/api_filter');

module.exports = (app) => {
  app.put('/api/profile', AUTHENTICATE, async (req, res) => {
    try {
      let new_profile_url;
      let {
        blob,
        profile_url,
        id,
        is_avatar_changed,
        first_name,
        last_name,
        title,
        telephone,
      } = req.body;

      first_name = apiFilter.validateFilter(first_name);
      last_name = apiFilter.validateFilter(last_name);

      // create new file if profile picture is updated
      if (is_avatar_changed && blob) {
        const extractedThumbnailFile = storage.extractPathData(
          'image',
          blob,
          id,
          null,
          false
        );
        await storage.uploadFile(extractedThumbnailFile);
        new_profile_url = `image/${id}/${extractedThumbnailFile.fileName}`;
      }

      // set profile_url to null if profile picture is deleted
      if (is_avatar_changed && !blob) {
        new_profile_url = null;

        // delete file
        await storage.deleteFile(profile_url);
      }

      // do nothing if no change
      if (!is_avatar_changed && !blob) {
        new_profile_url = profile_url;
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
      return res.status(201).send({
        is_success: true,
        message: 'Profile has been updated',
      });
    } catch (err) {
      logger.error(`Error while updating profile: ${err}`);
      return res.status(200).send({
        is_success: false,
        message: err.message,
      });
    }
  });

  app.delete('/api/profile', AUTHENTICATE, async (req, res) => {
    try {
      const { id, password } = req.body;

      if (!id) {
        return res.status(200).send({
          is_success: false,
          message: 'id is required',
        });
      }

      if (!password) {
        return res.status(200).send({
          is_success: false,
          message: 'password is required',
        });
      }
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
      return res.status(200).send({
        is_success: false,
        message: err.message,
      });
    }
  });

  app.get('/api/profile_favorite_users', AUTHENTICATE, async (req, res) => {
    const { id } = req.user;

    let { keyword, sort_key, sort_order, page, limit } = req.query;

    try {
      keyword = apiFilter.validateFilter(keyword, false);
      sort_order = apiFilter.validateSortKey('user', sort_order);
      sort_key = apiFilter.validateSortKey('user', sort_key);
      page = apiFilter.validateDefaultValueFilter(page, 0);
      limit = apiFilter.validateDefaultValueFilter(limit, 10);

      const total_count = await query.get_profile_favorite_users_count(
        id,
        keyword
      );
      const users = await query.get_profile_favorite_users(
        id,
        sort_key,
        sort_order,
        page,
        limit,
        keyword
      );

      return res.status(201).send({
        is_success: true,
        result: {
          page,
          limit,
          users: users.rows,
          total_count: parseInt(total_count.rows[0].total_count),
        },
        message: '',
      });
    } catch (err) {
      logger.error(`Error while selecting user favorite user list: ${err}`);
      return res.status(200).send({
        is_success: false,
        message: err.message,
      });
    }
  });

  app.get(
    '/api/profile_assignable_favorite_users',
    AUTHENTICATE,
    async (req, res) => {
      const { id } = req.user;

      let { keyword, limit } = req.query;

      try {
        keyword = apiFilter.validateFilter(keyword, false);
        limit = apiFilter.validateDefaultValueFilter(limit, 10);

        const result = await query.get_profile_assignable_favorite_users(
          id,
          limit,
          keyword
        );

        return res.status(200).send({
          is_success: true,
          result: {
            users: result.rows,
          },
          message: '',
        });
      } catch (err) {
        logger.error(`Error while selecting user favorite user list: ${err}`);
        return res.status(200).send({
          is_success: false,
          message: err.message,
        });
      }
    }
  );

  app.post('/api/profile_favorite_user', AUTHENTICATE, async (req, res) => {
    try {
      const { id } = req.user;

      const { target_id } = req.body;

      const users = await query.insert_profile_favorite_user(id, target_id);

      return res.status(201).send({
        is_success: true,
        message: '',
      });
    } catch (err) {
      logger.error(`Error while inserting user favorite user: ${err}`);
      return res.status(200).send({
        is_success: false,
        message: err.message,
      });
    }
  });

  app.delete('/api/profile_favorite_user', AUTHENTICATE, async (req, res) => {
    try {
      const { id } = req.user;

      const { target_id } = req.body;

      const users = await query.delete_profile_favorite_user(id, target_id);

      return res.status(201).send({
        is_success: true,
        message: '',
      });
    } catch (err) {
      logger.error(`Error while inserting user favorite user: ${err}`);
      return res.status(200).send({
        is_success: false,
        message: err.message,
      });
    }
  });
};
