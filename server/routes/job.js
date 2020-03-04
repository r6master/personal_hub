const passport = require('passport');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

module.exports = app => {
  app.post('/api/job', AUTHENTICATE, async (req, res) => {
    console.log(req.body);
    return res.status(201).send('Job successfully created');
  });
};