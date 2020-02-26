const fs = require('fs');
const path = require('path');
const passport = require('passport');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const macaddress = require('node-macaddress');
const mobile = require('is-mobile');
const { v4: uuidv4 } = require('uuid');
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
            // Create profile image file if image was provided by user
            let base64Data;
            let extension;

            if (image_type === 'image/png') {
              base64Data = image_url.replace(/^data:image\/png;base64,/, '');
              extension = 'png';
            } else if (image_type === 'image/jpg') {
              base64Data = image_url.replace(/^data:image\/jpg;base64,/, '');
              extension = 'jpg';
            } else {
              base64Data = image_url.replace(/^data:image\/jpeg;base64,/, '');
              extension = 'jpeg';
            }

            const imageFile = `${uuidv4()}.${extension}`;
            const dir = path.join(__dirname, `../../client/public/profile/${imageFile}`);

            fs.writeFileSync(dir, base64Data, 'base64');

            // Create new user into users table with path to profile pic
            const path_to_profile_pic = `/profile/${imageFile}`;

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