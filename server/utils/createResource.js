const query = require('../query');

module.exports = async (company_id, description, name, privacy_level, time_updated, type, updator_id, path_to_file) => {
  const file_type = type === 'application/pdf' ? type.split('/')[1] : type.split('/')[0];
  return await query.create_resource(company_id, description, name, privacy_level, time_updated, file_type, updator_id, path_to_file);
};