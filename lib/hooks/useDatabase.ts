import { useEffect, useState } from "react";
import {
  databaseUtils,
  initDatabase,
  isDatabaseInitialized,
} from "../database";
import { syncService, SyncStatus } from "../syncService";

// Hook for database initialization
export const useDatabase = () => {
  const [isInitialized, setIsInitialized] = useState(false);
  const [isInitializing, setIsInitializing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const initialize = async () => {
      if (isDatabaseInitialized()) {
        setIsInitialized(true);
        return;
      }

      setIsInitializing(true);
      setError(null);

      try {
        await initDatabase();
        setIsInitialized(true);
        console.log("Database initialized successfully");
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Database initialization failed";
        setError(errorMessage);
        console.error("Database initialization error:", err);
      } finally {
        setIsInitializing(false);
      }
    };

    initialize();
  }, []);

  return {
    isInitialized,
    isInitializing,
    error,
  };
};

// Hook for sync status
export const useSyncStatus = () => {
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(
    syncService.getSyncStatus()
  );

  useEffect(() => {
    const handleSyncStatusChange = (status: SyncStatus) => {
      setSyncStatus(status);
    };

    syncService.addSyncListener(handleSyncStatusChange);

    return () => {
      syncService.removeSyncListener(handleSyncStatusChange);
    };
  }, []);

  return {
    ...syncStatus,
    forceSync: () => syncService.forcSync(),
    getPendingCount: () => syncService.getPendingSyncCount(),
  };
};

// Hook for database statistics
export const useDatabaseStats = () => {
  const [stats, setStats] = useState<{
    reports: number;
    users: number;
    comments: number;
    notifications: number;
    syncQueue: number;
    cachedData: number;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  const refreshStats = async () => {
    setLoading(true);
    try {
      const newStats = await databaseUtils.getStats();
      setStats(newStats);
    } catch (error) {
      console.error("Error fetching database stats:", error);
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

// Hook for offline operations
export const useOfflineOperations = () => {
  const { isOnline, isSyncing } = useSyncStatus();
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    const updatePendingCount = async () => {
      try {
        const count = await syncService.getPendingSyncCount();
        setPendingCount(count);
      } catch (error) {
        console.error("Error getting pending sync count:", error);
      }
    };

    updatePendingCount();

    // Update count when sync status changes
    if (!isSyncing) {
      updatePendingCount();
    }
  }, [isSyncing]);

  return {
    isOnline,
    isSyncing,
    pendingCount,
    canPerformOnlineOperations: isOnline && !isSyncing,
  };
};
