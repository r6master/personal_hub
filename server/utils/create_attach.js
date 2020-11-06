const create_file = require('./create_file');
const create_resource = require('./create_resource');
const query = require('../query');

module.exports = (attaches_array, attach_type, id) => {
  attaches_array.map(
    async ({
      company_id,
      description,
      guide_id,
      is_new_local_attach,
      privacy_level,
      resource_id,
      size,
      step_index,
      thumbnail_name,
      time_updated,
      title,
      type,
      updator_id,
      blob,
    }) => {
      if (is_new_local_attach) {
        const new_file = create_file(blob);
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
          thumbnail_name,
          size,
        };
        const resource = await create_resource(data);
        return await query[`create_${attach_type}_attach`](
          id,
          resource.rows[0].id,
          title
        );
      }

      if (!resource_id) {
        return await query[`create_${attach_type}_attach`](
          id,
          resource_id,
          title,
          guide_id,
          step_index
        );
      }

      return await query[`create_${attach_type}_attach`](
        id,
        resource_id,
        title
      );
    }
  );
};
