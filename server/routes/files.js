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
  app.get('/api/files', passport.authenticate('jwt', { session: false }), async (req, res) => {
    const { type_id } = req.query;
    const file_types = [
      { id: '651dfce3-7412-4982-b4de-0fcf27036609', name: 'Element.Guide' },
      { id: 'be3cda23-f2cc-4c33-9e40-10a6ffac5977', name: 'Resource.Image' },
      { id: '9d3447fc-e4b5-4687-9f69-017cdee3a7b8', name: 'Resource.Model' }
    ];

    if (type_id === undefined) {
      return res.status(400).send('Please specify the type id');
    }

    // Find the file type from the array that matches the query 
    const file_data = file_types.find(({ id }) => id === type_id);

    if (!file_data) {
      return res.status(400).send('Invalid type id. Please check the type id again');
    }

    // If file type is scenario, execute get scenario query
    if (file_data.id === '651dfce3-7412-4982-b4de-0fcf27036609') {
      try {
        const company_list = await query.get_company_list();
        const scenario_data = req.user.role === 'ADMIN' ? await query.get_all_scenario_list() : await query.get_accessible_scenario_per_user(req.user.company_id, req.user.id);
        const part_data_promise = await Promise.all(scenario_data.rows.map(scenario => query.get_scenarios_main_parts(scenario.id)));
        const part_data = part_data_promise.reduce((acc, curr) => acc.concat(curr.rows), []);
        const scenario_data_with_parts = scenario_data.rows.map(scenario => ({
          ...scenario,
          parts: part_data.filter(({ scenario_id }) => scenario_id === scenario.id),
          company: company_list.rows.find(({ id }) => id === scenario.company_id) || scenario.company_id
        }));
        return res.status(200).send(scenario_data_with_parts);
      } catch (err) {
        return res.status(400).send(err);
      }
    } else {
      try {
        // Execute get resource query and filter the list by resource type
        const resource_data = await query.get_all_resource_list();
        const filtered_data = resource_data.rows.filter(({ type_name }) => type_name === file_data.name);
        return res.status(200).send(filtered_data);
      } catch (err) {
        return res.status(400).send(err);
      }
    }
  });

  app.post('/api/files', passport.authenticate('jwt', { session: false }), (req, res) => {
    upload(req, res, async err => {
      // Send error if something goes wrong during uploading process
      if (err instanceof multer.MulterError) {
        return res.status(400).send('Multer error has occured while trying to upload');
      } else if (err) {
        return res.status(400).send('Unknown error has occurred while trying to upload');
      }

      // Send error if files have not been selected 
      if (req.files === undefined || req.files.length === 0) {
        return res.status(400).send('You must select a file to upload');
      }

      const scenario_promise = [];
      const scenario_resource_promise = [];
      const resource_promise = [];
      let file_type_id;

      req.files.forEach(({ path, mimetype, originalname }) => {
        // Check if a file is metadata
        if (mimetype === 'application/json') {
          const metadata = JSON.parse(fs.readFileSync(path, 'utf-8'));
          const { id, type_name, class_name, name, creator_id, company_id, time_created, description } = metadata;

          if (type_name === 'Element.Guide') {
            const { resource_id, is_public } = metadata;
            file_type_id = '651dfce3-7412-4982-b4de-0fcf27036609';

            // Push data to scenario_promise array to invoke the query function later
            scenario_promise.push({
              id,
              type_name,
              class_name,
              name,
              creator_id,
              time_created,
              description,
              is_public,
              company_id,
              fn: query.save_scenario_data
            });

            // Push data to scenario_resource_promise array to invoke the query function later
            resource_id.forEach(resource_id => {
              scenario_resource_promise.push({
                scenario_id: id,
                resource_id,
                fn: query.save_scenario_resource_data
              });
            });
          } else {
            if (type_name === 'Resource.Model') {
              file_type_id = '9d3447fc-e4b5-4687-9f69-017cdee3a7b8';
            }

            if (type_name === 'Resource.Image') {
              file_type_id = 'be3cda23-f2cc-4c33-9e40-10a6ffac5977';
            }

            const { type_id } = metadata;

            // Push data to resource_promise array to invoke the query function later
            resource_promise.push({
              id,
              type_id,
              type_name,
              class_name,
              name,
              fn: query.save_resource_data
            });
          }

          // Delete metadata file from files folder
          fs.unlinkSync(path);
        } else {
          // Remove extension from file name to get file ID
          const file_id = originalname.split('.')[0];

          // Dynamically create the directory of where the uploaded zip files will be saved.
          const dir = `./files/${file_type_id}/${file_id}`;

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

      // If uploaded file type is scenario, run the promise function that saves scenario data & scenario_resource data
      if (file_type_id === '651dfce3-7412-4982-b4de-0fcf27036609') {
        try {
          await Promise.all(scenario_promise.map(({ fn, id, type_name, class_name, name, creator_id, time_created, description, is_public, company_id }) => fn(id, type_name, class_name, name, creator_id, time_created, description, is_public, company_id)));
          await Promise.all(scenario_resource_promise.map(({ fn, scenario_id, resource_id }) => fn(scenario_id, resource_id)));
          return res.status(201).send(true);
        } catch (err) {
          return res.status(400).send(err.detail);
        }
      } else {
        try {
          await Promise.all(resource_promise.map(({ fn, id, type_id, type_name, class_name, name }) => fn(id, type_id, type_name, class_name, name)));
          return res.status(201).send(true);
        } catch (err) {
          return res.status(400).send(err.detail);
        }
      }
    });
  });

  app.delete('/api/files', passport.authenticate('jwt', { session: false }), async (req, res) => {
    const { type_id, id } = req.query;

    if (type_id === undefined) {
      return res.status(400).send('Please specify the type id of the file you want to delete');
    }

    if (id === undefined) {
      return res.status(400).send('Please specify the id of the file you want to delete');
    }

    const file_type = type_id === '651dfce3-7412-4982-b4de-0fcf27036609' ? 'scenario' : 'resource';
    const folder = `./files/${type_id}/${id}`;

    if (file_type === 'scenario') {
      try {
        await query.delete_scenario_data(id);
        await query.delete_scenario_resource_data(id);
      } catch (err) {
        return res.status(400).send(err);
      }
    } else {
      try {
        await query.delete_resource_data(id);
      } catch (err) {
        return res.status(400).send(err);
      }
    }

    // Check if the folder you are trying to delete exists
    if (!fs.existsSync(folder)) {
      return res.status(400).send('Physical file does not exist. Removed file data from the database instead');
    } else {
      try {
        const file = await fs.readdirSync(folder, 'utf-8');
        await fs.unlinkSync(`${folder}/${file[0]}`);
        await fs.rmdirSync(folder);
        return res.status(200).send(`${id} has been successfully deleted`);
      } catch (err) {
        return res.status(400).send(err);
      }
    }
  });

  app.get('/api/files/download', passport.authenticate('jwt', { session: false }), async (req, res) => {
    const { type_id, id } = req.query;

    if (type_id === undefined) {
      return res.status(400).send('Please specify the type id of the file you want to download');
    }

    if (id === undefined) {
      return res.status(400).send('Please specify the id of the file you want to download');
    }

    const folder = `./files/${type_id}/${id}`;

    try {
      const file = await fs.readdirSync(folder, 'utf-8');

      if (file.length === 0) {
        return res.status(400).send('No file(s) to download inside this folder');
      }

      const path = `${folder}/${file[0]}`;

      return res.status(200).download(path);
    } catch (err) {
      return res.status(400).send('No physical file on server to download');
    }
  });

  app.put('/api/files', passport.authenticate('jwt', { session: false }), async (req, res) => {
    const { company_id, id } = req.body;

    if (company_id === undefined || id === undefined) {
      return res.status(400).send('You must specify the company id and scenario id');
    }

    try {
      await query.update_scenario_company_id(company_id, id);
      return res.status(200).send('Scenario company id has been updated');
    } catch (err) {
      return res.status(400).send(err);
    }
  });
}