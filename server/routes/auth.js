const fs = require('fs');
const passport = require('passport');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const query = require('../query');
const { v4: uuidv4 } = require('uuid');
const mv = require('mv');
const multer = require('multer');
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, './client/public/profile');
  },
  filename: (_req, file, cb) => {
    cb(null, file.originalname);
  }
});
const upload = multer({ storage }).array('profile_pic');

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
        const user_data = {
          ...req.user.rows[0],
          group_roles: user_group_and_role.rows.map(({ group_id, role }) => ({
            group_id,
            role
          }))
        };
        const { is_auth_email, is_system_admin, password, ...user_info } = user_data;
        const data = { ...user_info, token };

        return res.status(200).send(data);
      } catch (err) {
        return res.status(400).send(err);
      }
    });
  });

  app.post('/api/signup', async (req, res, next) => {
    upload(req, res, async err => {
      if (err instanceof multer.MulterError) {
        return res.status(400).send('Multer error has occured while trying to upload');
      } else if (err) {
        return res.status(400).send('Unknown error has occurred while trying to upload');
      }

      const image_file = req.files[0];
      const json_data = JSON.parse(req.body.data);
      const { email, password, first_name, last_name } = json_data;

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

            if (!image_file) {
              new_user = await query.create_user(email, hash, first_name, last_name);
            } else {
              const file_extension = image_file.originalname.split('.')[1];
              const dir = 'client/public/profile';
              const uuid = uuidv4();
              const new_filename = `${uuid}.${file_extension}`;
              const new_path = `${dir}/${new_filename}`;

              if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
              }

              mv(image_file.path, new_path, async err => {
                if (err) {
                  fs.unlinkSync(image_file.path);
                  return res.status(500).send(err);
                }
              });

              new_user = await query.create_user(email, hash, first_name, last_name, new_filename);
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
  });

  app.get('/api/logout', (req, res) => {
    req.logout();
    res.status(200).send({ message: 'You have successfully logged out' });
  });

  app.get('/api/current_user', passport.authenticate('jwt', { session: false }), async (req, res) => {
    try {
      const user_group_and_role = await query.get_user_group_and_role(req.user.id);
      const user_data = {
        ...req.user,
        group_roles: user_group_and_role.rows.map(({ group_id, role }) => ({
          group_id,
          role
        }))
      };
      const { is_auth_email, is_system_admin, password, ...user_info } = user_data;

      return res.status(200).send(user_info);
    } catch (err) {
      return res.status(500).send('Cannot retreive user information');
    }
  });
}