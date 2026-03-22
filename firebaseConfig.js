import { initializeApp } from 'firebase/app';
import { getAuth, initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Your Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyC1ThsFectDjYI4f5eCz0nMKACGAUwdknc",
  authDomain: "cardiac-strainlabs.firebaseapp.com",
  projectId: "cardiac-strainlabs",
  storageBucket: "cardiac-strainlabs.firebasestorage.app",
  messagingSenderId: "23271119955",
  appId: "1:23271119955:web:3e6887063acf6bb8bf7aa6",
  measurementId: "G-GB3YE64BSE"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Auth with AsyncStorage persistence
const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage)
});

// Initialize Firestore
const db = getFirestore(app);

export { auth, db };
export default app;