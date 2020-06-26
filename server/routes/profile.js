const passport = require('passport');
const query = require('../query');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

module.exports = app => {
  app.post('/api/profile', AUTHENTICATE, async (req, res) => {
    try {
      const { id, title, telephone, blob } = req.body;
      await query.update_user_info(id, title, telephone, blob);
      return res.status(201).send({ message: 'User information has been updated' });
    } catch (err) {
      console.log(err)
      return res.status(400).send(err);
    }
  });
};