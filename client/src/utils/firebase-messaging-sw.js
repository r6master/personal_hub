// Import and configure the Firebase SDK
import { initializeApp } from 'firebase/app';
import { getMessaging } from 'firebase/messaging/sw';
import { getFirebaseConfig } from './firebase-config';

const firebaseApp = initializeApp(getFirebaseConfig());
const messaging = getMessaging(firebaseApp);
console.info('Firebase messaging service worker is set up');

onBackgroundMessage(messaging, payload => {
    if (process.env.REACT_APP_START_TYPE === 'development'){
        console.log('[firebase-messaging-sw.js] Received background message ', payload);
    }

    // Customize notification here
    const notificationTitle = 'Background Message Title';
    const notificationOptions = {
        body: 'Background Message body.',
        icon: '/firebase-logo.png',
    };

    self.registration.showNotification(notificationTitle, notificationOptions);
});
