const create_file = require('./create_file');
const create_resource = require('./create_resource');
const query = require('../query');

module.exports = (attaches_array, attach_type, id) => {
  attaches_array.map(async ({ company_id, description, guide_id, is_new_local_attach, privacy_level, resource_id, time_updated, title, type, updator_id, url }) => {
    if (is_new_local_attach) {
      const path_to_file = create_file(title, url, type);
      const resource = await create_resource(company_id, description, title, privacy_level, time_updated, type, updator_id, path_to_file);
      return await query[`create_${attach_type}_attach`](id, resource.rows[0].id, title);
    }

    if (!resource_id) {
      return await query[`create_${attach_type}_attach`](id, resource_id, title, guide_id);
    }

    return await query[`create_${attach_type}_attach`](id, resource_id, title);
  });
};