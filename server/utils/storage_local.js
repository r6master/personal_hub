const config = require("../../config/keys");
const fs = require('fs');
const logger = require('./logger')('storage_local.js');
const keys = require("../../config/keys");

async function uploadFile(extractedFile) {
    try {
        const dir = `${config.path_resource}/${extractedFile.folder}/${extractedFile.uuid}`;
        //회사별 폴더 분기
        const path = `${extractedFile.company_id+'/' ?? ''}${dir}/${extractedFile.fileName}`;


        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, {
                recursive: true
            });
        }
        if (typeof extractedFile.data === 'string') {
            fs.writeFileSync(path, extractedFile.data, 'base64');
        }
        else{
            fs.copyFileSync(extractedFile.data.filepath, path)
        }

        logger.info(`file successfully uploaded : ${path}`);
    } catch (e) {
        e.message = `file i/o error : ${e.message}`;
        throw new Error(e);
    }
}

async function downloadFile(url) {
    if (fs.existsSync(keys.path_resource + '/' + url)) {
        return fs.readFileSync(keys.path_resource + '/' + url);
    }
    return null;
}

async function deleteFile(url) {
    const typeFolder = url.split('/')[0];
    const uuid = url.split('/')[1];

    const dir = `${config.path_resource}/${typeFolder}/${uuid}`;

    // Check if the file you are trying to delete exists
    if (!fs.existsSync(dir)) {
        logger.info('Dir is already deleted');
    } else {
        try {
            fs.rmdirSync(dir, {
                recursive: true
            });
            logger.info(`Resource deleted: ${dir}`);

        } catch (e) {
            logger.error(`Error while deleting resource file: ${e.message}`);
            throw new Error(e);
        }
    }
}

module.exports = {
    uploadFile,
    downloadFile,
    deleteFile
}