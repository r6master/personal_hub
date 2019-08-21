const passport = require('passport');
const fs = require('fs');
const mv = require('mv');
const multer = require('multer');
const query = require('../query');
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, './files');
  },
  filename: (req, file, cb) => {
    cb(null, file.originalname);
  }
});
const upload = multer({ storage }).array('files');

module.exports = app => {
  app.get('/api/resource', passport.authenticate('jwt', { session: false }), async (req, res) => {
    let resource_type;
    const { type_id } = req.query;
    const data = await query.get_scenario_data();

    switch (type_id) {
      case 'be3cda23-f2cc-4c33-9e40-10a6ffac5977':
        resource_type = 'Resource.Image';
        break;
      case '9d3447fc-e4b5-4687-9f69-017cdee3a7b8':
        resource_type = 'Resource.Model';
        break;
      case '651dfce3-7412-4982-b4de-0fcf27036609':
        // If type is guide, fetch file list from scenario table
        const scenario_data = await query.get_scenario_list();
        return res.status(200).send(scenario_data.rows);
      default:
        return res.status(200).send(data.rows);
    }

    const file_list = data.rows.filter(data => data.resource_type === resource_type);
    return res.status(200).send(file_list);
  });

  app.post('/api/resource', passport.authenticate('jwt', { session: false }), (req, res) => {
    const { type_id } = req.query;

    upload(req, res, err => {
      // Send error if something goes wrong during uploading process
      if (err instanceof multer.MulterError) {
        return res.status(400).send(err);
      }

      // Send error if files have not been selected 
      if (req.files === undefined || req.files.length === 0) {
        return res.status(400).send({ message: 'You must select a file to upload' });
      }

      const promise_arr = [];

      req.files.forEach(({ path, mimetype, originalname }) => {
        // Check if a file is metadata
        if (mimetype === 'application/json') {
          // Convert file content to readable JSON object and save it to db
          const resource_metadata = JSON.parse(fs.readFileSync(path, 'utf-8'));
          const { id, type_name, class_name, name } = resource_metadata;
          promise_arr.push(query.save_resource_data(id, type_name, class_name, name));

          // Delete metadata file from files folder since physical file is not needed
          fs.unlinkSync(path);
        } else {
          // Remove extension from file name to get file ID
          const file_id = originalname.split('.')[0];
          const dir = type_id === undefined ? `./files/${file_id}` : `./files/${type_id}/${file_id}`;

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

      Promise.all(promise_arr)
        .then(() => res.status(201).send(true))
        .catch(err => res.status(400).send(err.detail));
    });
  });
}