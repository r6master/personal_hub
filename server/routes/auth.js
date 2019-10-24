const passport = require('passport');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const macaddress = require('node-macaddress');
const mobile = require('is-mobile');
const query = require('../query');

module.exports = app => {
  app.post('/api/login', passport.authenticate('local', { session: false }), (req, res) => {
    const { id, email, first_name, last_name, role, company_id } = req.user.rows[0];

    // Issue token after login
    jwt.sign({ id, email, first_name, last_name, role, company_id }, 'supersecretkey', { expiresIn: '8h' }, (err, token) => {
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
              const new_user = await query.create_user(email, hash, first_name, last_name, 'VIEWER', null);
              const { id, role, company_id } = new_user.rows[0];

              // Issue token after signup
              jwt.sign({ id, email, first_name, last_name, role, company_id }, 'supersecretkey', { expiresIn: '8h' }, (err, token) => {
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

  app.get('/api/current_user', passport.authenticate('jwt', { session: false }), async (req, res) => {
    // Find company data with current user's company_id
    const company = await query.get_company_by_value('id', req.user.company_id);
    let user_data;

    // If current user's company data is null, set company_name and company_domain to null
    if (company.rowCount === 0) {
      user_data = { ...req.user, company_name: null, company_domain: null };
    } else {
      const { name, domain } = company.rows[0];
      user_data = { ...req.user, company_name: name, company_domain: domain };
    }

    const { password, ...without_password } = user_data;
    return res.status(200).send(without_password);
  });
}