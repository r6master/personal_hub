const passport = require('passport');
const fs = require('fs');
const unzipper = require('unzipper');
const { zip } = require('zip-a-folder');
const query = require('../query');
const create_file = require('../utils/create_file');
const create_thumbnail = require('../utils/create_thumbnail');
const create_resource = require('../utils/create_resource');
const mv = require('mv');
const multer = require('multer');
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, './resource');
  },
  filename: (_req, file, cb) => {
    cb(null, file.originalname);
  },
});
const upload = multer({ storage }).single('file');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

module.exports = app => {
  app.get('/api/resources', AUTHENTICATE, async (req, res) => {
    const { keyword, page, type, limit } = req.query;
    const { company_id, id, is_system_admin } = req.user;
    const search_query = keyword ? `%${keyword.toLowerCase()}%` : '';
    try {
      if (is_system_admin) {
        const total_count = await query.get_total_resources_count({
          type,
          keyword: search_query,
        });
        const resources = await query.get_all_resource_list_by_type({
          type,
          page,
          limit,
          keyword: search_query,
        });
        return res.status(200).send({
          page,
          limit,
          results: resources.rows,
          total_count: total_count.rows[0].total_count,
        });
      } else {
        const total_count = await query.get_resource_count({
          company_id,
          id,
          type,
          keyword: search_query,
        });
        const resource_list = await query.get_resource_list_by_type({
          company_id,
          id,
          type,
          page,
          limit,
          keyword: search_query,
        });
        const merged_resource = resource_list.rows.reduce((acc, curr) => {
          const removed = acc.filter(({ id }) => id !== curr.id);
          return [...removed, curr];
        }, []);
        return res.status(200).send({
          page,
          limit,
          results: merged_resource,
          total_count: total_count.rows[0].total_count,
        });
      }
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.get('/api/resource', AUTHENTICATE, async (req, res) => {
    try {
      const { company_id, id, is_system_admin } = req.user;
      let resource_data;
      resource_data = is_system_admin
        ? await query.get_resource_data_for_admin(req.query.id)
        : await query.get_resource_data(company_id, id, req.query.id);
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
      return res
        .status(200)
        .send({ message: 'Resource has been removed from the database' });
    } else {
      try {
        fs.unlinkSync(file);
        fs.rmdirSync(`./resource/${type}/${folder}`, { recursive: true });
        return res
          .status(200)
          .send({ message: `Resource ${id} has been successfully deleted` });
      } catch (err) {
        return res.status(400).send(err);
      }
    }
  });

  app.post('/api/resource', AUTHENTICATE, async (req, res) => {
    const {
      blob,
      company_id,
      description,
      privacy_level,
      size,
      time_updated,
      thumbnail_file,
      title,
      type,
      updator_id,
    } = req.body;
    try {
      let thumbnail_name;
      const new_file = create_file(blob);
      const { file_name, folder, uuid } = new_file;

      if (thumbnail_file) {
        const new_thumbnail = create_thumbnail(thumbnail_file, folder, uuid);
        const { file_name } = new_thumbnail;
        thumbnail_name = file_name;
      } else {
        thumbnail_name = null;
      }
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
        thumbnail_name,
        size,
      };
      const new_resource_data = await create_resource(data);
      const { id } = new_resource_data.rows[0];
      return res.status(201).send({
        id,
        message: 'Resource has been added successfully',
      });
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.post('/api/attachable_resources', AUTHENTICATE, async (req, res) => {
    try {
      const { group_id } = req.body;
      const group_id_string = group_id ? `'${group_id.join("',")}'` : null;
      const request = await query.get_attachable_resource_list({
        ...req.body,
        group_id: group_id_string,
      });
      return res.status(200).send(request.rows);
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  // API FOR ZINNOSTUDIO & ZINNOVIEW
  app.post('/api/upload_resource', AUTHENTICATE, async (req, res) => {
    try {
      upload(req, res, async err => {
        if (err instanceof multer.MulterError) {
          return res
            .status(400)
            .send('Multer error has occured while trying to upload');
        } else if (err) {
          return res
            .status(400)
            .send('Unknown error has occurred while trying to upload');
        }

        let new_dir;
        let new_path_to_zip_file;
        const {
          id,
          type,
          uuid,
          privacy_level,
          company_id,
          creator_id,
          group_id,
          file_name,
          thumbnail_name,
        } = req.body;
        const { destination, size, path, originalname } = req.file;

        if (id.toLowerCase() === 'null') {
          // create new resource
          const new_resource = await query.create_resource({
            thumbnail_name,
            type,
            size,
            uuid,
            updator_id: creator_id,
            time_updated: new Date().toUTCString(),
            title: file_name,
            description: null,
            company_id: company_id,
            privacy_level: privacy_level,
            folder: type,
            file_name: file_name,
          });

          // create resource group if group_id array exists
          if (group_id) {
            JSON.parse(group_id).forEach(
              async group_id =>
                await query.create_resource_group(
                  new_resource.rows[0].id,
                  group_id
                )
            );
          }

          new_dir = `${destination}/${type}/${new_resource.rows[0].id}`;
          new_path_to_zip_file = `${new_dir}/${originalname}`;
        } else {
          // update resource
          await query.modify_resource({
            title: file_name,
            description: '',
            time_updated: new Date().toUTCString(),
            privacy_level,
            id,
          });

          // delete & create new resource group
          if (JSON.parse(group_id)) {
            await query.delete_resource_group(id);
            group_id.forEach(
              async group_id => await query.create_resource_group(id, group_id)
            );
          }

          new_dir = `${destination}/${type}/${id}`;
          new_path_to_zip_file = `${new_dir}/${originalname}`;
        }

        // move zip file into new_path_to_zip_file
        mv(path, new_path_to_zip_file, { mkdirp: true }, async err => {
          if (err) {
            await fs.unlinkSync(path);
            console.log('MOVE FILE ERROR: ', err);
            return res.status(400).send(err);
          } else {
            // unzip zip file
            await fs
              .createReadStream(new_path_to_zip_file)
              .pipe(unzipper.Extract({ path: new_dir }));
            // delete original zip file
            await fs.unlinkSync(new_path_to_zip_file);
          }
        });
      });
      return res
        .status(201)
        .send({ message: 'Resource successfully uploaded' });
    } catch (err) {
      return res.status(400).send(err);
    }
  });

  app.get('/api/download_resource', AUTHENTICATE, async (req, res) => {
    try {
      const request = await query.get_resource_folder_path(req.query.id);
      const folder_to_zip = `./resource/${request.rows[0].url}`;
      const zip_file_path = `./resource/${req.query.id}.zip`;
      if (fs.existsSync(folder_to_zip)) {
        await zip(folder_to_zip, zip_file_path);
      } else {
        return res
          .status(200)
          .send({ message: 'Error! Target folder not found' });
      }

      return res.status(200).download(zip_file_path, err => {
        if (err) {
          console.err(err);
        } else {
          fs.unlinkSync(zip_file_path);
        }
      });
    } catch (err) {
      return res.status(400).send(err);
    }
  });
};
