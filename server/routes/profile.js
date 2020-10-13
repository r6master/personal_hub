const passport = require('passport');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });
const query = require('../query');
const create_file = require('../utils/create_file');

module.exports = app => {
  app.put('/api/profile', AUTHENTICATE, async (req, res) => {
    try {
      const { id, first_name, last_name, title, telephone } = req.body;
      await query.update_user_info(id, first_name, last_name, title, telephone);
      return res
        .status(201)
        .send({ message: 'User information has been updated' });
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.put('/api/profile_pic', AUTHENTICATE, async (req, res) => {
    try {
      const { id, blob, profile_url } = req.body;

      const new_file = create_file(blob);
      const { file_name, folder, uuid } = new_file;
      const new_profile_url = `${folder}/${uuid}/${file_name}`;

      if (profile_url) {
        const folder = `${profile_url.split('/')[0]}/${
          profile_url.split('/')[1]
        }`;
        fs.unlinkSync(`resource/${profile_url}`);
        fs.rmdirSync(`resource/${folder}`);
      }

      await query.update_user_profile_url(id, new_profile_url);
      return res.status(201).send(new_profile_url);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.delete('/api/profile_pic', AUTHENTICATE, async (req, res) => {
    try {
      const { id, profile_url } = req.body;
      const folder = `${profile_url.split('/')[0]}/${
        profile_url.split('/')[1]
      }`;
      await query.delete_user_profile_url(id);
      fs.unlinkSync(`resource/${profile_url}`);
      fs.rmdirSync(`resource/${folder}`);
      return res
        .status(201)
        .send({ message: 'User profile has been deleted ' });
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.delete('/api/profile', AUTHENTICATE, async (req, res) => {
    try {
      const { id, password } = req.body;
      const user = await query.get_user_by_value('id', id);
      const match = await bcrypt.compare(password, user.rows[0].password);

      if (match) {
        await query.delete_user(id);
        return res.status(200).send({
          message: 'User account has been deleted',
        });
      } else {
        return res.status(200).send({
          message: 'The provided password is incorrect',
          error: 'Incorrect password',
        });
      }
    } catch (err) {
      return res.status(400).send(err);
    }
  });
};
