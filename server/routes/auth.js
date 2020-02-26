const passport = require('passport');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const macaddress = require('node-macaddress');
const mobile = require('is-mobile');
const createImageFile = require('../utils/createImageFile');
const query = require('../query');

module.exports = app => {
  app.post('/api/login', passport.authenticate('local', { session: false }), (req, res) => {
    const { id, email, first_name, last_name } = req.user.rows[0];

    // Issue token after login
    jwt.sign({ id, email, first_name, last_name }, 'supersecretkey', { expiresIn: '8h' }, (err, token) => {
      if (err) {
        return res.status(400).send(err);
      }

      macaddress.one((err, mac) => {
        if (err) {
          console.log(err);
        } else {
          console.log(`MAC ADDRESS: ${mac}, IS MOBILE: ${mobile()}`);
        }
      });

      return res.status(201).send({ token, iat: new Date().getTime() });
    });
  });

  app.post('/api/signup', async (req, res, next) => {
    const { email, password, first_name, last_name, image_url, image_type } = req.body;
    try {
      // Check if email is already in use
      const user = await query.get_user_by_value('email', email);

      // Create user with encrypted password if email is not in use
      if (user.rowCount === 0) {
        bcrypt.hash(password, 8, async (err, hash) => {
          if (err) {
            return next(err);
          }

          let new_user;

          if (!image_url) {
            new_user = await query.create_user(email, hash, first_name, last_name);
          } else {
            const path_to_profile_pic = createImageFile(image_type, image_url);

            new_user = await query.create_user(email, hash, first_name, last_name, path_to_profile_pic);
          }

          const { id } = new_user.rows[0];

          // Issue token after signup
          jwt.sign({ id, email, first_name, last_name }, 'supersecretkey', { expiresIn: '8h' }, (err, token) => {
            if (err) {
              return res.status(400).send(err);
            } else {
              return res.status(201).send({ token, iat: new Date().getTime() });
            }
          });
        });
      } else {
        // Send error if email is already in use
        const err = new Error('Email is already in use');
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

  app.get('/api/current_user', passport.authenticate('jwt', { session: false }), async (req, res) => {
    const currentUserData = await query.get_single_user(req.user.id);
    let user_data;

    if (currentUserData.rowCount === 0) {
      user_data = { ...req.user };
    } else {
      user_data = { ...req.user, ...currentUserData.rows[0] };
    }

    const { password, ...without_password } = user_data;
    return res.status(200).send(without_password);
  });
}