const passport = require('passport');
const query = require('../query');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });
const create_file = require('../utils/create_file');

module.exports = app => {
  app.put('/api/profile', AUTHENTICATE, async (req, res) => {
    try {
      const { id, title, telephone } = req.body;
      await query.update_user_info(id, title, telephone);
      return res.status(201).send({ message: 'User information has been updated' });
    } catch (err) {
      console.log(err)
      return res.status(400).send(err);
    }
  });

  app.put('/api/profile_pic', AUTHENTICATE, async (req, res) => {
    try {
      const { id, blob, name, type } = req.body;
      const profile_url = create_file(name, blob, type);
      await query.update_user_profile_url(id, profile_url);
      return res.status(201).send(profile_url);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.delete('/api/profile_pic', AUTHENTICATE, async (req, res) => {
    try {
      await query.delete_user_profile_url(req.body.id);
      return res.status(201).send({ message: 'User profile has been deleted ' });
    } catch (err) {
      return res.status(400).send(err);
    }
  });
};