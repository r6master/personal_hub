const passport = require('passport');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const query = require('../query');

module.exports = app => {
  app.post('/api/login', passport.authenticate('local', { session: false }), (req, res) => {
    const { id, email, first_name, last_name } = req.user.rows[0];

    // Issue token after login
    jwt.sign({ id, email, first_name, last_name }, 'supersecretkey', { expiresIn: '8h' }, (err, token) => {
      if (err) {
        return res.status(400).send(err);
      } else {
        return res.status(201).send({ token, iat: new Date().getTime() });
      }
    });
  });

  app.post('/api/signup', async (req, res, next) => {
    // Create tables if they don't exist in the database
    await query.create_users_table();
    await query.create_device_sequence();
    await query.create_device_table();
    await query.create_role_table();
    await query.create_user_auth_sequence();
    await query.create_user_auth_table();
    const { email, password, first_name, last_name } = req.body;
    try {
      // Check if email is already in use
      const user = await query.get_user_by_value('email', email);

      // Create user with encrypted password if email is not in use
      if (user.rowCount === 0) {
        bcrypt.hash(password, 8, async (err, hash) => {
          if (err) {
            return next(err);
          } else {
            try {
              // Create new user into users table
              const new_user = await query.create_user(email, hash, first_name, last_name);
              const { id } = new_user.rows[0];

              // Assign company id as null and role as viewer
              await query.create_user_auth(id, null, 'VIEWER');

              // Issue token after signup
              jwt.sign({ id, email, first_name, last_name }, 'supersecretkey', { expiresIn: '8h' }, (err, token) => {
                if (err) {
                  return res.status(400).send(err);
                } else {
                  return res.status(201).send({ token, iat: new Date().getTime() });
                }
              });
            } catch (err) {
              return next(err);
            }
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
    res.status(200).send('You have successfully logged out');
  });

  app.get('/api/current_user', passport.authenticate('jwt', { session: false }), (req, res) => {
    const { password, ...without_password } = req.user;
    return res.status(200).send(without_password);
  });
}