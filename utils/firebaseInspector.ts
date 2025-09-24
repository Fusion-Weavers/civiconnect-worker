// Firebase Data Inspector - Temporary debugging tool
import { collection, getDocs, limit, query, where } from 'firebase/firestore';
import { db } from '../lib/firebase';

export const inspectFirebaseData = async () => {
    console.log('🔍 Starting Firebase data inspection...');

    try {
        // Get all reports
        const reportsRef = collection(db, 'reports');
        const q = query(reportsRef, limit(10));
        const snapshot = await getDocs(q);

        console.log(`📊 Found ${snapshot.size} reports in Firebase`);

        if (snapshot.size === 0) {
            console.log('❌ No reports found in Firebase. Make sure tasks exist.');
            return;
        }

        snapshot.docs.forEach((doc, index) => {
            const data = doc.data();
            console.log(`\n📄 Report ${index + 1}:`);
            console.log(`   ID: ${doc.id}`);
            console.log(`   Title: ${data.title || 'No title'}`);
            console.log(`   Status: ${data.status || 'No status'}`);
            console.log(`   AssignedTo:`, data.assignedTo);
            console.log(`   AssignedWorkerId:`, data.assignedWorkerId);
            console.log(`   Created:`, data.createdAt);
        });

        // Check for worker WB_KOL_PW_001 specifically
        console.log('\n🎯 Checking assignments for WB_KOL_PW_001...');

        const workerTasks = snapshot.docs.filter(doc => {
            const data = doc.data();
            return data.assignedTo?.workerId === 'WB_KOL_PW_001' ||
                data.assignedWorkerId === 'WB_KOL_PW_001';
        });

        console.log(`✅ Found ${workerTasks.length} tasks assigned to WB_KOL_PW_001`);

        workerTasks.forEach((doc, index) => {
            const data = doc.data();
            console.log(`   Task ${index + 1}: ${data.title} (${data.status})`);
        });

    } catch (error) {
        console.error('❌ Error inspecting Firebase:', error);
    }
};

// Quick test function to call from console
export const testWorkerTasks = async (workerId: string) => {
    console.log(`🧪 Testing tasks for worker: ${workerId}`);

    const reportsRef = collection(db, 'reports');

    // Test assignedTo.workerId query
    try {
        const q1 = query(reportsRef, where('assignedTo.workerId', '==', workerId));
        const snapshot1 = await getDocs(q1);
        console.log(`📋 assignedTo.workerId query: ${snapshot1.size} results`);
    } catch (error) {
        console.log(`❌ assignedTo.workerId query failed:`, error);
    }

    // Test assignedWorkerId query
    try {
        const q2 = query(reportsRef, where('assignedWorkerId', '==', workerId));
        const snapshot2 = await getDocs(q2);
        console.log(`📋 assignedWorkerId query: ${snapshot2.size} results`);
    } catch (error) {
        console.log(`❌ assignedWorkerId query failed:`, error);
    }
};