import { initializeApp } from 'firebase/app';
import { getAnalytics } from 'firebase/analytics';
import {
    getAuth,
    sendSignInLinkToEmail,
    signInWithCustomToken,
    isSignInWithEmailLink,
    signInWithEmailLink,
    signInAnonymously,
    onAuthStateChanged,
    fetchSignInMethodsForEmail,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signOut,
} from 'firebase/auth';
import { getDatabase } from 'firebase/database';
import { getFirestore } from 'firebase/firestore';

let firebaseConfig;
if (process.env.NODE_ENV === 'production') {
    firebaseConfig = require('../config/prod-firebase-config.json');
} else {
    firebaseConfig = require('../config/dev-firebase-config.json');
}

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

const auth = getAuth();
export const db = getDatabase(app);
export const fireStore = getFirestore(app);

signInAnonymously(auth)
    .then(() => {
        // Signed in..
        console.log('firebase sign in success');
    })
    .catch(error => {
        const errorCode = error.code;
        const errorMessage = error.message;
        console.log(errorCode, errorMessage);
    });

export const customSignOut = () => {
    signOut(auth)
        .then(() => {
            // Sign-out successful.
        })
        .catch(error => {
            // An error happened.
        });
};
