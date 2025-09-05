// firebase.js or firebase.ts
import { initializeApp } from "firebase/app";
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';
import { getFirestore } from "firebase/firestore";
import { getStorage } from 'firebase/storage';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyC5QO4bmKtPAcdC6kOPVJXfx41AT4Lvmrc",
  authDomain: "civic-report-35938.firebaseapp.com",
  projectId: "civic-report-35938",
  storageBucket: "civic-report-35938.firebasestorage.app",
  messagingSenderId: "775694316768",
  appId: "1:775694316768:web:672e202b7f1d4ad3f44c85",
  measurementId: "G-9F0W90VFEN"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage)
});
export const db = getFirestore(app);
export const storage = getStorage(app);

