const passport = require('passport');
const fs = require('fs');
const mv = require('mv');
const multer = require('multer');
const query = require('../query');
const create_file = require('../utils/create_file');
const create_resource = require('../utils/create_resource');
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, './files');
  },
  filename: (_req, file, cb) => {
    cb(null, file.originalname);
  }
});
const upload = multer({ storage }).array('files');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

module.exports = app => {
  app.get('/api/files', AUTHENTICATE, async (req, res) => {
    const { type_id } = req.query;

    if (!type_id) {
      return res.status(400).send('Please specify the type id');
    }

    try {
      if (type_id === '651dfce3-7412-4982-b4de-0fcf27036609') {
        const scenario_data = req.user.is_admin ? await query.get_all_scenario_list() : await query.get_accessible_scenario_per_user(req.user.id);
        return res.status(200).send(scenario_data.rows);
      }

      if (type_id === 'resources') {
        const resource_data = await query.get_all_resource_list();
        return res.status(200).send(resource_data.rows);
      }
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.get('/api/file', AUTHENTICATE, async (req, res) => {
    const { id, type } = req.query;

    if (!id || !type) {
      return res.status(400).send('Please specify the type id and file id');
    }

    try {
      if (type === 'scenario') {
        const scenario_data = req.user.is_admin ? await query.get_all_scenario_list() : await query.get_accessible_scenario_per_user(req.user.id);
        const data = scenario_data.rows.find(scenario => scenario.id === id);
        return res.status(200).send(data);
      }

      if (type === 'resource') {
        const resource_data = await query.get_all_resource_list();
        const data = resource_data.rows.find(resource => resource.id === id);
        return res.status(200).send(data);
      }
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.post('/api/files', AUTHENTICATE, (req, res) => {
    const { file_type_id } = req.query;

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
      const scenario_auth_promise = [];
      const resource_promise = [];

      req.files.forEach(({ path, mimetype, originalname }) => {
        // Check if a file is metadata
        if (mimetype === 'application/json') {
          const metadata = JSON.parse(fs.readFileSync(path, 'utf-8'));
          const { id, type_name, scenario_type, name, description, creator_id, company_id, time_created, privacy_level, l1_id, l2_id, l3_id, l4_id } = metadata;

          if (type_name === 'Element.Guide') {
            const { resources } = metadata;

            // Push data to scenario_promise array to invoke the query function later
            scenario_promise.push({
              id,
              type_name,
              scenario_type,
              name,
              description,
              creator_id,
              company_id,
              time_created,
              privacy_level,
              fn: query.save_scenario_data
            });

            if (privacy_level !== 'PUBLIC') {
              scenario_auth_promise.push({
                id,
                company_id,
                l1_id,
                l2_id,
                l3_id,
                l4_id,
                fn: query.create_scenario_auth
              });
            }

            // Push data to scenario_resource_promise array to invoke the query function later
            resources.forEach(resource_id => {
              scenario_resource_promise.push({
                scenario_id: id,
                resource_id,
                fn: query.save_scenario_resource_data
              });
            });
          } else {
            const { type_id } = metadata;

            // Push data to resource_promise array to invoke the query function later
            resource_promise.push({
              id,
              type_id,
              type_name,
              description,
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
            fs.mkdirSync(dir, { recursive: true });
          }

          const new_path = `${dir}/${originalname}`;

          // Move the file to the created folder
          mv(path, new_path, err => {
            if (err) {
              fs.unlinkSync(path);
              return res.status(400).send(err);
            }
          });
        }
      });

      // If uploaded file type is scenario, run the promise function that saves scenario data & scenario_resource data
      if (file_type_id === '651dfce3-7412-4982-b4de-0fcf27036609') {
        try {
          await Promise.all(scenario_promise.map(({ fn, id, type_name, scenario_type, name, description, creator_id, company_id, time_created, privacy_level }) => fn(id, type_name, scenario_type, name, description, creator_id, company_id, time_created, privacy_level)));
          await Promise.all(scenario_resource_promise.map(({ fn, scenario_id, resource_id }) => fn(scenario_id, resource_id)));
          scenario_auth_promise.length > 0 && await Promise.all(scenario_auth_promise.map(({ fn, id, company_id, l1_id, l2_id, l3_id, l4_id }) => fn(id, company_id, l1_id, l2_id, l3_id, l4_id)));
          return res.status(201).send(true);
        } catch (err) {
          return res.status(400).send(err.detail);
        }
      } else {
        try {
          await Promise.all(resource_promise.map(({ fn, id, type_name, name, type_id, description }) => fn(id, type_name, name, type_id, description)));
          return res.status(201).send(true);
        } catch (err) {
          return res.status(400).send(err.detail);
        }
      }
    });
  });

  app.delete('/api/files', AUTHENTICATE, async (req, res) => {
    const { id, company_id, type_id } = req.body;

    if (!id) {
      return res.status(400).send('Please specify the id of the file you want to delete');
    }

    if (!type_id) {
      return res.status(400).send('Please specify the type id of the file you want to delete');
    }

    const file_type = type_id === '651dfce3-7412-4982-b4de-0fcf27036609' ? 'scenario' : 'resource';
    const folder = `./files/${type_id}/${id}`;

    if (file_type === 'scenario') {
      try {
        await query.delete_scenario_resource('scenario_id', id);
        await query.delete_scenario_auth(id, company_id);
        await query.delete_scenario(id);
      } catch (err) {
        return res.status(400).send(err);
      }
    } else {
      try {
        await query.delete_scenario_resource('resource_id', id);
        await query.delete_resource(id);
      } catch (err) {
        return res.status(400).send(err);
      }
    }

    // Check if the folder you are trying to delete exists
    if (!fs.existsSync(folder)) {
      return res.status(200).send('Content has been removed from the database');
    } else {
      try {
        const file = fs.readdirSync(folder, 'utf-8');
        fs.unlinkSync(`${folder}/${file[0]}`);
        fs.rmdirSync(folder);
        return res.status(200).send(`${id} has been successfully deleted`);
      } catch (err) {
        return res.status(400).send(err);
      }
    }
  });

  app.get('/api/files/download', AUTHENTICATE, async (req, res) => {
    const { type_id, id } = req.query;

    if (!type_id) {
      return res.status(400).send('Please specify the type id of the file you want to download');
    }

    if (!id) {
      return res.status(400).send('Please specify the id of the file you want to download');
    }

    const folder = `./files/${type_id}/${id}`;

    try {
      const file = fs.readdirSync(folder, 'utf-8');

      if (file.length === 0) {
        return res.status(400).send('No file(s) to download inside this folder');
      }

      const path = `${folder}/${file.filter(file => file.includes('.zip'))[0]}`;

      return res.status(200).download(path);
    } catch (err) {
      return res.status(400).send('No physical file on server to download');
    }
  });

  app.get('/api/resources', AUTHENTICATE, async (req, res) => {
    const { type } = req.query;
    const { company_id, id, is_system_admin } = req.user;

    try {
      if (is_system_admin) {
        const resources = type ? await query.get_all_resource_list_by_type(type) : await query.get_all_resource_list();
        return res.status(200).send(resources.rows);
      } else {
        const resource_list = type ? await query.get_resource_list_by_type(company_id, id, type) : await query.get_resource_list(company_id, id);
        const merged_resource = resource_list.rows.reduce((acc, curr) => {
          const removed = acc.filter(({ id }) => id !== curr.id);
          return [...removed, curr];
        }, [])
        return res.status(200).send(merged_resource);
      }
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.get('/api/resource', AUTHENTICATE, async (req, res) => {
    try {
      const { company_id, id, is_system_admin } = req.user;
      let resource_data;
      resource_data = is_system_admin ? await query.get_resource_data_for_admin(req.query.id) : await query.get_resource_data(company_id, id, req.query.id);
      return res.status(200).send(resource_data.rows[0]);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.put('/api/resource', AUTHENTICATE, async (req, res) => {
    try {
      await query.modify_resource(req.body);
      return res.status(200).send('Content has been modified');
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.delete('/api/resource', AUTHENTICATE, async (req, res) => {
    const { id, url } = req.body;

    try {
      await query.delete_resource(id);
    } catch (err) {
      return res.status(400).send(err);
    }

    const file = `./resource/${url}`;
    const type = url.split('/')[0];
    const folder = url.split('/')[1];

    // Check if the file you are trying to delete exists
    if (!fs.existsSync(file)) {
      return res.status(200).send({ message: 'Resource has been removed from the database' });
    } else {
      try {
        fs.unlinkSync(file);
        fs.rmdirSync(`./resource/${type}/${folder}`);
        return res.status(200).send({ message: `Resource ${id} has been successfully deleted` });
      } catch (err) {
        return res.status(400).send(err);
      }
    }
  });

  app.post('/api/add_resource', AUTHENTICATE, async (req, res) => {
    const { company_id, description, name, privacy_level, time_updated, thumbnail_name, title, type, updator_id, url } = req.body;
    try {
      const new_file = create_file(name, url, type);
      const { file_name, folder, uuid } = new_file;
      const data = {
        updator_id,
        time_updated,
        type,
        title,
        description,
        company_id,
        privacy_level,
        folder,
        uuid,
        file_name,
        thumbnail_name
      };
      const new_resource_data = await create_resource(data);
      const { id, type: file_type } = new_resource_data.rows[0];
      return res.status(201).send({ id, file_type, message: 'Resource has been added successfully' });
    } catch (err) {
      return res.status(400).send(err);
    }
  });
}