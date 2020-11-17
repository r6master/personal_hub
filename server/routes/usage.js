const passport = require('passport');
const query = require('../query');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

module.exports = app => {
  app.get('/api/usage', AUTHENTICATE, async (req, res) => {
    try {
      console.log(req.query);
      return res.status(200).send('ok');
    } catch (err) {
      return res.status(400).send(err);
    }
  });
};
