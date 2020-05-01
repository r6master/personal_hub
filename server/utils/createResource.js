const query = require('../query');

module.exports = async (name, type, path_to_file) => {
  const file_type = type === 'application/pdf' ? type.split('/')[1] : type.split('/')[0];
  return await query.create_resource(name, file_type, '', path_to_file);
};