const passport = require('passport');
const fs = require('fs');
const mv = require('mv');
const multer = require('multer');
const query = require('../query');
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, `./files/${req.query.type_id}`);
  },
  filename: (req, file, cb) => {
    cb(null, file.originalname);
  }
});
const upload = multer({ storage }).array('files');

module.exports = app => {
  app.post('/api/resource', passport.authenticate('jwt', { session: false }), (req, res) => {
    upload(req, res, err => {
      // Send error if something goes wrong during uploading process
      if (err instanceof multer.MulterError) {
        return res.status(400).send(err);
      }

      // Send error if files have not been selected 
      if (req.files === undefined || req.files.length === 0) {
        return res.status(400).send('You must select a file to upload');
      }

      const promise_arr = [];

      req.files.forEach(({ path, mimetype, originalname, destination }) => {
        // Check if a file is metadata
        if (mimetype === 'application/json') {
          // Convert file content to readable JSON object and save it to db
          const resource_metadata = JSON.parse(fs.readFileSync(path, 'utf-8'));
          const file_id = originalname.split('.')[0];
          const { id, type_name, class_name, name } = resource_metadata;
          promise_arr.push({
            id,
            type_name,
            class_name,
            name,
            path: `${destination}/${file_id}/${originalname}`,
            fn: query.save_resource_data
          });

          // Delete metadata file from files folder since physical file is not needed
          fs.unlinkSync(path);
        } else {
          // Remove extension from file name to get file ID
          const file_id = originalname.split('.')[0];
          const dir = `${destination}/${file_id}`;

          // Make a folder if it doesn't exist
          if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir);
          }

          const new_path = `${dir}/${originalname}`;

          // Move the file to the created folder
          mv(path, new_path, err => {
            if (err) {
              console.log(err);
              fs.unlinkSync(path);
              return res.status(400).send(err);
            }
          });
        }
      });

      Promise.all(promise_arr.map(({ fn, id, type_name, class_name, name, path }) => fn(id, type_name, class_name, name, path)))
        .then(() => res.status(201).send(true))
        .catch(err => res.status(400).send(err.detail));
    });
  });
}