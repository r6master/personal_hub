// 물리파일을 저장하고 폴더이름, 파일이름, uuid 를 리턴해준다

const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const get_file_type = require('./get_file_type');
const keys = require('../../config/keys');

module.exports = (blob, is_report_result) => {
  const uuid = uuidv4();

  // 이미지가 리포트에 사용되는 이미지면 report폴더에 저장한다
  if (is_report_result) {
    if (!fs.existsSync(`${keys.path_report_image}/${uuid}`)) {
      fs.mkdirSync(`${keys.path_report_image}/${uuid}`, { recursive: true });
    }

    fs.writeFileSync(`${keys.path_report_image}/${uuid}/${uuid}.jpg`, blob, 'base64');

    return {
      uuid,
      file_name: `${uuid}.jpg`,
      folder: 'image',
    };
  } else {
    const file_type = blob.split(';base64')[0].split(':')[1];
    const file_extension = file_type.split('/')[1];
    const file_name = `${uuid}.${file_extension}`;
    const folder = get_file_type(file_type);
    const base64_data = blob.split(';base64,').pop();
    const dir = `${keys.path_resource}/${folder}`;
    const new_filename = `${uuid}/${file_name}`;
    const new_path = `${dir}/${new_filename}`;

    if (!fs.existsSync(`${dir}/${uuid}`)) {
      fs.mkdirSync(`${dir}/${uuid}`, { recursive: true });
    }

    fs.writeFileSync(new_path, base64_data, 'base64');

    return {
      folder,
      uuid,
      file_name,
    };
  }
};
