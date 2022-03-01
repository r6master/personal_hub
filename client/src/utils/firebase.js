// firebase config

import * as firebase from 'firebase/app';
import 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyCvNVlmzt_MkBzqvEHCcWlUpsOLSAvbfpI',
  authDomain: 'intellian-20f4f.firebaseapp.com',
  databaseURL: 'https://intellian-20f4f.firebaseio.com',
  projectId: 'intellian-20f4f',
  storageBucket: 'intellian-20f4f.appspot.com',
  messagingSenderId: '356716141024',
  appId: '1:356716141024:web:e30e97d672612c429df385',
  measurementId: 'G-YB7P3BRH77',
};

firebase.initializeApp(firebaseConfig);

export const firebaseStore = firebase.firestore();
