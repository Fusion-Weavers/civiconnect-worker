// firebase.js or firebase.ts
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";
// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBcLdpT0N3w3OBdp11wYZlA0t6MBKdt0Y4",
  authDomain: "civic-report-e8c9b.firebaseapp.com",
  projectId: "civic-report-e8c9b",
  storageBucket: "civic-report-e8c9b.firebasestorage.app",
  messagingSenderId: "1075720720311",
  appId: "1:1075720720311:web:c6c233ab76a5b38457e232",
  measurementId: "G-DZJQWRWZ3E"
};

// Initialize Firebase

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const db = getFirestore(app);
// You can export these if other parts of your app need to access the Firebase app instance or analytics service
export { app, analytics, db };
