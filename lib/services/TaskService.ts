// services/TaskService.ts
import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  where
} from 'firebase/firestore';
import { Report } from '../../types/worker-integration';
import { db } from '../firebase';
import { PerformanceService } from './PerformanceService';

export class TaskService {
  // Get a single task by its ID
  static async getTaskById(reportId: string): Promise<Report | null> {
    try {
      const reportDoc = await getDoc(doc(db, 'reports', reportId));
      if (!reportDoc.exists()) {
        return null;
      }
      const data = reportDoc.data();
      const category = typeof data.category === 'object' && data.category?.main
        ? data.category.main
        : (data.category || 'Other');
      return {
        id: reportDoc.id,
        title: data.title || 'Untitled Task',
        description: data.description || 'No description',
        category,
        status: data.status || 'Assigned',
        priority: data.priority || 'Medium',
        location: data.location || { address: 'Unknown', lat: 0, lng: 0, districtId: '' },
        attachments: data.attachments || [],
        images: data.images || data.attachments || [],
        assignedTo: data.assignedTo,
        assignedAt: data.assignedAt?.toDate?.() || null,
        completedAt: data.completedAt?.toDate?.() || null,
        completionImages: data.completionImages || [],
        completionNotes: data.completionNotes || '',
        rejectedAt: data.rejectedAt?.toDate?.() || null,
        rejectionImages: data.rejectionImages || [],
        rejectionReason: data.rejectionReason || '',
        rejectionNotes: data.rejectionNotes || '',
        createdAt: data.createdAt?.toDate?.() || new Date(),
        updatedAt: data.updatedAt?.toDate?.() || new Date(),
        userId: data.userId || data.reporterId || 'unknown',
        districtId: data.districtId || '',
        stateId: data.stateId
      } as Report;
    } catch (error) {
      console.error('Error fetching task by ID:', error);
      throw error;
    }
  }

