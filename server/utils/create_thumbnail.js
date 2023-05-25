// 물리파일을 저장하고 폴더이름, 파일이름, uuid 를 리턴해준다

const fs = require("fs");
const { v4: uuidv4 } = require("uuid");
const keys = require("../../config/keys");

module.exports = (blob, id, type) => {
  const uuid = uuidv4();
  const folder = type;
  const file_type = blob.split(";base64")[0].split(":")[1];
  const file_extension = file_type.split("/")[1];
  const file_name = `${uuid}.${file_extension}`;
  const base64_data = blob.split(";base64,").pop();
  const dir = `${keys.path_resource}/${folder}`;
  const new_filename = `${id}/${file_name}`;
  const new_path = `${dir}/${new_filename}`;

  if (!fs.existsSync(`${dir}/${id}`)) {
    fs.mkdirSync(`${dir}/${id}`, {
      recursive: true,
    });
  }

  fs.writeFileSync(new_path, base64_data, "base64");

  return file_name;
};
