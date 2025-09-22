import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch
} from 'firebase/firestore';
import { TaskStatus } from '../constants';
import { Comment, IssueReport, Notification, User, WorkerProfile } from '../types';
import { db } from './firebase';

// --- DATABASE OPERATIONS (USERS) ---

export const userDB = {
  insert: async (user: User): Promise<void> => {
    const userRef = doc(db, 'users', user.id);
    await setDoc(userRef, {
      ...user,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  },

  getById: async (userId: string): Promise<User | null> => {
    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);
    if (!userSnap.exists()) return null;
    return userSnap.data() as User;
  },

  getByEmail: async (email: string): Promise<User | null> => {
    const q = query(collection(db, 'users'), where('email', '==', email));
    const querySnapshot = await getDocs(q);
    if (querySnapshot.empty) return null;
    return querySnapshot.docs[0].data() as User;
  },

  getByPhone: async (phone: string): Promise<User | null> => {
    const q = query(collection(db, 'users'), where('phone', '==', phone));
    const querySnapshot = await getDocs(q);
    if (querySnapshot.empty) return null;
    return querySnapshot.docs[0].data() as User;
  },

  update: async (userId: string, updates: Partial<User>): Promise<void> => {
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, { ...updates, updatedAt: serverTimestamp() });
  },

  delete: async (userId: string): Promise<void> => {
    const userRef = doc(db, 'users', userId);
    await deleteDoc(userRef);
  },
};

// --- DATABASE OPERATIONS (WORKERS) ---

