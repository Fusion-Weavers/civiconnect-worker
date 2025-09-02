import { db } from '../firebase';
import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import { Comment, Notification, Report, User } from '../types';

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

// --- DATABASE OPERATIONS (REPORTS) ---

export const reportDB = {
  insert: async (report: Report): Promise<void> => {
    const reportRef = doc(db, 'reports', report.id);
    await setDoc(reportRef, {
      ...report,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  },

  getByUserId: async (userId: string): Promise<Report[]> => {
    const q = query(
      collection(db, 'reports'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => doc.data() as Report);
  },

  getById: async (reportId: string): Promise<Report | null> => {
    const reportRef = doc(db, 'reports', reportId);
    const reportSnap = await getDoc(reportRef);
    if (!reportSnap.exists()) return null;
    return reportSnap.data() as Report;
  },

  getAll: async (): Promise<Report[]> => {
    const q = query(collection(db, 'reports'), orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => doc.data() as Report);
  },

  getReportsByLocation: async (latitude: number, longitude: number, radius: number): Promise<Report[]> => {
    // This is a simplified implementation. For production, use a geo-hashing library.
    const lat = 0.0144927536231884; // degrees per mile
    const lon = 0.0181818181818182;

    const lowerLat = latitude - lat * radius;
    const upperLat = latitude + lat * radius;
    const lowerLon = longitude - lon * radius;
    const upperLon = longitude + lon * radius;

    const q = query(
      collection(db, 'reports'),
      where('location.latitude', '>', lowerLat),
      where('location.latitude', '<', upperLat)
    );

    const querySnapshot = await getDocs(q);
    const reports = querySnapshot.docs.map((doc) => doc.data() as Report);

    // Filter by longitude client-side
    return reports.filter(report => {
      return report.location.longitude > lowerLon && report.location.longitude < upperLon;
    });
  },

  update: async (reportId: string, updates: Partial<Report>): Promise<void> => {
    const reportRef = doc(db, 'reports', reportId);
    await updateDoc(reportRef, { ...updates, updatedAt: serverTimestamp() });
  },

  delete: async (reportId: string): Promise<void> => {
    const reportRef = doc(db, 'reports', reportId);
    await deleteDoc(reportRef);
  },
};

// --- DATABASE OPERATIONS (COMMENTS) ---

export const commentDB = {
  insert: async (reportId: string, comment: Comment): Promise<void> => {
    const commentRef = doc(collection(db, 'reports', reportId, 'comments'));
    await setDoc(commentRef, { ...comment, createdAt: serverTimestamp() });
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

  sendSupportNotification: async (report: Report, supporterId: string): Promise<void> => {
    if (!report.userId) return;

    const supporter = await userDB.getById(supporterId);
    const notification: Omit<Notification, 'id' | 'createdAt'> = {
        userId: report.userId,
        type: "status_update",
        title: "New Support on Your Report",
        body: `${supporter?.name || 'Someone'} supported your report: "${report.title}"`, 
        data: { reportId: report.id },
        read: false,
    };

    await notificationDB.insert(report.userId, notification as Notification);
  },
};