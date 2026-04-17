import AsyncStorage from '@react-native-async-storage/async-storage';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, getReactNativePersistence, initializeAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyCKbB5ZbgRmHod-foAQsy12QLmrgK1edL8',
  authDomain: 'gate-4d51d.firebaseapp.com',
  projectId: 'gate-4d51d',
  storageBucket: 'gate-4d51d.firebasestorage.app',
  messagingSenderId: '646299760125',
  appId: '1:646299760125:web:dc2d521dbd7f33e4e79594',
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);

let auth;

try {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
} catch (error) {
  auth = getAuth(app);
}

export { app, auth, db };
