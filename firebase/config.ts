// FIX: Changed Firebase imports to v9 compat syntax.
import firebase from 'firebase/compat/app';
// FIX: Added imports for auth and firestore services for v9 compat.
import 'firebase/compat/auth';
import 'firebase/compat/firestore';

// IMPORTANT: Replace with your actual Firebase configuration
const firebaseConfig = {
  apiKey: import.meta.env.VITE_API_KEY,
  authDomain: import.meta.env.VITE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_APP_ID,
  measurementId: import.meta.env.VITE_MEASUREMENT_ID,
};

// FIX: Updated Firebase initialization to v8 syntax, with a check to prevent re-initialization.
// Initialize Firebase
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

// FIX: Updated service initialization to v8 syntax.
// Initialize Firebase services
const auth = firebase.auth();
const db = firebase.firestore();
const googleProvider = new firebase.auth.GoogleAuthProvider();

export { auth, db, googleProvider };