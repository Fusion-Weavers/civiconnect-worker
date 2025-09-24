import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useReducer,
} from "react";
import { WorkerAuthService } from "../lib/services/AuthService";
import { WorkerProfile } from "../types/worker-integration";

// Auth actions
type AuthAction =
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "LOGIN_SUCCESS"; payload: { user: WorkerProfile } }
  | { type: "LOGOUT" }
  | { type: "UPDATE_USER"; payload: WorkerProfile };

// Auth context type
interface AuthContextType {
  user: WorkerProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (emailOrEmployeeId: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (userData: Partial<WorkerProfile>) => Promise<void>;
}

// Auth state type
interface AuthState {
  user: WorkerProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// Initial state
const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: true,
};

// Auth reducer
const authReducer = (state: AuthState, action: AuthAction): AuthState => {
  switch (action.type) {
    case "SET_LOADING":
      return { ...state, isLoading: action.payload };
    case "LOGIN_SUCCESS":
      return {
        ...state,
        user: action.payload.user,
        isAuthenticated: true,
        isLoading: false,
      };
    case "LOGOUT":
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        isLoading: false,
      };
    case "UPDATE_USER":
      return {
        ...state,
        user: action.payload,
      };
    default:
      return state;
  }
};

// Create context
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Auth provider component
export const AuthProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  useEffect(() => {
    const checkAuthStatus = async () => {
      dispatch({ type: "SET_LOADING", payload: true });
      try {
        const user = await WorkerAuthService.getCurrentWorker();
        if (user) {
          dispatch({ type: "LOGIN_SUCCESS", payload: { user } });
        } else {
          dispatch({ type: "LOGOUT" });
        }
      } catch (e) {
        dispatch({ type: "LOGOUT" });
      } finally {
        dispatch({ type: "SET_LOADING", payload: false });
      }
    };

    checkAuthStatus();
  }, []);

  const login = async (emailOrEmployeeId: string, password: string) => {
    dispatch({ type: "SET_LOADING", payload: true });
    try {
      const user = await WorkerAuthService.login(emailOrEmployeeId, password);
      dispatch({ type: "LOGIN_SUCCESS", payload: { user } });
    } catch (error) {
      dispatch({ type: "SET_LOADING", payload: false });
      throw error;
    }
  };

  const logout = async () => {
    dispatch({ type: "SET_LOADING", payload: true });
    try {
      if (state.user?.employeeId) {
        try {
          await WorkerAuthService.logout(state.user.employeeId);
        } catch (error) {
          console.error("Error during WorkerAuthService logout:", error);
          // Continue with local logout even if service call fails
        }
      }

      // Always dispatch logout to clear local state
      dispatch({ type: "LOGOUT" });
      console.log("Logout completed successfully");

    } catch (error) {
      console.error("Critical error during logout:", error);
      // Force logout even if there are errors
      dispatch({ type: "LOGOUT" });
    }
  };

  const updateUser = async (userData: Partial<WorkerProfile>) => {
    if (!state.user) return;
    const updatedUser: WorkerProfile = { ...state.user, ...userData };
    await AsyncStorage.setItem('worker_profile', JSON.stringify(updatedUser));
    dispatch({ type: "UPDATE_USER", payload: updatedUser });
  };

  const contextValue: AuthContextType = {
    ...state,
    login,
    logout,
    updateUser,
  };

  return (
    <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
  );
};

// Custom hook to use auth context
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