  // CRITICAL: Use "reports" collection, not "issues"!
  static async getAssignedTasks(workerId: string): Promise<Report[]> {
    try {
      const q = query(
        collection(db, 'reports'), // <- MUST be "reports"
        where('assignedTo', '==', workerId),
        where('status', 'in', ['Assigned', 'In Progress']),
        orderBy('createdAt', 'desc')
      );

      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => {
        const data = doc.data();

        // Handle nested category structure from your Firebase
        const category = typeof data.category === 'object' && data.category?.main
          ? data.category.main
          : (data.category || 'Other');

        return {
          id: doc.id,
          title: data.title || 'Untitled Task',
          description: data.description || 'No description',
          category,
          status: data.status || 'Assigned',
          priority: data.priority || 'Medium',
          location: data.location || { address: 'Unknown', lat: 0, lng: 0, districtId: '' },
          attachments: data.attachments || [],
          images: data.images || data.attachments || [], // Handle both fields
          assignedTo: data.assignedTo,
          assignedAt: data.assignedAt?.toDate?.() || null,
          completedAt: data.completedAt?.toDate?.() || null,
          completionImages: data.completionImages || [],
          completionNotes: data.completionNotes || '',
          rejectedAt: data.rejectedAt?.toDate?.() || null,
          rejectionImages: data.rejectionImages || [],
          rejectionReason: data.rejectionReason || '',
          rejectionNotes: data.rejectionNotes || '',
          createdAt: data.createdAt?.toDate?.() || new Date(),
          updatedAt: data.updatedAt?.toDate?.() || new Date(),
          userId: data.userId || data.reporterId || 'unknown',
          districtId: data.districtId || '',
          stateId: data.stateId
        } as Report;
      });

    } catch (error) {
      console.error('Error fetching tasks:', error);
      throw error;
    }
  }

  // Start working on a task
  static async startTask(reportId: string, workerId: string): Promise<void> {
    try {
      await updateDoc(doc(db, 'reports', reportId), { // <- "reports"
        status: 'In Progress',
        updatedAt: new Date()
      });

      // Update worker status to busy
      await updateDoc(doc(db, 'workers', workerId), {
        currentStatus: 'busy',
        lastActivity: new Date()
      });

    } catch (error) {
      console.error('Error starting task:', error);
      throw error;
    }
  }

  // Reject a task
  static async rejectTask(
    reportId: string,
    workerId: string,
    rejectionData: {
      rejectionReason: string;
      rejectionNotes: string;
      rejectionImages: string[];
    }
  ): Promise<void> {
    try {
      await updateDoc(doc(db, 'reports', reportId), {
        status: 'Assigned', // or 'Rework'
        rejectionReason: rejectionData.rejectionReason,
        rejectionNotes: rejectionData.rejectionNotes,
        rejectionImages: rejectionData.rejectionImages,
        rejectedBy: workerId,
        rejectedAt: new Date(),
        updatedAt: new Date()
      });
    } catch (error) {
      console.error('Error rejecting task:', error);
      throw error;
    }
  }

  // Complete a task with proof of work
  static async completeTask(
    reportId: string,
    workerId: string,
    completionData: {
      completionImages: string[];
      completionNotes: string;
    }
  ): Promise<void> {
    try {
      const completedAt = new Date();

      // Get the report to access assignment date and priority
      const reportDoc = await getDoc(doc(db, 'reports', reportId));
      if (!reportDoc.exists()) {
        throw new Error('Report not found');
      }

      const reportData = reportDoc.data();
      const assignedAt = reportData.assignedAt?.toDate() || reportData.createdAt?.toDate() || new Date();
      const priority = reportData.priority || 'Medium';

      // Update report in "reports" collection
      await updateDoc(doc(db, 'reports', reportId), {
        status: 'Completed',
        completedBy: workerId,
        completedAt: completedAt,
        completionImages: completionData.completionImages,
        completionNotes: completionData.completionNotes,
        updatedAt: completedAt
      });

      // Update worker statistics
      const workerRef = doc(db, 'workers', workerId);
      const workerDoc = await getDoc(workerRef);

      if (workerDoc.exists()) {
        const workerData = workerDoc.data();
        const newActiveCount = Math.max(0, (workerData.activeTasksCount || 1) - 1);
        const newCompletedCount = (workerData.completedTasksCount || 0) + 1;

        await updateDoc(workerRef, {
          activeTasksCount: newActiveCount,
          completedTasksCount: newCompletedCount,
          currentStatus: newActiveCount === 0 ? 'available' : 'busy',
          lastActivity: completedAt
        });

        // Update performance metrics
        const completionTime = PerformanceService.calculateCompletionTime(assignedAt, completedAt);
        const wasOnTime = PerformanceService.isTaskOnTime(assignedAt, completedAt, priority);

        await PerformanceService.updateMonthlyPerformance(
          workerId,
          workerData.employeeId,
          {
            taskId: reportId,
            completionTime,
            wasOnTime,
            satisfactionRating: 4.0, // Default rating, can be updated later via feedback
            completedAt
          }
        );
      }

    } catch (error) {
      console.error('Error completing task:', error);
      throw error;
    }
  }

  // Track task assignment for performance metrics
  static async trackTaskAssignment(
    reportId: string,
    workerId: string,
    employeeId: string,
    assignedAt: Date = new Date()
  ): Promise<void> {
    try {
      // Update performance metrics for assigned task count
      await PerformanceService.updateAssignedTaskCount(workerId, employeeId, assignedAt);
    } catch (error) {
      console.error('Error tracking task assignment:', error);
      // Don't throw error to avoid blocking the main assignment process
    }
  }

  // Subscribe to real-time task updates
  static subscribeToTasks(
    workerId: string,
    callback: (tasks: Report[]) => void
  ): () => void {
    console.log('TaskService: Setting up subscription for worker:', workerId);

    const q = query(
      collection(db, 'reports'),
      where('assignedTo', '==', workerId), // Fixed: use assignedTo directly
      where('status', 'in', ['Assigned', 'In Progress'])
    );

    return onSnapshot(q, (snapshot) => {
      console.log('TaskService: Received snapshot with', snapshot.size, 'documents');

      const tasks = snapshot.docs.map(doc => {
        const data = doc.data();
        console.log('TaskService: Processing task:', doc.id, data);

        // Handle category structure
        const category = typeof data.category === 'object' && data.category?.main
          ? data.category.main
          : (data.category || 'Other');

        return {
          id: doc.id,
          title: data.title || 'Untitled Task',
          description: data.description || 'No description',
          category,
          status: data.status,
          priority: data.priority || 'Medium',
          location: data.location,
          attachments: data.attachments || data.images || [],
          assignedTo: data.assignedTo,
          assignedAt: data.assignedAt?.toDate?.() || null,
          createdAt: data.createdAt?.toDate?.() || new Date(),
          updatedAt: data.updatedAt?.toDate?.() || new Date(),
          userId: data.userId || data.reporterId,
          districtId: data.districtId,
          stateId: data.stateId
        } as Report;
      });

      console.log('TaskService: Processed', tasks.length, 'tasks');
      callback(tasks);
    }, (error) => {
      console.error('Real-time task subscription error:', error);
    });
  }
}
