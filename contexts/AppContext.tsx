import NetInfo from "@react-native-community/netinfo";
import React, {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useReducer,
} from "react";
import { AppState } from "../types";

// App actions
type AppAction =
  | { type: "SET_ONLINE_STATUS"; payload: boolean }
  | { type: "SET_SYNC_STATUS"; payload: "idle" | "syncing" | "error" }
  | { type: "SET_LAST_SYNC_TIME"; payload: Date }
  | { type: "RESET_SYNC_ERROR" };

// App context type
interface AppContextType extends AppState {
  startSync: () => void;
  resetSyncError: () => void;
  forceSync: () => Promise<void>;
}

// Initial state
const initialState: AppState = {
  isOnline: true,
  syncStatus: "idle",
  lastSyncTime: undefined,
};

// App reducer
const appReducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case "SET_ONLINE_STATUS":
      return { ...state, isOnline: action.payload };
    case "SET_SYNC_STATUS":
      return { ...state, syncStatus: action.payload };
    case "SET_LAST_SYNC_TIME":
      return { ...state, lastSyncTime: action.payload };
    case "RESET_SYNC_ERROR":
      return { ...state, syncStatus: "idle" };
    default:
      return state;
  }
};

// Create context
const AppContext = createContext<AppContextType | undefined>(undefined);

// App provider component
export const AppProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Monitor network connectivity
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((netState) => {
      const isOnline = netState.isConnected && netState.isInternetReachable;
      dispatch({ type: "SET_ONLINE_STATUS", payload: isOnline ?? false });

      // Auto-sync when coming back online
      if (isOnline && state.syncStatus !== "syncing") {
        startSync();
      }
    });

    return unsubscribe;
  }, [state.syncStatus]);

  const startSync = () => {
    if (state.syncStatus === "syncing" || !state.isOnline) return;

    dispatch({ type: "SET_SYNC_STATUS", payload: "syncing" });

    // TODO: Implement actual sync logic
    setTimeout(() => {
      dispatch({ type: "SET_SYNC_STATUS", payload: "idle" });
      dispatch({ type: "SET_LAST_SYNC_TIME", payload: new Date() });
    }, 2000);
  };

  const resetSyncError = () => {
    dispatch({ type: "RESET_SYNC_ERROR" });
  };

  const forceSync = async () => {
    try {
      dispatch({ type: "SET_SYNC_STATUS", payload: "syncing" });

      // TODO: Implement forced sync logic
      await new Promise((resolve) => setTimeout(resolve, 1000));

      dispatch({ type: "SET_SYNC_STATUS", payload: "idle" });
      dispatch({ type: "SET_LAST_SYNC_TIME", payload: new Date() });
    } catch (error) {
      console.error("Force sync error:", error);
      dispatch({ type: "SET_SYNC_STATUS", payload: "error" });
    }
  };

  const contextValue: AppContextType = {
    ...state,
    startSync,
    resetSyncError,
    forceSync,
  };

  return (
    <AppContext.Provider value={contextValue}>{children}</AppContext.Provider>
  );
};

// Custom hook to use app context
export const useApp = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
};
