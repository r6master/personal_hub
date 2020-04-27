const fs = require('fs');
const path = require('path');
const passport = require('passport');
const query = require('../query');
const { v4: uuidv4 } = require('uuid');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });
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
  app.post('/api/profile_pic', AUTHENTICATE, async (req, res) => {
    upload(req, res, async err => {
      if (err instanceof multer.MulterError) {
        return res.status(400).send('Multer error has occured while trying to upload');
      } else if (err) {
        return res.status(400).send('Unknown error has occurred while trying to upload');
      }

      const image_file = req.files[0];
      const json_data = JSON.parse(req.body.data);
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

      try {
        await query.update_profile_pic(json_data.id, new_filename);
        return res.status(201).send('Profile picture has been updated successfully');
      } catch (err) {
        return res.status(400).send(err);
      }
    });
  });

  app.put('/api/profile_pic', AUTHENTICATE, async (req, res) => {
    const { id, profile_pic } = req.body;
    const dir = path.join(__dirname, `../../client/public/profile/${profile_pic}`);

    try {
      await query.delete_profile_pic(id);
      fs.unlinkSync(dir);
      return res.status(200).send('Profile picture has been removed successfully');
    } catch (err) {
      return res.status(400).send(err);
    }
  });
};