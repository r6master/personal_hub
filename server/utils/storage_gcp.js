const {Storage} = require('@google-cloud/storage');
const { reject } = require('async');

const { v4: uuidv4 } = require('uuid');
const get_file_type = require('./get_file_type');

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

function uploadFile(blob, thumbnailInfo) {
    return new Promise((resolve, reject)=>{
        if (!blob) {
            resolve(null);
        }
    
        const uuid = uuidv4();
        let dir;
        let sub_dir;
        
        const file_type = blob.split(';base64')[0].split(':')[1];
        const file_extension = file_type.split('/')[1];
        const file_name = `${uuid}.${file_extension}`;

        if(thumbnailInfo) {
            dir = thumbnailInfo.dir;
            sub_dir = thumbnailInfo.uuid;
        } else {
            dir = get_file_type(file_type);
            sub_dir = uuid;
        }
 
        const target_path = `${sub_dir}/${file_name}`;
        const final_path = `${dir}/${target_path}`;
        
        const base64EncodedString = blob.replace(/^data:\w+\/\w+;base64,/, '')
        const fileBuffer = Buffer.from(base64EncodedString, 'base64')
    
        const cloud_blob = bucket.file(final_path);
        const blob_stream = cloud_blob.createWriteStream();
    
    
        blob_stream.write(fileBuffer);
        blob_stream.end(fileBuffer);
    
        blob_stream.on('finish', () => {
            const url = attachCloudUrl(final_path);
            console.log(`upload finished : ${url}`)
    
            resolve({url, uuid, dir, file_name});
        });
          
        blob_stream.on('error', error => {
            console.log(error);
    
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