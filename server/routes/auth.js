const passport = require('passport');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const query = require('../query');

module.exports = app => {
  app.post('/api/login', passport.authenticate('local', { session: false }), (req, res) => {
    if (!req.user.rows) {
      return res.status(200).send(req.user);
    }

    const { id, email, first_name, last_name } = req.user.rows[0];

    // Issue token after login
    jwt.sign({ id, email, first_name, last_name }, 'supersecretkey', { expiresIn: '8h' }, async (err, token) => {
      if (err) {
        return res.status(400).send(err);
      }

      try {
        const user_group_and_role = await query.get_user_group_and_role(id);
        const user_company_id = await query.get_user_company_id(email.split('@')[1]);
        const user_data = {
          ...req.user.rows[0],
          company_id: user_company_id.rowCount === 1 ? user_company_id.rows[0].id : null,
          group_roles: user_group_and_role.rows.map(({ group_id, role }) => ({
            group_id,
            role
          }))
        };
        const { password, ...user_info } = user_data;
        return res.status(200).send({
          ...user_info,
          token,
          iat: new Date().getTime(),
          message: ''
        });
      } catch (err) {
        return res.status(400).send(err);
      }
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
          }

          const new_user = await query.create_user(email, hash, first_name, last_name);
          const { id } = new_user.rows[0];

          // Issue token after signup
          jwt.sign({ id, email, first_name, last_name }, 'supersecretkey', { expiresIn: '8h' }, async (err, token) => {
            if (err) {
              return res.status(400).send(err);
            } else {
              return res.status(201).send({
                id,
                token,
                iat: new Date().getTime(),
                message: 'New user has been created'
              });
            }
          });
        });
      } else {
        // Send error if email is already in use
        const err = {
          token: null,
          iat: null,
          message: 'Email is already in use'
        };
        return next(err);
      }
    } catch (err) {
      return next(err);
    }
  });

  app.get('/api/logout', (req, res) => {
    req.logout();
    res.status(200).send({ message: 'You have successfully logged out' });
  });

  app.get('/api/current_user', passport.authenticate('jwt', { session: false }), async (req, res) => {
    try {
      const user_group_and_role = await query.get_user_group_and_role(req.user.id);
      const user_company_id = await query.get_user_company_id(req.user.email.split('@')[1]);
      const user_data = {
        ...req.user,
        company_id: user_company_id.rowCount === 1 ? user_company_id.rows[0].id : null,
        group_roles: user_group_and_role.rows.map(({ group_id, role }) => ({
          group_id,
          role
        }))
      };
      const { password, ...user_info } = user_data;
      return res.status(200).send(user_info);
    } catch (err) {
      return res.status(400).send({ message: 'Cannot retreive user information' });
    }
  });
}