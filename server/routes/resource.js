const passport = require('passport');
const fs = require('fs');
const query = require('../query');
const create_file = require('../utils/create_file');
const create_thumbnail = require('../utils/create_thumbnail');
const create_resource = require('../utils/create_resource');
const AUTHENTICATE = passport.authenticate('jwt', { session: false });

module.exports = app => {
  app.get('/api/resources', AUTHENTICATE, async (req, res) => {
    const { page, type, limit } = req.query;
    const { company_id, id, is_system_admin } = req.user;
    try {
      if (is_system_admin) {
        const total_count = await query.get_total_resources_count(type);
        const resources = await query.get_all_resource_list_by_type(
          type,
          page,
          limit
        );
        return res.status(200).send({
          page,
          limit,
          results: resources.rows,
          total_count: total_count.rows[0].total_count,
        });
      } else {
        const total_count = await query.get_resource_count(
          company_id,
          id,
          type
        );
        const resource_list = await query.get_resource_list_by_type(
          company_id,
          id,
          type,
          page,
          limit
        );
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
      company_id,
      description,
      privacy_level,
      time_updated,
      thumbnail_file,
      title,
      type,
      updator_id,
      blob,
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

  app.get('/api/resource_search', AUTHENTICATE, async (req, res) => {
    try {
      let resource;
      let total_count;
      const { type, keyword } = req.query;
      const { company_id, id, is_system_admin } = req.user;
      const search_query = `%${keyword.toLowerCase()}%`;
      if (is_system_admin) {
        total_count = await query.get_total_resources_search_count(
          type,
          search_query
        );
        resource = await query.search_all_resources(type, search_query);
      } else {
        total_count = await query.get_resource_search_count(
          company_id,
          id,
          type,
          search_query
        );
        resource = await query.search_resource(
          company_id,
          id,
          type,
          search_query
        );
      }
      return res.status(200).send({
        page: 0,
        results: resource.rows,
        total_count: total_count.rows[0].total_count,
      });
    } catch (err) {
      return res.status(400).send(err);
    }
  });
};
