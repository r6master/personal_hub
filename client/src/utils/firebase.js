// Import and configure the Firebase SDK
import { initializeApp } from 'firebase/app';
import { getMessaging, onMessage, getToken } from 'firebase/messaging';
import { getFirebaseConfig } from './firebase-config';

// Initialize the Firebase app in the service worker by passing in
// your app's Firebase config object.
// https://firebase.google.com/docs/web/setup#config-object
const firebaseApp = initializeApp(getFirebaseConfig());

if (process.env.REACT_APP_START_TYPE === 'development'){
    console.log('firebase initialzed');
}

// Retrieve an instance of Firebase Messaging so that it can handle background
// messages.
const messaging = getMessaging();

export const getDeviceToken = async () => {
    // Add the public key generated from the console here.
    const token = await getToken({
        vapidKey:
            'BE8I_aKnwWcU7gRJwUL56NcONPMDgOY2_z7ZgiCLQR4jEjaspcf6vvSZAesXZ1adaiVHbh8yJnyf6kj1VNmIfsc',
    });
};

onMessage(messaging, payload => {
    if (process.env.REACT_APP_START_TYPE === 'development'){
        console.log('Message received. ', payload);
    }
});
