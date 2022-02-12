// Import the functions you need from the SDKs you need
// const { initializeApp, applicationDefault, cert } = require('firebase/app');
const admin = require('firebase-admin');
const serviceAccount = require('../../zinnoemv-441fd23641f6.json');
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
    const ref = constructReference(nodeArray);
    let result;

    if (nodeArray.length %2 == 0) {
        //add value
        result = await ref.set(data);
    } else {
        //add collection
        result = await ref.add(data);
    }

    

    return result;
}

async function readData(nodeArray) {
    const snapshot = await db.collection('users').get();
    snapshot.forEach((doc) => {
      console.log(doc.id, '=>', doc.data());
    });

    return snapshot;
}

async function deledeData(nodeArray) {
    const res = await db.collection('cities').doc('DC').delete();
}


module.exports = {
    addData,
    readData,
    deledeData
}