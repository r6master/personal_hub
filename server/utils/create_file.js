const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const get_file_type = require('./get_file_type');

module.exports = (name, blob, type) => {
  const file_name = uuidv4();
  const file_type = get_file_type(type);
  const base64_data = blob.split(';base64,').pop();
  const extension = name.split('.')[1];
  const dir = `./resource/${file_type}`;
  const new_filename = `${file_name}/${file_name}.${extension}`;
  const new_path = `${dir}/${new_filename}`;

  if (!fs.existsSync(`${dir}/${file_name}`)) {
    fs.mkdirSync(`${dir}/${file_name}`, { recursive: true });
  }

  fs.writeFileSync(new_path, base64_data, 'base64');

  return `${file_type}/${new_filename}`;
};