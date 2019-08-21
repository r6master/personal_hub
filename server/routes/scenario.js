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
  app.get('/api/scenario', passport.authenticate('jwt', { session: false }), async (req, res) => {
    const { id } = req.query;
    if (id === undefined) {
      const scenarios = await query.get_scenario_list();
      return res.status(200).send(scenarios.rows);
    } else {
      const scenario = await query.get_scenario_list_by_id(id);
      return res.status(200).send(scenario.rows);
    }
  });

  app.post('/api/scenario', passport.authenticate('jwt', { session: false }), (req, res) => {
    upload(req, res, err => {
      // Send error if something goes wrong during uploading process
      if (err instanceof multer.MulterError) {
        return res.status(400).send(err);
      }

      // Send error if files have not been selected 
      if (req.files === undefined || req.files.length === 0) {
        return res.status(400).send('You must select a file to upload');
      }

      const scenario_promise = [];
      const scenario_resource_promise = [];

      req.files.forEach(({ path, mimetype, originalname }) => {
        // Check if a file is metadata
        if (mimetype === 'application/json') {
          // Convert file content to readable JSON object and save it to db
          const scenario_metadata = JSON.parse(fs.readFileSync(path, 'utf-8'));
          const { id, type_name, class_name, name, resource_id } = scenario_metadata;
          scenario_promise.push({ id, type_name, class_name, name, creator_id: req.user.first_name, fn: query.save_scenario_data });
          resource_id.forEach(id => {
            scenario_resource_promise.push({ scenario_id: scenario_metadata.id, resource_id: id, fn: query.save_scenario_resource });
          });

          // Delete metadata file from files folder since physical file is not needed
          fs.unlinkSync(path);
        } else {
          // Remove extension from file name to get file ID
          const file_id = originalname.split('.')[0];
          const dir = `./files/651dfce3-7412-4982-b4de-0fcf27036609/${file_id}`;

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

      Promise.all(scenario_promise.map(({ fn, id, type_name, class_name, name, creator_id }) => fn(id, type_name, class_name, name, creator_id)))
        .then(() => Promise.all(scenario_resource_promise.map(({ fn, scenario_id, resource_id }) => fn(scenario_id, resource_id)))
          .then(() => res.status(201).send(true))
          .catch(err => res.status(400).send(err.detail))
        ).catch(err => res.status(400).send(err.detail));
    });
  });
}