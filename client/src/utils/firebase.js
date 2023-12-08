import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getDatabase, ref, set, child, get, onValue } from "firebase/database";
import { getFirestore, collection, addDoc } from "firebase/firestore";

let firebaseConfig;
if (process.env.NODE_ENV === 'production') {
    firebaseConfig = require('../config/prod-firebase-config.json');
} else {
    firebaseConfig = require('../config/dev-firebase-config.json');
}

// const firebaseConfig = {
//     apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
//     authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
//     databaseURL: process.env.REACT_APP_FIREBASE_DB_URL,
//     projectId: process.env.REACT_APP_PROJECT_ID,
//     storageBucket: process.env.REACT_APP_STORAGE_BUCKET,
//     messagingSenderId: process.env.REACT_APP_MESSAGE_SENDER_ID,
//     appId: process.env.REACT_APP_APP_ID,
//     measurementId: process.env.REACT_APP_MEASUREMENT_ID
// };
// const firebaseConfig = {
//     apiKey: "AIzaSyAToKwXqsnYFezjYBdwNbDVukUGj8SxEYk",
//     authDomain: "dev-zinnospace.firebaseapp.com",
//     databaseURL: "https://dev-zinnospace-default-rtdb.asia-southeast1.firebasedatabase.app",
//     projectId: "dev-zinnospace",
//     storageBucket: "dev-zinnospace.appspot.com",
//     messagingSenderId: "63921968422",
//     appId: "1:63921968422:web:c4c73acb98e50a5a969de7",
//     measurementId: "G-XHRHFC28CX"
//   };

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

export const auth = getAuth(app);
export const db = getDatabase(app);
export const fireStore = getFirestore(app);
