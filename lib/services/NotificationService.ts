// services/NotificationService.ts
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  limit,
  getDocs, 
  doc, 
  updateDoc, 
  onSnapshot 
} from 'firebase/firestore';
import { db } from '../firebase';
import { WorkerNotification } from '../../types/worker-integration';

export class NotificationService {
  // Get worker notifications
  static async getNotifications(workerId: string): Promise<WorkerNotification[]> {
    try {
      const q = query(
        collection(db, 'worker_notifications'),
        where('workerId', '==', workerId),
        orderBy('createdAt', 'desc'),
        limit(50)
      );
      
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date()
      } as WorkerNotification));
      
    } catch (error) {
      console.error('Error fetching notifications:', error);
      throw error;
    }
  }
  
  // Mark notification as read
  static async markAsRead(notificationId: string): Promise<void> {
    try {
      await updateDoc(doc(db, 'worker_notifications', notificationId), {
        status: 'read'
      });
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  }
  
  // Get unread count
  static async getUnreadCount(workerId: string): Promise<number> {
    try {
      const q = query(
        collection(db, 'worker_notifications'),
        where('workerId', '==', workerId),
        where('status', '==', 'unread')
      );
      
      const querySnapshot = await getDocs(q);
      return querySnapshot.size;
      
    } catch (error) {
      console.error('Error getting unread count:', error);
      return 0;
    }
  }
  
  // Subscribe to real-time notifications
  static subscribeToNotifications(
    workerId: string,
    callback: (notifications: WorkerNotification[]) => void
  ): () => void {
    const q = query(
      collection(db, 'worker_notifications'),
      where('workerId', '==', workerId),
      orderBy('createdAt', 'desc'),
      limit(20)
    );
    
    return onSnapshot(q, (snapshot) => {
      const notifications = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date()
      } as WorkerNotification));
      
      callback(notifications);
    });
  }
}
