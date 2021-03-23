const passport = require('passport');
const query = require('../query');
const logger = require('../utils/logger')('user_group.js');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

module.exports = app => {
  app.get('/api/user_group', AUTHENTICATE, async (req, res) => {
    try {
      const user_group = await query.get_user_group_by_group_id(
        req.query.group_id
      );
      return res.status(200).send(user_group.rows);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.post('/api/user_group', AUTHENTICATE, async (req, res) => {
    try {
      const { email, group_id } = req.body;
      const user_data = await query.get_user_by_value('email', email);
      if (user_data.rowCount !== 1) {
        logger.info(`Email not found: ${email}`);
        return res.status(200).send({
          message: 'Error! User associated with that email is not found',
        });
      }

      const { id } = user_data.rows[0];
      const is_duplicate = await query.check_user_in_user_group(id, group_id);
      if (is_duplicate.rowCount === 1) {
        logger.info(`User already in the group: ${email}`);
        return res.status(200).send({
          message:
            'Error! The user associated with that email is already in the group',
        });
      }
      const new_user_group = await query.create_user_group(
        user_data.rows[0].id,
        group_id
      );
      const new_data = await query.get_user_group_data_by_id(
        new_user_group.rows[0].id
      );
      logger.info(`User assigned: ${JSON.stringify(req.body)}`);
      return res.status(201).send(new_data.rows[0]);
    } catch (err) {
      logger.error(`Error while assigning user: ${err}`);
      return res.status(400).send(err);
    }
  });

  app.delete('/api/user_group', AUTHENTICATE, async (req, res) => {
    try {
      await query.remove_user_from_user_group(req.body.id);
      logger.info(`User removed: ${req.body.id}`);
      return res
        .status(200)
        .send({ message: 'User has been removed from the group' });
    } catch (err) {
      logger.error(`Error while removing user: ${err}`);
      return res.status(400).send(err);
    }
  });
};
