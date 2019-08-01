const passport = require('passport');
const query = require('../query');

module.exports = app => {
  app.post('/api/login', passport.authenticate('local'), (req, res) => {
    res.status(201).send('You have logged in successfully');
  });

  app.post('/api/signup', query.createUser);

  app.get('/api/logout', (req, res) => {
    req.logout();
    res.redirect('/');
  });

  app.get('/api/current_user', (req, res) => {
    if (req.user) {
      const { id, email, first_name, last_name, role } = req.user;
      return res.status(200).send({ id, email, first_name, last_name, role });
    } else {
      return res.status(401).send('You are not logged in');
    }
  });
}