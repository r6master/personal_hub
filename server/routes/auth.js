const passport = require('passport');
const bcrypt = require('bcrypt');
const User = require('../models/User');

module.exports = app => {
  app.post('/api/login', passport.authenticate('local'), (req, res) => {
    const { id, email, first_name, last_name, role } = req.user;
    res.status(200).send({ id, email, first_name, last_name, role });
  });

  app.post('/api/signup', async (req, res, next) => {
    const { email, password, first_name, last_name } = req.body;
    try {
      // Check if email provided by user is already in the DB
      const existingUser = await User.findAll({ where: { email } });

      // Create user with hashed password if email is not taken
      if (existingUser.length === 0) {
        bcrypt.hash(password, 8, async (err, hash) => {
          if (err) {
            return next(err);
          }
          const user = await User.create({ email, first_name, last_name, password: hash });

          // Log user in after signup
          req.login(user, err => {
            if (err) {
              return next(err);
            }
            res.redirect(200, '/home');
          });
        });

        // Throw error if email is already taken
      } else {
        const err = new Error('The provided email is already in use.');
        err.statusCode = 422;
        return next(err);
      }
    } catch (err) {
      return next(err);
    }
  });

  app.get('/api/logout', (req, res) => {
    req.logout();
    res.redirect('/');
  });

  app.get('/api/current_user', (req, res) => {
    res.status(200).send(req.user);
  });
}