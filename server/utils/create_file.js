const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const get_file_type = require('./get_file_type');

module.exports = (name, blob, type) => {
  const uuid = uuidv4();
  const folder = get_file_type(type);
  const base64_data = blob.split(';base64,').pop();
  const extension = name.split('.')[1];
  const dir = `./resource/${folder}`;
  const new_filename = `${uuid}/${uuid}.${extension}`;
  const new_path = `${dir}/${new_filename}`;

  if (!fs.existsSync(`${dir}/${uuid}`)) {
    fs.mkdirSync(`${dir}/${uuid}`, { recursive: true });
  }

  fs.writeFileSync(new_path, base64_data, 'base64');

  return {
    folder,
    uuid,
    file_name: `${uuid}.${extension}`
  };
};