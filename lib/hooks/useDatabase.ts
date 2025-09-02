import { useEffect, useState } from 'react';
import { db } from '../firebase';
import { collection, getDocs } from 'firebase/firestore';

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
    comments: number;
    notifications: number;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  const refreshStats = async () => {
    setLoading(true);
    try {
      const users = await getDocs(collection(db, 'users'));
      const reports = await getDocs(collection(db, 'reports'));
      // Note: This is not an efficient way to get all comments and notifications.
      // In a real application, you would likely use a different approach.
      const comments = await getDocs(collection(db, 'comments'));
      const notifications = await getDocs(collection(db, 'notifications'));

      setStats({
        users: users.size,
        reports: reports.size,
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