export const workerDB = {
  // Get all workers
  getAllWorkers: async (): Promise<User[]> => {
    const q = query(
      collection(db, 'users'),
      where('role', '==', 'worker'),
      orderBy('createdAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => doc.data() as User);
  },

  // Get workers by department
  getWorkersByDepartment: async (department: string): Promise<User[]> => {
    const q = query(
      collection(db, 'users'),
      where('role', '==', 'worker'),
      where('workerProfile.department', '==', department),
      orderBy('createdAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => doc.data() as User);
  },

  // Get worker by employee ID
  getWorkerByEmployeeId: async (employeeId: string): Promise<User | null> => {
    const q = query(
      collection(db, 'users'),
      where('role', '==', 'worker'),
      where('workerProfile.employeeId', '==', employeeId)
    );
    const querySnapshot = await getDocs(q);
    if (querySnapshot.empty) return null;
    return querySnapshot.docs[0].data() as User;
  },

  // Update worker profile
  updateWorkerProfile: async (workerId: string, profileUpdates: Partial<WorkerProfile>): Promise<void> => {
    const workerRef = doc(db, 'users', workerId);
    await updateDoc(workerRef, {
      workerProfile: profileUpdates,
      updatedAt: serverTimestamp()
    });
  },

  // Update worker performance metrics
  updateWorkerPerformance: async (workerId: string, performanceData: WorkerProfile['performanceMetrics']): Promise<void> => {
    const workerRef = doc(db, 'users', workerId);
    await updateDoc(workerRef, {
      'workerProfile.performanceMetrics': performanceData,
      updatedAt: serverTimestamp()
    });
  },

  // Verify worker
  verifyWorker: async (workerId: string): Promise<void> => {
    const workerRef = doc(db, 'users', workerId);
    await updateDoc(workerRef, {
      'workerProfile.isVerified': true,
      'workerProfile.verificationDate': serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  },
};

// --- DATABASE OPERATIONS (TASK ASSIGNMENTS) ---

export const taskDB = {
  // Assign task to worker
  assignTask: async (
    taskId: string,
    workerId: string,
    assignmentData: {
      priority: "Low" | "Medium" | "High" | "Critical";
      dueDate?: Date;
      notes?: string;
      assignedBy: string;
    }
  ): Promise<void> => {
    const batch = writeBatch(db);

    // Update the report with assignment data
    const reportRef = doc(db, 'reports', taskId);
    batch.update(reportRef, {
      assignedTo: {
        workerId,
        departmentId: '', // Will be populated from worker profile
        assignedAt: serverTimestamp(),
        assignedBy: assignmentData.assignedBy,
        priority: assignmentData.priority,
        dueDate: assignmentData.dueDate,
        status: 'pending' as TaskStatus,
      },
      status: 'pending',
      updatedAt: serverTimestamp()
    });

    // Add assignment record to worker's assignments subcollection
    const assignmentRef = doc(collection(db, 'users', workerId, 'assignments'), taskId);
    batch.set(assignmentRef, {
      taskId,
      assignedAt: serverTimestamp(),
      status: 'pending' as TaskStatus,
      priority: assignmentData.priority,
      dueDate: assignmentData.dueDate,
      notes: assignmentData.notes,
    });

    await batch.commit();
  },

  // Get tasks assigned to worker
  getAssignedTasks: async (workerId: string): Promise<IssueReport[]> => {
    const q = query(
      collection(db, 'reports'),
      where('assignedTo.workerId', '==', workerId),
      orderBy('assignedTo.assignedAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => doc.data() as IssueReport);
  },

  // Get tasks by status for worker
  getTasksByStatus: async (workerId: string, status: TaskStatus): Promise<IssueReport[]> => {
    const q = query(
      collection(db, 'reports'),
      where('assignedTo.workerId', '==', workerId),
      where('assignedTo.status', '==', status),
      orderBy('assignedTo.assignedAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => doc.data() as IssueReport);
  },

  // Update task status
  updateTaskStatus: async (
    taskId: string,
    status: TaskStatus,
    additionalData?: any
  ): Promise<void> => {
    const reportRef = doc(db, 'reports', taskId);
    const updateData: any = {
      'assignedTo.status': status,
      status,
      updatedAt: serverTimestamp()
    };

    // Add status-specific data
    if (status === 'active' && additionalData?.actualStartTime) {
      updateData['assignedTo.actualStartTime'] = additionalData.actualStartTime;
    } else if (status === 'completed' && additionalData) {
      updateData.completedBy = additionalData.completedBy;
      updateData['assignedTo.actualCompletionTime'] = serverTimestamp();
    } else if (status === 'rejected' && additionalData) {
      updateData.rejectedBy = additionalData.rejectedBy;
    }

    await updateDoc(reportRef, updateData);
  },

  // Complete task
  completeTask: async (
    taskId: string,
    completionData: {
      workerId: string;
      completionNotes: string;
      photos: any[];
      qualityRating?: number;
    }
  ): Promise<void> => {
    const batch = writeBatch(db);

    const reportRef = doc(db, 'reports', taskId);
    batch.update(reportRef, {
      completedBy: {
        workerId: completionData.workerId,
        completedAt: serverTimestamp(),
        completionNotes: completionData.completionNotes,
        photos: completionData.photos,
        qualityRating: completionData.qualityRating,
      },
      'assignedTo.status': 'completed' as TaskStatus,
      'assignedTo.actualCompletionTime': serverTimestamp(),
      status: 'completed',
      updatedAt: serverTimestamp()
    });

    // Update worker's assignment record
    const assignmentRef = doc(collection(db, 'users', completionData.workerId, 'assignments'), taskId);
    batch.update(assignmentRef, {
      status: 'completed' as TaskStatus,
      completedAt: serverTimestamp(),
      completionNotes: completionData.completionNotes,
    });

    await batch.commit();
  },

  // Reject task
  rejectTask: async (
    taskId: string,
    rejectionData: {
      workerId: string;
      reason: string;
      rejectionNotes: string;
      photos: any[];
    }
  ): Promise<void> => {
    const batch = writeBatch(db);

    const reportRef = doc(db, 'reports', taskId);
    batch.update(reportRef, {
      rejectedBy: {
        workerId: rejectionData.workerId,
        rejectedAt: serverTimestamp(),
        reason: rejectionData.reason,
        rejectionNotes: rejectionData.rejectionNotes,
        photos: rejectionData.photos,
      },
      'assignedTo.status': 'rejected' as TaskStatus,
      status: 'rejected',
      updatedAt: serverTimestamp()
    });

    // Update worker's assignment record
    const assignmentRef = doc(collection(db, 'users', rejectionData.workerId, 'assignments'), taskId);
    batch.update(assignmentRef, {
      status: 'rejected' as TaskStatus,
      rejectedAt: serverTimestamp(),
      rejectionReason: rejectionData.reason,
      rejectionNotes: rejectionData.rejectionNotes,
    });

    await batch.commit();
  },

  // Real-time listeners
  subscribeToWorkerTasks: (
    workerId: string,
    callback: (tasks: IssueReport[]) => void
  ) => {
    const q = query(
      collection(db, 'reports'),
      where('assignedTo.workerId', '==', workerId),
      orderBy('assignedTo.assignedAt', 'desc')
    );

    return onSnapshot(q, (querySnapshot) => {
      const tasks = querySnapshot.docs.map((doc) => doc.data() as IssueReport);
      callback(tasks);
    });
  },

  subscribeToTaskUpdates: (
    taskId: string,
    callback: (task: IssueReport) => void
  ) => {
    const reportRef = doc(db, 'reports', taskId);
    return onSnapshot(reportRef, (doc) => {
      if (doc.exists()) {
        callback(doc.data() as IssueReport);
      }
    });
  },

  // Analytics and reporting
  getWorkerTaskStats: async (workerId: string): Promise<{
    totalAssigned: number;
    completed: number;
    rejected: number;
    pending: number;
    averageCompletionTime: number;
  }> => {
    const assignmentsRef = collection(db, 'users', workerId, 'assignments');
    const querySnapshot = await getDocs(assignmentsRef);

    const stats = {
      totalAssigned: querySnapshot.size,
      completed: 0,
      rejected: 0,
      pending: 0,
      averageCompletionTime: 0,
    };

    let totalCompletionTime = 0;
    let completedCount = 0;

    querySnapshot.forEach((doc) => {
      const assignment = doc.data();
      switch (assignment.status) {
        case 'completed':
          stats.completed++;
          if (assignment.completedAt && assignment.assignedAt) {
            const completionTime = assignment.completedAt.toMillis() - assignment.assignedAt.toMillis();
            totalCompletionTime += completionTime;
            completedCount++;
          }
          break;
        case 'rejected':
          stats.rejected++;
          break;
        case 'pending':
        case 'active':
          stats.pending++;
          break;
      }
    });

    stats.averageCompletionTime = completedCount > 0 ? totalCompletionTime / completedCount : 0;

    return stats;
  },
};

// --- DATABASE OPERATIONS (REPORTS) ---

// --- DATABASE OPERATIONS (REPORTS) ---

export const reportDB = {
  insert: async (report: IssueReport): Promise<void> => {
    const reportRef = doc(db, 'reports', report.id);
    await setDoc(reportRef, {
      ...report,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  },

  getByUserId: async (userId: string): Promise<IssueReport[]> => {
    const q = query(
      collection(db, 'reports'),
      where('reporter.userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => doc.data() as IssueReport);
  },

  getById: async (reportId: string): Promise<IssueReport | null> => {
    const reportRef = doc(db, 'reports', reportId);
    const reportSnap = await getDoc(reportRef);
    if (!reportSnap.exists()) return null;
    return reportSnap.data() as IssueReport;
  },

  getAll: async (): Promise<IssueReport[]> => {
    const q = query(collection(db, 'reports'), orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => doc.data() as IssueReport);
  },

  getReportsByLocation: async (latitude: number, longitude: number, radius: number): Promise<IssueReport[]> => {
    // This is a simplified implementation. For production, use a geo-hashing library.
    const lat = 0.0144927536231884; // degrees per mile
    const lon = 0.0181818181818182;

    const lowerLat = latitude - lat * radius;
    const upperLat = latitude + lat * radius;
    const lowerLon = longitude - lon * radius;
    const upperLon = longitude + lon * radius;

    const q = query(
      collection(db, 'reports'),
      where('location.lat', '>', lowerLat),
      where('location.lat', '<', upperLat)
    );

    const querySnapshot = await getDocs(q);
    const reports = querySnapshot.docs.map((doc) => doc.data() as IssueReport);

    // Filter by longitude client-side
    return reports.filter(report => {
      return report.location.lng > lowerLon && report.location.lng < upperLon;
    });
  },

  update: async (reportId: string, updates: Partial<IssueReport>): Promise<void> => {
    const reportRef = doc(db, 'reports', reportId);
    await updateDoc(reportRef, { ...updates, updatedAt: new Date().toISOString() });
  },

  delete: async (reportId: string): Promise<void> => {
    const reportRef = doc(db, 'reports', reportId);
    await deleteDoc(reportRef);
  },

  // Add event log entry to report
  addEventLogEntry: async (reportId: string, eventLogEntry: { id: string; timestamp: string; description: string }): Promise<void> => {
    const reportRef = doc(db, 'reports', reportId);
    const reportSnap = await getDoc(reportRef);
    if (!reportSnap.exists()) return;

    const currentData = reportSnap.data() as IssueReport;
    const currentEventLog = currentData.eventLog || [];

    await updateDoc(reportRef, {
      eventLog: [...currentEventLog, eventLogEntry],
      updatedAt: new Date().toISOString()
    });
  },
};

// --- DATABASE OPERATIONS (COMMENTS) ---

export const commentDB = {
  insert: async (reportId: string, comment: Comment): Promise<void> => {
    const commentRef = doc(collection(db, 'reports', reportId, 'comments'));
    await setDoc(commentRef, { ...comment, createdAt: new Date().toISOString() });
  },

  getByReportId: async (reportId: string): Promise<Comment[]> => {
    const q = query(
      collection(db, 'reports', reportId, 'comments'),
      orderBy('createdAt', 'asc')
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => doc.data() as Comment);
  },

  delete: async (reportId: string, commentId: string): Promise<void> => {
    const commentRef = doc(db, 'reports', reportId, 'comments', commentId);
    await deleteDoc(commentRef);
  },
};

// --- DATABASE OPERATIONS (NOTIFICATIONS) ---

export const notificationDB = {
  insert: async (userId: string, notification: Notification): Promise<void> => {
    const notificationRef = doc(
      collection(db, 'users', userId, 'notifications')
    );
    await setDoc(notificationRef, {
      ...notification,
      createdAt: serverTimestamp(),
    });
  },

  getUnreadCount: async (userId: string): Promise<number> => {
    const q = query(
      collection(db, 'users', userId, 'notifications'),
      where('read', '==', false)
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.size;
  },
};