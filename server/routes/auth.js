const passport = require('passport');
const macaddress = require('macaddress');
const bcrypt = require('bcryptjs');
const query = require('../query');
const fireauth = require('../utils/firebase');
const admin = require('firebase-admin');
const serviceAccount = require('../services/intellian-20f4f-firebase-adminsdk-hfjbm-bda3961ee1.json');

module.exports = app => {
  // init firebase app
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    databaseURL: 'https://intellian-20f4f.firebaseio.com',
  });

  app.put(
    '/api/login',
    passport.authenticate('local', {
      session: false,
    }),
    (req, res) => {
      if (!req.user.rows) {
        return res.status(200).send(req.user);
      }

      const { id, email, first_name, last_name } = req.user.rows[0];

      if (!req.user.rows[0].is_email_auth) {
        return res.status(200).send({
          message: 'Email is not verified',
        });
      }

      if (req.user.rows[0].is_banned) {
        return res.status(200).send({
          message: 'Your account has been banned',
        });
      }

      //fcreate firebase token
      const additionalClaims = {
        premiumAccount: true,
        email,
        first_name,
        last_name,
      };

      admin
        .auth()
        .createCustomToken(id, additionalClaims)
        .then(function (token) {
          // Sign in using custom token
          fireauth.signInWithCustomToken(token).catch(err => console.log(err));
          // Save device info to db
          macaddress.one((err, mac) => {
            if (err) console.log(err);
            const ip =
              req.header('x-forwarded-for') || req.connection.remoteAddress;
            console.log({
              user_id: id,
              ip_address: ip,
              mac_address: mac,
              time_access: Date.now(),
            });
          });
          // Send token back to client
          return res.status(200).send({
            ...req.user.rows[0],
            token,
            iat: new Date().getTime(),
            message: '',
          });
        })
        .catch(function (error) {
          console.log('Error creating custom token:', error);
          return res.status(400).send(error);
        });
    }
  );

  app.post('/api/signup', async (req, res, next) => {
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

          let new_user;
          const domain = email.split('@')[1];
          const company_id = await query.get_company_id_by_domain(domain);

          if (company_id.rowCount === 0) {
            new_user = await query.create_user(
              email,
              hash,
              first_name,
              last_name
            );
          } else {
            new_user = await query.create_user(
              email,
              hash,
              first_name,
              last_name,
              company_id.rows[0].company_id
            );
          }

          const { id } = new_user.rows[0];

          return res.status(201).send({
            id,
            message: 'New user has been created',
          });
        });
      } else {
        // Send error if email is already in use
        const err = { message: 'Email is already in use' };
        return next(err);
      }
    } catch (err) {
      return next(err);
    }
  });

  app.get('/api/logout', (req, res) => {
    req.logout();
    res.status(200).send({
      message: 'You have successfully logged out',
    });
  });

  app.get(
    '/api/current_user',
    passport.authenticate('jwt', {
      session: false,
    }),
    (req, res) => res.status(200).send(req.user)
  );
};
