const query = require('../query');
const getFileType = require('./getFileType');

module.exports = async (company_id, description, name, privacy_level, time_updated, type, updator_id, path_to_file) => {
  const file_type = getFileType(type);
  return await query.create_resource(company_id, description, name, privacy_level, time_updated, file_type, updator_id, path_to_file);
};