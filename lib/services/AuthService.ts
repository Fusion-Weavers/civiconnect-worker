// services/AuthService.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { collection, doc, getDoc, getDocs, query, updateDoc, where } from 'firebase/firestore';
import { WorkerProfile } from '../../types/worker-integration';
import { db } from '../firebase';

export class WorkerAuthService {
  static async login(emailOrEmployeeId: string, password: string): Promise<WorkerProfile> {
    try {
      let userData: any = null;
      let docId: string = '';
      let userCollection: string = '';

      // Define collections to search based on user type patterns
      const collectionsToSearch = [
        'workers',
        'state_admins',
        'district_officers',
        'citizens',
        'users' // Generic users collection
      ];

      // Try to find user in different collections
      for (const collectionName of collectionsToSearch) {
        console.log(`Searching in ${collectionName} collection...`);

        // First try by document ID (employeeId)
        try {
          const userDoc = await getDoc(doc(db, collectionName, emailOrEmployeeId));
          if (userDoc.exists()) {
            userData = userDoc.data();
            docId = emailOrEmployeeId;
            userCollection = collectionName;
            console.log(`Found user in ${collectionName} by ID`);
            break;
          }
        } catch (error) {
          console.log(`Not found in ${collectionName} by ID`);
        }

        // If not found by ID, search by email field
        if (!userData) {
          try {
            const usersRef = collection(db, collectionName);
            const q = query(usersRef, where('email', '==', emailOrEmployeeId));
            const querySnapshot = await getDocs(q);

            if (!querySnapshot.empty) {
              const doc = querySnapshot.docs[0];
              userData = doc.data();
              docId = doc.id;
              userCollection = collectionName;
              console.log(`Found user in ${collectionName} by email`);
              break;
            }
          } catch (error) {
            console.log(`Not found in ${collectionName} by email`);
          }
        }
      }

      if (!userData) {
        throw new Error('User not found. Please check your Employee ID or Email.');
      }

      // Check if user is verified (if applicable)
      if (userData.hasOwnProperty('isVerified') && !userData.isVerified) {
        throw new Error('Your account is not verified. Contact your supervisor.');
      }

      // Password validation (production: use Firebase Auth)
      const validPassword = this.validatePassword(password, docId);
      if (!validPassword) {
        throw new Error('Invalid password.');
      }

      // Update user status to available and last activity (only for workers)
      if (userCollection === 'workers') {
        await updateDoc(doc(db, userCollection, docId), {
          currentStatus: 'available',
          lastActivity: new Date()
        });
      }

      // Store user data locally with proper employeeId
      const profileToStore: WorkerProfile = {
        ...userData,
        employeeId: docId, // Ensure employeeId is the document ID
        // Convert Firestore Timestamps to Date objects
        lastActivity: userData.lastActivity?.toDate ? userData.lastActivity.toDate() : new Date(userData.lastActivity || new Date()),
        createdAt: userData.createdAt?.toDate ? userData.createdAt.toDate() : new Date(userData.createdAt || new Date())
      };

      await AsyncStorage.setItem('worker_profile', JSON.stringify(profileToStore));
      await AsyncStorage.setItem('worker_logged_in', 'true');

      return profileToStore;

    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  }

  static async logout(employeeId: string): Promise<void> {
    try {
      // Try to update status to offline (only for workers collection)
      try {
        await updateDoc(doc(db, 'workers', employeeId), {
          currentStatus: 'offline',
          lastActivity: new Date()
        });
      } catch (error) {
        console.log('User might not be in workers collection, skipping status update');
      }

      // Clear local storage
      await AsyncStorage.removeItem('worker_profile');
      await AsyncStorage.removeItem('worker_logged_in');

    } catch (error) {
      console.error('Logout failed:', error);
    }
  }

  static async getCurrentWorker(): Promise<WorkerProfile | null> {
    try {
      const userData = await AsyncStorage.getItem('worker_profile');
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      return null;
    }
  }

  private static validatePassword(password: string, employeeId: string): boolean {
    // Match the seeded password from your project
    // In production, use proper password hashing and Firebase Auth
    return password === 'Worker@123' || password === 'worker123' || password === 'admin123';
  }
}
