// 썸네일을 생성해주는 로직

const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

module.exports = (blob, parent_folder, parent_uuid) => {
  const uuid = uuidv4();
  const file_type = blob.split(';base64')[0].split(':')[1];
  const file_extension = file_type.split('/')[1];
  const file_name = `${uuid}.${file_extension}`;
  const base64_data = blob.split(';base64,').pop();
  const new_path = `${keys.path_resource}/${parent_folder}/${parent_uuid}/${file_name}`;

  fs.writeFileSync(new_path, base64_data, 'base64');

  return {
    file_name,
  };
};
