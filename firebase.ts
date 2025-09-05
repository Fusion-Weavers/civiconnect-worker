// firebase.js or firebase.ts
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";
// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyD96hotpJWFh3jkIqpXVbehgKeWec8a0Uk",
  authDomain: "civic-report-app-25f5c.firebaseapp.com",
  projectId: "civic-report-app-25f5c",
  storageBucket: "civic-report-app-25f5c.firebasestorage.app",
  messagingSenderId: "509469658963",
  appId: "1:509469658963:web:00aa93fcb38ca4e86e1ba6",
  measurementId: "G-NHE8FPNMLC"
};

// Initialize Firebase

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const db = getFirestore(app);
// You can export these if other parts of your app need to access the Firebase app instance or analytics service
export { app, analytics, db };
