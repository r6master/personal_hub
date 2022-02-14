// Import the functions you need from the SDKs you need
// const { initializeApp, applicationDefault, cert } = require('firebase/app');
const admin = require('firebase-admin');
const serviceAccount = require(`../../${process.env.FIREBASE_CONFIG}`);
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
// const firebaseConfig = {
//   apiKey: process.env.FIREBASE_API_KEY,
//   authDomain: process.env.FIREBASE_AUTH_DOMAIN,
//   projectId: process.env.FIREBASE_PROJECT_ID,
//   storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
//   messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
//   appId: process.env.FIREBASE_APP_ID,
//   measurementId: process.env.FIREBASE_MEASUREMENT_ID
// };

// Initialize Firebase
// const app = initializeApp(firebaseConfig);
  
// const db = app.firestore();

admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();

function constructReference(nodeArray) {
    // nodeArray : ['collection', 'document', 'collection', 'document'...]
    let ref = null;

    for(let i=0; i<nodeArray.length; i++) {
        if (i%2 == 0) {
            //collection
            if( i==0) {
                ref = db.collection(nodeArray[i]);
            } else {
                ref = ref.collection(nodeArray[i]);
            }
        }

        if (i%2 == 1 && ref) {
            //document
            ref = ref.doc(nodeArray[i]);
        }
    }

    return ref;
}

async function addData(nodeArray, data) {
    let result;
    const ref = constructReference(nodeArray);
    
    if (nodeArray.length %2 == 0) {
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
    
    if (nodeArray.length %2 == 0) {
        //update doc
        result = await ref.update(data);
    } else {
        result = [];

        //update collection
        let collectionSnapshot = await ref.get();

        for(let i=0; i<collectionSnapshot.size; i++) {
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

    let s1 = await ref.where('time_read', '!=', false).get();
    let s2 = await ref.where('time_read', '!=', true).get();
    let s3 = await ref.where('time_read', '==', false).get();
    let s4 = await ref.where('time_read', '==', true).get();
    let s5 = await ref.where('time_read', '>', 0).get();
    let s6 = await ref.where('time_read', '==', null).get();
    let s7 = await ref.get();

    console.log(s1.size, s2.size, s3.size, s4.size, s5.size, s6.size, s7.size);

    //get snapshot
    let snapshot
    if (queryArray && queryArray.length == 3) {
        snapshot = await ref.where(queryArray[0], queryArray[1], queryArray[2]).get();
    } else {
        snapshot = await ref.get();
    }

    //extract noti
    snapshot.forEach((doc) => {
        result.push({id:doc.id, ...doc.data()});
    });

    return result;
}

async function deledeData(nodeArray) {
    let result;
    let ref = constructReference(nodeArray);

    if (nodeArray.length %2 == 0) {
        //delete doc
        result = await ref.delete();
    } else {
        result = [];

        //delete collection
        let collectionSnapshot = await ref.get();

        for(let i=0; i<collectionSnapshot.size; i++) {
            let doc = collectionSnapshot.docs[i];
            let docRef = constructReference([...nodeArray, doc.id]);
            result.push(await docRef.delete());
        }
    }

    return result;
}


module.exports = {
    addData,
    readData,
    deledeData,
    updateData
}