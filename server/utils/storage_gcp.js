const { Storage } = require('@google-cloud/storage');
const config = require("../../config/keys");
const path = require('path');
const cloudKey = require(`../../config/${config.CLOUD_STORAGE_ADMIN}`);

const logger = require('./logger')('storage_gcp.js');

// Instantiate a storage client
const storage = new Storage({credentials: cloudKey});

const bucket_name = config.GCLOUD_STORAGE_BUCKET;
const speech = require('@google-cloud/speech');

// A bucket is a container for objects (files).
const bucket = storage.bucket(bucket_name);
const fs = require('fs');

function attachCloudUrl(url) {
    let attached_url;

    // attach storage address
    if (url && url.length > 0) {
        attached_url = `https://storage.googleapis.com/${bucket_name}/${url}`;
    } else {
        attached_url = url;
    }

    return attached_url;
}

async function generateV4ReadSignedUrl(file_name) {
    // These options will allow temporary read access to the file
    const options = {
        version: 'v4',
        action: 'read',
        expires: Date.now() + 180 * 60 * 1000, // 180 minutes
        virtualHostedStyle: true
    };

    // Get a v4 signed URL for reading the file
    const [url] = await bucket.file(file_name).getSignedUrl(options);

    return url;
}

async function gsutilUrl(file_name) {
    let url = 'gs://' + bucket_name + '/' + file_name
    return url;
}

async function transcriptChapter(
    audio,
    encoding,
    sampleRateHertz,
    languageCode,
    alternativeLanguageCodes
) {
    // [START speech_transcribe_async_word_time_offsets_gcs]
    // Imports the Google Cloud client library
    const speech = require('@google-cloud/speech');

    // Creates a client
    const client = new speech.SpeechClient({credentials: cloudKey});

    const config = {
        enableWordTimeOffsets: true,
        encoding: encoding,
        sampleRateHertz: sampleRateHertz,
        languageCode: languageCode,
        alternativeLanguageCodes: alternativeLanguageCodes
    };

    const request = {
        config: config,
        audio: audio,
    };

    // Detects speech in the audio file. This creates a recognition job that you
    // can wait for now, or get its result later.
    const [operation] = await client.longRunningRecognize(request);

    // Get a Promise representation of the final result of the job
    const [response] = await operation.promise();
    return response
    // [END speech_transcribe_async_word_time_offsets_gcs]
}

async function transcriptAudio(
    audio,
    encoding,
    sampleRateHertz,
    languageCode
) {
    const client = new speech.SpeechClient({credentials: cloudKey});

    const config = {
        encoding,
        sampleRateHertz,
        languageCode,
    };

    const audioContent = {
        content: fs.readFileSync(audio).toString('base64'),
      };

    const request = {
        audio: audioContent,
        config: config,
    };

     // Detects speech in the audio file
    const [response] = await client.recognize(request);
    const transcription = response.results
        .map(result => result.alternatives[0].transcript)
        .join('\n');
    logger.info(`Transcription: ${transcription}`);

    return transcription;
}

function downloadFile(url) {
    return new Promise(async (resolve, reject) => {
        try {
            // Downloads the file
            const file = await bucket.file(url).download();
            resolve(file[0]);
        } catch (error) {
            reject("Could not download the file. " + error);
        }
    })
}

function uploadFile(extractedFile) {
    return new Promise(async (resolve, reject) => {
        try {
            if (!extractedFile.data) {
                resolve(null);
            }

            const dir = `${extractedFile.folder}/${extractedFile.uuid}`;
            //회사별 폴더 분기
            const path = `${extractedFile.company_id+'/' ?? ''}${dir}/${extractedFile.fileName}`;

            let fileBuffer = extractedFile.data
            if (typeof fileBuffer === 'string') {
                fileBuffer = Buffer.from(extractedFile.data, 'base64');
                const cloud_blob = bucket.file(path);
                const blob_stream = cloud_blob.createWriteStream();

                blob_stream.write(fileBuffer);
                blob_stream.end();

                blob_stream.on('finish', () => {
                    const url = attachCloudUrl(path);
                    logger.info(`file successfully uploaded : ${path}`);

                    resolve();
                });

                blob_stream.on('error', error => {
                    logger.error(error);

                    reject(error);
                });
            } else {
                const options = {
                    destination: path,
                };
                await bucket.upload(fileBuffer.filepath, options);
                resolve();
            }
        } catch (e) {
            reject(e);
        }
    })
}

async function deleteFile(url) {
    try {
        const typeFolder = url.split('/')[0];
        const uuid = url.split('/')[1];

        const prefix = {
            prefix: `${typeFolder}/${uuid}`
        };

        // 1. get file lists
        const [files] = await bucket.getFiles(prefix);

        // 2. delete files, primise/map wait untill all files are deleted
        await Promise.all(
            files.map(async (file) => {
                await bucket.file(file.name).delete();
                logger.info(`resource deleted : ${file.name}`);
            })
        )
    } catch (e) {
        logger.error(e.message);
        throw new Error(e);
    }
}


module.exports = {
    attachCloudUrl,
    uploadFile,
    deleteFile,
    downloadFile,
    generateV4ReadSignedUrl,
    gsutilUrl,
    transcriptChapter,
    transcriptAudio
}
