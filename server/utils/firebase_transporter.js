// Import the functions you need from the SDKs you need

const admin = require("firebase-admin");
const config = require("../../config/keys");
const serviceAccount = require(`../../config/${config.FIREBASE_ADMIN}`);
const logger = require("./logger")("/utils/firebase_transporter.js");

const firebaseKeys = {
    type: serviceAccount.type,
    projectId: serviceAccount.project_id,
    privateKeyId: serviceAccount.private_key_id,
    privateKey: serviceAccount.private_key,
    clientEmail: serviceAccount.client_email,
    clientId: serviceAccount.client_id,
    authUri: serviceAccount.auth_uri,
    tokenUri: serviceAccount.token_uri,
    authProviderX509CertUrl: serviceAccount.auth_provider_x509_cert_url,
    clientC509CertUrl: serviceAccount.client_x509_cert_url,
};

const fbApp = admin.initializeApp({
    credential: admin.credential.cert(firebaseKeys),
});

const db = admin.firestore();

function sendPush(message) {
    return new Promise(function (resolve, reject) {
        admin
            .messaging()
            .sendMulticast(message)
            .then((response) => {
                if (response.failureCount > 0) {
                    const failedTokens = [];
                    response.responses.forEach((resp, idx) => {
                        if (!resp.success) {
                            failedTokens.push(message.tokens[idx]);
                        }
                    });
                    console.log(
                        "List of tokens that caused failures: " + failedTokens
                    );
                }
                logger.info(`push sent successfuly`);
                resolve(response);
            })
            .catch((e) => {
                logger.error(e.message);
                reject(e);
            });
    });
}

function constructReference(nodeArray) {
    // nodeArray : ['collection', 'document', 'collection', 'document'...]
    let ref = null;

    for (let i = 0; i < nodeArray.length; i++) {
        if (i % 2 == 0) {
            //collection
            if (i == 0) {
                ref = db.collection(nodeArray[i]);
            } else {
                ref = ref.collection(nodeArray[i]);
            }
        }

        if (i % 2 == 1 && ref) {
            //document
            ref = ref.doc(nodeArray[i]);
        }
    }

    return ref;
}

async function addData(nodeArray, data) {
    let result;
    const ref = constructReference(nodeArray);

    if (nodeArray.length % 2 == 0) {
        //add value
        result = await ref.set(data);
    } else {
        //add collection
        result = await ref.add(data);
    }

    return result;
}

async function updateData(nodeArray, data) {
    let result;
    const ref = constructReference(nodeArray);

    if (nodeArray.length % 2 == 0) {
        //update doc
        result = await ref.update(data);
    } else {
        result = [];

        //update collection
        let collectionSnapshot = await ref.get();

        for (let i = 0; i < collectionSnapshot.size; i++) {
            let doc = collectionSnapshot.docs[i];
            if (!doc.data().time_read) {
                let docRef = constructReference([...nodeArray, doc.id]);
                result.push(await docRef.update(data));
            }
        }
    }

    return result;
}

async function readData(nodeArray, queryArray) {
    let result = [];
    let ref = constructReference(nodeArray);

    let s1 = await ref.where("time_read", "!=", false).get();
    let s2 = await ref.where("time_read", "!=", true).get();
    let s3 = await ref.where("time_read", "==", false).get();
    let s4 = await ref.where("time_read", "==", true).get();
    let s5 = await ref.where("time_read", ">", 0).get();
    let s6 = await ref.where("time_read", "==", null).get();
    let s7 = await ref.get();

    logger.debug(s1.size, s2.size, s3.size, s4.size, s5.size, s6.size, s7.size);

    //get snapshot
    let snapshot;
    if (queryArray && queryArray.length == 3) {
        snapshot = await ref
            .where(queryArray[0], queryArray[1], queryArray[2])
            .get();
    } else {
        snapshot = await ref.get();
    }

    //extract noti
    snapshot.forEach((doc) => {
        result.push({ id: doc.id, ...doc.data() });
    });

    return result;
}

async function deledeData(nodeArray) {
    let result;
    let ref = constructReference(nodeArray);

    if (nodeArray.length % 2 == 0) {
        //delete doc
        result = await ref.delete();
    } else {
        result = [];

        //delete collection
        let collectionSnapshot = await ref.get();

        for (let i = 0; i < collectionSnapshot.size; i++) {
            let doc = collectionSnapshot.docs[i];
            let docRef = constructReference([...nodeArray, doc.id]);
            result.push(await docRef.delete());
        }
    }

    return result;
}

const generateFirebaseToken = async (uid) => {
    let token = null;

    try {
        await admin.auth().createCustomToken(uid)
        .then((customToken) => {
            token = customToken;
        })
        .catch((error) => {
            logger.error("Error creating custom token:", error);
        });
    } catch (error) {
        logger.error(error.message);
    }
    
    return token;
};

module.exports = {
    sendPush,
    addData,
    readData,
    deledeData,
    updateData,
    generateFirebaseToken
};
