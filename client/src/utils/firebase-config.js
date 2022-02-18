/**
 * To find your Firebase config object:
 * 
 * 1. Go to your [Project settings in the Firebase console](https://console.firebase.google.com/project/_/settings/general/)
 * 2. In the "Your apps" card, select the nickname of the app for which you need a config object.
 * 3. Select Config from the Firebase SDK snippet pane.
 * 4. Copy the config object snippet, then add it here.
 */
const config = {
  apiKey: "AIzaSyCJ4Y6ded2QAS9Xl0gqFqU8hyIlxDNPm8E",
  authDomain: "zinnoemv.firebaseapp.com",
  projectId: "zinnoemv",
  storageBucket: "zinnoemv.appspot.com",
  messagingSenderId: "915127886373",
  appId: "1:915127886373:web:e6068a73ea3a69f904d5cc",
  measurementId: "G-ZZ6TSK1VNR"
};

export function getFirebaseConfig() {
  if (!config || !config.apiKey) {
    throw new Error('No Firebase configuration object provided.' + '\n' +
    'Add your web app\'s configuration object to firebase-config.js');
  } else {
    return config;
  }
}