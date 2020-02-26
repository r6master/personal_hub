const passport = require('passport');
const query = require('../query');
const createImageFile = require('../utils/createImageFile');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

module.exports = app => {
  app.post('/api/profile_pic', AUTHENTICATE, async (req, res) => {
    const { id, imageType, imageUrl } = req.body;

    const path_to_profile_pic = createImageFile(imageType, imageUrl);

    try {
      await query.update_profile_pic(id, path_to_profile_pic);
      return res.status(201).send('Profile picture has been updated successfully');
    } catch (err) {
      return res.status(400).send(err);
    }
  });
};