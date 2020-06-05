const query = require('../query');
const get_file_type = require('./get_file_type');

module.exports = async (company_id, description, name, privacy_level, time_updated, type, updator_id, path_to_file) => {
  const file_type = get_file_type(type);
  return await query.create_resource(company_id, description, name, privacy_level, time_updated, file_type, updator_id, path_to_file);
};