const config = require("../../config/keys");
const localStorage = require('./storage_local');
const cloudStorage = require('./storage_gcp');

const { v4: uuidv4 } = require('uuid');

const logger = require('./logger')('storage.js');

// init


// file upload
async function uploadFile(blob, uuid) {
    // create uuid if not presented
    if (!uuid) {
        uuid = uuidv4();
        logger.log(`uuid is created for contents : ${uuid}`)
    }

    let error, folder, file_name;

    if (config.storage_type === 'CLOUD') {

    } else {
        const result = localStorage.uploadFile(blob, uuid);
        folder = result.folder;
        file_name = result.file_name
    }

    if (!result.error) {
        return { uuid, folder, file_name }
    } else {
        return error;
    }
}

// file download
async function downloadFile(file) {
    
}

// file delete
async function deleteFile(file) {
    
}



module.exports = {
    uploadFile,
    downloadFile,
    deleteFile
}