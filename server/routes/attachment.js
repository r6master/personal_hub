const fs = require('fs');
const path = require('path');
const passport = require('passport');
const createImageFile = require('../utils/createImageFile');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

module.exports = app => {
  app.post('/api/attachment', AUTHENTICATE, async (req, res) => {
    console.log(req.body);
    // const { id, imageType, imageUrl, profile_pic } = req.body;

    // if (profile_pic) {
    //   const dir = path.join(__dirname, `../../client/public/${profile_pic}`);

    //   try {
    //     await query.delete_profile_pic(id);
    //     fs.unlinkSync(dir);
    //   } catch (err) {
    //     return res.status(400).send(err);
    //   }
    // }

    // const path_to_profile_pic = createImageFile(imageType, imageUrl);

    // try {
    //   await query.update_profile_pic(id, path_to_profile_pic);
    //   return res.status(201).send('Profile picture has been updated successfully');
    // } catch (err) {
    //   return res.status(400).send(err);
    // }
  });

  app.put('/api/attachment', AUTHENTICATE, async (req, res) => {
    console.log(req.body);
    // const { id, profile_pic } = req.body;
    // const dir = path.join(__dirname, `../../client/public/${profile_pic}`);

    // try {
    //   await query.delete_profile_pic(id);
    //   fs.unlinkSync(dir);
    //   return res.status(200).send('Profile picture has been removed successfully');
    // } catch (err) {
    //   return res.status(400).send(err);
    // }
  });
};