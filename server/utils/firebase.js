// FIREBASEE 접속

const keys = require('../../config/keys');
const firebase = require('firebase/app');
require('firebase/firestore');
require('firebase/auth');

const firebaseConfig = {
  apiKey: keys.firebase_api_key,
  authDomain: keys.firebase_auth_domain,
  databaseURL: keys.firebase_database_url,
  projectId: keys.firebase_project_id,
  storageBucket: keys.firebase_storage_bucket,
  messagingSenderId: keys.firebase_messaging_sender_id,
  appId: keys.firebase_app_id,
  measurementId: keys.firebase_measurement_id,
};

firebase.initializeApp(firebaseConfig);

module.exports = firebaseStore = firebase.firestore();
module.exports = firebaseAuth = firebase.auth();
