import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../firebase';

export class FirebaseDebugService {
    // Debug function to check what data exists in Firestore
    static async debugFirestoreData(workerId: string) {
        console.log('=== FIREBASE DEBUG ===');
        console.log('Worker ID:', workerId);

        try {
            // Check reports collection structure
            console.log('\n--- Checking reports collection ---');
            const reportsCollection = collection(db, 'reports');
            const allReports = await getDocs(reportsCollection);

            console.log(`Total reports in collection: ${allReports.size}`);

            if (allReports.size > 0) {
                const firstDoc = allReports.docs[0];
                console.log('Sample document structure:', firstDoc.data());
                console.log('Sample document ID:', firstDoc.id);
            }

            // Try different query variations
            console.log('\n--- Testing different assignedTo queries ---');

            // Query 1: Direct string match
            const query1 = query(reportsCollection, where('assignedTo', '==', workerId));
            const result1 = await getDocs(query1);
            console.log(`Query 1 (assignedTo == ${workerId}): ${result1.size} results`);

            // Query 2: Check if any document has this workerId in assignedTo field
            const allDocs = await getDocs(reportsCollection);
            const matchingDocs = allDocs.docs.filter(doc => {
                const data = doc.data();
                console.log(`Document ${doc.id} assignedTo:`, data.assignedTo);
                return data.assignedTo === workerId;
            });
            console.log(`Manual filter matching ${workerId}: ${matchingDocs.length} results`);

            // Check workerPerformance collection
            console.log('\n--- Checking workerPerformance collection ---');
            const performanceCollection = collection(db, 'workerPerformance');
            const allPerformance = await getDocs(performanceCollection);
            console.log(`Total performance documents: ${allPerformance.size}`);

            allPerformance.docs.forEach(doc => {
                console.log(`Performance doc ${doc.id}:`, doc.data());
            });

            // Check workers collection
            console.log('\n--- Checking workers collection ---');
            const workersCollection = collection(db, 'workers');
            const workerQuery = query(workersCollection, where('employeeId', '==', workerId));
            const workerResult = await getDocs(workerQuery);
            console.log(`Workers with employeeId ${workerId}: ${workerResult.size} results`);

            if (workerResult.size > 0) {
                console.log('Worker data:', workerResult.docs[0].data());
            }

        } catch (error) {
            console.error('Debug error:', error);
        }
    }

    // Test performance service
    static async debugPerformanceService(workerId: string) {
        console.log('\n=== PERFORMANCE DEBUG ===');
        try {
            const { PerformanceService } = await import('./PerformanceService');

            const currentMonth = await PerformanceService.getCurrentMonthPerformance(workerId);
            console.log('Current month performance:', currentMonth);

            const history = await PerformanceService.getPerformanceHistory(workerId);
            console.log('Performance history:', history);

        } catch (error) {
            console.error('Performance debug error:', error);
        }
    }
}