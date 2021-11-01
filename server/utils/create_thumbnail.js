// 썸네일을 생성해주는 로직

const fs = require('fs');
const {
    v4: uuidv4
} = require('uuid');
const keys = require('../../config/keys');

module.exports = async (blob, parent_folder, parent_uuid) => {
    let uuid = parent_uuid;
    if (parent_uuid === null) {
        uuid = uuidv4();
    }

    const file_type = blob.split(';base64')[0].split(':')[1];
    const file_extension = file_type.split('/')[1];
    const file_name = `${uuid}.${file_extension}`;
    const base64_data = blob.split(';base64,').pop();
    const new_path = `${keys.path_resource}/${parent_folder}/${parent_uuid}`;


    if (!fs.existsSync(`${new_path}`)) {
        fs.mkdirSync(`${new_path}`, {
            recursive: true
        });
    }

    fs.writeFileSync(`${new_path}/${file_name}`, base64_data, 'base64',{encoding:'utf8',flag:'w'});

    return {
      parent_folder: parent_folder,
      uuid: uuid,
      file_name: file_name
    };
};