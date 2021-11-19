const {Storage} = require('@google-cloud/storage');
const logger = require('./logger')('storage_gcp.js');

// Instantiate a storage client
const storage = new Storage();
let bucket_name;

if (process.env.NODE_ENV === 'production') {
    bucket_name = process.env.GCLOUD_STORAGE_BUCKET;
} else {
    bucket_name = process.env.GCLOUD_STORAGE_DEV_BUCKET;
}

// A bucket is a container for objects (files).
const bucket = storage.bucket(bucket_name);

function attachCloudUrl(url) {
    let attached_url;

    // attach storage address
    if (url && url.length > 0){
        attached_url = `https://storage.googleapis.com/${bucket_name}/${url}`;
    } else {
        attached_url = url;
    }

    return attached_url;
}

function detachCloudUrl(url) {
    let detachedUrl;
    let removedUrl = `https://storage.googleapis.com/${bucket_name}/`

    // attach storage address
    if (url && url.length > 0){
        detachedUrl = url.substring(removedUrl.length, url.length);
    } else {
        detachedUrl = url;
    }

    return detachedUrl;
}

async function generateV4ReadSignedUrl(file_name) {
    // These options will allow temporary read access to the file
    const options = {
      version: 'v4',
      action: 'read',
      expires: Date.now() + 15 * 60 * 1000, // 15 minutes
    };
  
    // Get a v4 signed URL for reading the file
    const [url] = await bucket.file(file_name).getSignedUrl(options);

    return url;
  }

function downloadFile(file_name) {
    return new Promise(async (resolve, reject)=>{
        try {
            // Downloads the file
            const file = await bucket.file(file_name)
            resolve(file);
        } catch (error) {
            reject("Could not download the file. " + error);
        }
    })
}

function uploadFile(extractedFile) {
    return new Promise((resolve, reject)=>{
        if (!extractedFile.data) {
            resolve(null);
        }

        const dir = `${extractedFile.folder}/${extractedFile.uuid}`;
        const path = `${dir}/${extractedFile.fileName}`;

        const fileBuffer = Buffer.from(extractedFile.data, 'base64');
        const cloud_blob = bucket.file(path);
        const blob_stream = cloud_blob.createWriteStream();
    
    
        blob_stream.write(fileBuffer);
        blob_stream.end(fileBuffer);
    
        blob_stream.on('finish', () => {
            const url = attachCloudUrl(path);
            logger.info(`file successfully uploaded : ${path}`);
    
            resolve();
        });
          
        blob_stream.on('error', error => {
            logger.error(error);
    
            reject(error);
        });
    })
}

async function deleteFile(url) {
    let file_name
    if (url.startsWith('http')) {
        file_name = detachCloudUrl(url);
    } else {
        file_name = url;
    }
    await bucket.file(file_name).delete();
}


module.exports = {
    attachCloudUrl,
    uploadFile,
    deleteFile,
    downloadFile,
    generateV4ReadSignedUrl
}