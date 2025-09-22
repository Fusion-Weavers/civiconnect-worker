import { collection, getDocs } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { db } from '../firebase';

// Hook for database initialization
export const useDatabase = () => {
  return {
    isInitialized: true,
    isInitializing: false,
    error: null,
  };
};

// Hook for database statistics
export const useDatabaseStats = () => {
  const [stats, setStats] = useState<{
    reports: number;
    users: number;
    workers: number;
    comments: number;
    notifications: number;
    assignedTasks: number;
    completedTasks: number;
    pendingTasks: number;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  const refreshStats = async () => {
    setLoading(true);
    try {
      const users = await getDocs(collection(db, 'users'));
      const reports = await getDocs(collection(db, 'reports'));

      // Count workers
      const workers = users.docs.filter(doc => doc.data().role === 'worker').length;

      // Count task assignments
      let assignedTasks = 0;
      let completedTasks = 0;
      let pendingTasks = 0;

      reports.docs.forEach(doc => {
        const data = doc.data();
        if (data.assignedTo) {
          assignedTasks++;
          if (data.assignedTo.status === 'completed') {
            completedTasks++;
          } else if (data.assignedTo.status === 'pending' || data.assignedTo.status === 'active') {
            pendingTasks++;
          }
        }
      });

      // Note: This is not an efficient way to get all comments and notifications.
      // In a real application, you would likely use a different approach.
      const comments = await getDocs(collection(db, 'comments'));
      const notifications = await getDocs(collection(db, 'notifications'));

      setStats({
        users: users.size,
        workers,
        reports: reports.size,
        assignedTasks,
        completedTasks,
        pendingTasks,
        comments: comments.size,
        notifications: notifications.size,
      });
    } catch (error) {
      console.error('Error fetching database stats:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshStats();
  }, []);

  return {
    stats,
    loading,
    refreshStats,
  };
};