import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getDatabase } from 'firebase/database';
import { getFirestore } from 'firebase/firestore';

// Firebase configuration for Shabana Styles project
const firebaseConfig = {
  apiKey: "AIzaSyAzvqCFTh74wI-iRoP_EyH7HFOcA4rRq3A",
  authDomain: "shabana-styles.firebaseapp.com",
  projectId: "shabana-styles",
  storageBucket: "shabana-styles.firebasestorage.app",
  messagingSenderId: "433016776977",
  appId: "1:433016776977:web:0d3680a836dcfacb7044b0",
  // Use Realtime Database URL (including default-rtdb suffix)
  databaseURL: "https://shabana-styles-default-rtdb.firebaseio.com",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Realtime Database
export const database = getDatabase(app);

// Initialize Authentication
export const auth = getAuth(app);

// Initialize Firestore (for users collection and future usage)
export const firestore = getFirestore(app);

export default app;
