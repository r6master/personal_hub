// FIREBASEE 접속

// const keys = require('../../config/keys');
// const firebase = require('firebase/app');
// require('firebase/firestore');
// require('firebase/auth');

// const firebaseConfig = {
//   apiKey: process.env.FIREBASE_API_KEY,
//   authDomain: process.env.FIREBASE_AUTH_DOMAIN,
//   databaseURL: process.env.FIREBASE_DATABASE_URL,
//   projectId: process.env.FIREBASE_PROJECT_ID,
//   storageBucket: keys.firebase_storage_bucket,
//   messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
//   appId: process.env.FIREBASE_APP_ID,
//   measurementId: process.env.FIREBASE_MEASUREMENT_ID,
// };

// firebase.initializeApp(firebaseConfig);

// module.exports = firebaseStore = firebase.firestore();
// module.exports = firebaseAuth = firebase.auth();

function firebaseStore() {

}

function firebaseAuth() {
  
}

module.exports = {
  firebaseStore,
  firebaseAuth
}