const passport = require('passport');
const bcrypt = require('bcrypt');
const query = require('../query');

module.exports = app => {
  app.post('/api/login', passport.authenticate('local'), (req, res) => {
    const { id, email, first_name, last_name, role } = req.user.rows[0];
    return res.status(201).send({ id, email, first_name, last_name, role });
  });

  app.post('/api/signup', async (req, res, next) => {
    // Create users table if it doesn't exist in the database
    await query.create_users_table();
    const { email, password, first_name, last_name } = req.body;
    try {
      // Check if email is already in use
      const user = await query.get_user_by_value('email', email);

      // Create user with encrypted password if email is not in use
      if (user.rowCount === 0) {
        bcrypt.hash(password, 8, async (err, hash) => {
          if (err) {
            return next(err);
          }

          try {
            // Insert user into users table and return its data back
            const user = await query.create_user(email, hash, first_name, last_name);

            // Log user in after signup
            req.login(user, err => {
              // If there is an error while logging in, send error
              if (err) {
                return next(err);
              }

              // Redirect user to home route *May have to refactor for xync studio*
              res.redirect(200, '/contents');
            });
          } catch (err) {
            return next(err);
          }
        });
      } else {
        // Send error if email is already in use
        const err = new Error('Email is already in use.');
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
    // If user is currently logged in, send that data
    if (req.user) {
      const { id, email, first_name, last_name, role } = req.user;
      return res.status(200).send({ id, email, first_name, last_name, role });
    } else {
      return res.status(401).send('You are not logged in');
    }
  });
}