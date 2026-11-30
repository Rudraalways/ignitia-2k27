import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  projectId: 'inspired-zenith-96gf7',
  appId: '1:329194664511:web:0c25954d4c74753724fe8a',
  apiKey: 'AIzaSyA6w6WOPHucd9bI-YOJ-9bbAH5TDS8HZMc',
  authDomain: 'inspired-zenith-96gf7.firebaseapp.com',
  firestoreDatabaseId: 'ai-studio-b6ffb6fc-7ba0-4d95-89aa-e0b7fe0031ac',
  storageBucket: 'inspired-zenith-96gf7.firebasestorage.app',
  messagingSenderId: '329194664511',
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export function signInWithGoogle() {
  return signInWithPopup(auth, googleProvider);
}

export function logOut() {
  return signOut(auth);
}
