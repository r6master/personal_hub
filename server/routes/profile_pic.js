const passport = require('passport');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const query = require('../query');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

module.exports = app => {
  app.post('/api/profile_pic', AUTHENTICATE, async (req, res) => {
    const { id, imageType, imageUrl } = req.body;

    let base64Data;
    let extension;

    if (imageType === 'image/png') {
      base64Data = imageUrl.replace(/^data:image\/png;base64,/, '');
      extension = 'png';
    } else if (imageType === 'image/jpg') {
      base64Data = imageUrl.replace(/^data:image\/jpg;base64,/, '');
      extension = 'jpg';
    } else {
      base64Data = imageUrl.replace(/^data:image\/jpeg;base64,/, '');
      extension = 'jpeg';
    }

    const imageFile = `${uuidv4()}.${extension}`;
    const dir = path.join(__dirname, `../../client/public/profile/${imageFile}`);

    fs.writeFileSync(dir, base64Data, 'base64');

    const path_to_profile_pic = `/profile/${imageFile}`;

    try {
      await query.update_profile_pic(id, path_to_profile_pic);
      return res.status(201).send('Profile picture has been updated successfully');
    } catch (err) {
      return res.status(400).send(err);
    }
  });
};