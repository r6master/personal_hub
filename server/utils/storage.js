const config = require("../../config/keys");
const localStorage = require("./storage_local");
const cloudStorage = require("./storage_gcp");
const get_file_type = require("./get_file_type");
const multer = require("multer");

const { v4: uuidv4 } = require("uuid");

const logger = require("./logger")("storage.js");

//init
let multerStorage;
if (config.storage_type === "CLOUD") {
} else {
    multerStorage = config.path_resource + "/";
}
multerStorage = config.path_resource + "/";

const upload = multer({
    dest: multerStorage,
});

function extractPathData(
    resourceType,
    blob,
    uuid,
    originalName,
    isThumbnail,
    isBlob,
    company_id
) {
    let typeFolder;
    let fileType;
    let fileExtension;
    let fileName;
    let base64Data;

    try {
        // create uuid if not presented
        if (!uuid) {
            uuid = uuidv4();
            logger.info(`uuid is created for contents : ${uuid}`);
        }

        if (isBlob) {
            //썸네일 저장
            typeFolder = resourceType;
            if (resourceType === "audio") {
                //webm 파일일때
                fileExtension = blob.mimetype.split("/")[1].split(";")[0];
            } else {
                fileExtension = blob.mimetype.split("/")[1];
            }
            if (!isThumbnail) {
                fileName = `${uuid}.${fileExtension}`;
            } else {
                fileName = `${uuid}_thumbnail.${fileExtension}`;
            }
            return {
                folder: company_id ? company_id + '/' + typeFolder : typeFolder,
                uuid,
                fileName,
                data: blob,
            };
        }

        fileType = blob.split(";base64")[0].split(":")[1];
        if (originalName) {
            fileExtension = originalName.split(".").pop();
        } else {
            fileExtension = fileType.split("/")[1];
        }

        fileName = `${uuid}.${fileExtension}`;

        base64Data = blob.split(";base64,").pop();

        if (!isThumbnail) {
            typeFolder = get_file_type(fileType);
        } else {
            typeFolder = resourceType;
        }

        return {
            folder: company_id ? company_id + '/' + typeFolder : typeFolder,
            uuid,
            fileName,
            data: base64Data
        };
    } catch (e) {
        logger.error(`extracting from blob : ${e.message}`);
        throw new Error(e);
    }
}

// file upload
async function uploadFile(extractedFile) {
    try {
        if (config.storage_type === "CLOUD") {
            await cloudStorage.uploadFile(extractedFile);
        } else {
            await localStorage.uploadFile(extractedFile);
        }
    } catch (error) {
        Error(error);
    }
}

// 3da upload (multiple files)
async function publish3da(req, res, next) {
    try {
        upload.single("file");
    } catch (error) {
        throw new Error(error);
    }
}

// file download
async function downloadFile(url) {
    let file;
    try {
        if (config.storage_type === "CLOUD") {
            file = await cloudStorage.downloadFile(url);
        } else {
            file = await localStorage.downloadFile(url);
        }

        return file;
    } catch (error) {
        throw new Error(error);
    }
}

// file delete
async function deleteFile(url) {
    try {
        if (config.storage_type === "CLOUD") {
            await cloudStorage.deleteFile(url);
        } else {
            await localStorage.deleteFile(url);
        }
    } catch (error) {
        throw new Error(error);
    }
}

// convert resource url to real storage address
async function convertResourceAddress(url, isgsUtil) {
    if (!url) {
        return null;
    }
    try {
        if (config.storage_type === "CLOUD") {
            if (isgsUtil) {
                url = await cloudStorage.gsutilUrl(url);
            } else {
                // attach google object storage address
                url = await cloudStorage.generateV4ReadSignedUrl(url);
            }
        } else {
            //attach / for local storage address
            url = "/" + url;
        }
    } catch (e) {
        logger.error(e.message);
    }

    return url;
}

module.exports = {
    extractPathData,
    uploadFile,
    downloadFile,
    deleteFile,
    convertResourceAddress,
};
