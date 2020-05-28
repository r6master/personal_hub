const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

module.exports = (name, url, type) => {
  const file_name = uuidv4();
  const file_type = type === 'application/pdf' ? type.split('/')[1] : type.split('/')[0];
  const base64_data = url.split(';base64,').pop();
  const extension = name.split('.')[1];
  const dir = `client/public/resource/${file_type}`;
  const new_filename = `${file_name}/${file_name}.${extension}`;
  const new_path = `${dir}/${new_filename}`;

  if (!fs.existsSync(`${dir}/${file_name}`)) {
    fs.mkdirSync(`${dir}/${file_name}`, { recursive: true });
  }

  fs.writeFileSync(new_path, base64_data, 'base64');

  return `${file_type}/${new_filename}`;
};