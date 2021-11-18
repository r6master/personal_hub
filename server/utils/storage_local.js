const config = require("../../config/keys");
const fs = require('fs');

const logger = require('./logger')('storage_local.js');





const { blobToBase64 } = require("./convert_module");
const unzipper = require('unzipper');
const { zip } = require('zip-a-folder');
const mv = require('mv');
const multer = require('multer');

const storage = multer.diskStorage({
    destination: (_req, _file, cb) => {
        cb(null, keys.path_resource);
    },
    filename: (_req, file, cb) => {
        cb(null, file.originalname);
    },
});

// Multer 설정. 파일 사이즈 limit 설정은 https://stackoverflow.com/questions/34697502/how-to-limit-the-file-size-when-uploading-with-multer 참고
// 기본으로 1MB 파일 사이즈 limit
// const upload = multer({
//     storage
// }).single('file');
// const AUTHENTICATE = passport.authenticate('jwt', {
//     session: false
// });


async function uploadFile (blob, uuid) {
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

    //cloud upload와 형식을 맞추기 위해 async방식을 사용
    fs.writeFile(new_path, base64_data, 'base64', (error)=> {
        if (!error) {
            logger.log(`file successfully uploaded : ${new_path}`);
            return {
                folder,
                uuid,
                file_name,
            };
        } else {
            logger.error(error);
            return (error);
        }

    })
}

module.exports = [
    uploadFile
]