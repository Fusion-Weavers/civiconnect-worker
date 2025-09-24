// Quick Firebase Connection Test
// Add this to your app temporarily to test Firebase connection

import { doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';

export const testFirebaseConnection = async () => {
    try {
        console.log('Testing Firebase connection...');

        // Test document read
        const testDoc = await getDoc(doc(db, 'workers', 'WB_KOL_PW_001'));
        if (testDoc.exists()) {
            console.log('✅ Firebase connection successful!');
            console.log('Worker data:', testDoc.data());
            return true;
        } else {
            console.log('❌ Document not found, but connection is working');
            return false;
        }
    } catch (error) {
        console.error('❌ Firebase connection failed:', error);
        return false;
    }
};

// Call this function somewhere in your app to test
// testFirebaseConnection();