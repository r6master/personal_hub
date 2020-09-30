const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const get_file_type = require('./get_file_type');

module.exports = (blob, is_report_result) => {
  const uuid = uuidv4();

  if (is_report_result) {
    if (!fs.existsSync(`./resource/image/${uuid}`)) {
      fs.mkdirSync(`./resource/image/${uuid}`, { recursive: true });
    }

    fs.writeFileSync(`./resource/image/${uuid}/${uuid}.jpg`, blob, 'base64');

    return {
      uuid,
      file_name: `${uuid}.jpg`,
      folder: 'image',
    };
  }

  const file_type = blob.split(';base64')[0].split(':')[1];
  const file_extension = file_type.split('/')[1];
  const folder = get_file_type(file_type);
  const base64_data = blob.split(';base64,').pop();
  const dir = `./resource/${folder}`;
  const new_filename = `${uuid}/${uuid}.${file_extension}`;
  const new_path = `${dir}/${new_filename}`;

  if (!fs.existsSync(`${dir}/${uuid}`)) {
    fs.mkdirSync(`${dir}/${uuid}`, { recursive: true });
  }

  fs.writeFileSync(new_path, base64_data, 'base64');

  return {
    folder,
    uuid,
    file_name: `${uuid}.${file_extension}`,
  };
};
