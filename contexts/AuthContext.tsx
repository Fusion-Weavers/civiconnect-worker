import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useReducer,
} from "react";
import { AuthService } from "../lib/auth";
import { AuthState, User } from "../types";

// Auth actions
type AuthAction =
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "LOGIN_SUCCESS"; payload: { user: User; token: string } }
  | { type: "LOGOUT" }
  | { type: "UPDATE_USER"; payload: User }
  | { type: "SET_TOKEN"; payload: string }
  | { type: "ENTER_GUEST_MODE" };

// Auth context type
interface AuthContextType extends AuthState {
  login: (emailOrPhone: string, password: string) => Promise<void>;
  register: (userData: Partial<User>, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (userData: Partial<User>) => Promise<void>;
  refreshToken: () => Promise<void>;
  enterGuestMode: () => void;
  isGuestMode: boolean;
}

// Initial state
const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: true,
  token: undefined,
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
        token: action.payload.token,
        isAuthenticated: true,
        isLoading: false,
      };
    case "LOGOUT":
      return {
        ...state,
        user: null,
        token: undefined,
        isAuthenticated: false,
        isLoading: false,
      };
    case "UPDATE_USER":
      return {
        ...state,
        user: action.payload,
      };
    case "SET_TOKEN":
      return {
        ...state,
        token: action.payload,
      };
    case "ENTER_GUEST_MODE":
      return {
        ...state,
        user: null,
        token: undefined,
        isAuthenticated: false,
        isLoading: false,
      };
    default:
      return state;
  }
};

// Create context
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Storage keys
const STORAGE_KEYS = {
  TOKEN: "@civic_app_token",
  USER: "@civic_app_user",
  GUEST_MODE: "@civic_app_guest_mode",
} as const;

// Auth provider component
export const AuthProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [state, dispatch] = useReducer(authReducer, initialState);
  const [isGuestMode, setIsGuestMode] = React.useState(false);

  // Load stored auth data on app start
  useEffect(() => {
    loadStoredAuth();
  }, []);

  const loadStoredAuth = async () => {
    try {
      dispatch({ type: "SET_LOADING", payload: true });

      const [storedToken, storedUser, guestMode] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.TOKEN),
        AsyncStorage.getItem(STORAGE_KEYS.USER),
        AsyncStorage.getItem(STORAGE_KEYS.GUEST_MODE),
      ]);

      console.log('storedToken', storedToken);
      console.log('storedUser', storedUser);
      console.log('guestMode', guestMode);

      if (storedToken && storedUser) {
        const user = JSON.parse(storedUser);
        dispatch({
          type: "LOGIN_SUCCESS",
          payload: { user, token: storedToken },
        });
        setIsGuestMode(false);
      } else if (guestMode === "true") {
        dispatch({ type: "ENTER_GUEST_MODE" });
        setIsGuestMode(true);
      } else {
        dispatch({ type: "SET_LOADING", payload: false });
      }
    } catch (error) {
      console.error("Error loading stored auth:", error);
      dispatch({ type: "SET_LOADING", payload: false });
    }
  };

  const login = async (emailOrPhone: string, password: string) => {
    try {
      dispatch({ type: "SET_LOADING", payload: true });

      // Use AuthService for login
      const response = await AuthService.login({ emailOrPhone, password });

      // Clear guest mode and store auth data
      await Promise.all([
        AsyncStorage.setItem(STORAGE_KEYS.TOKEN, response.token),
        AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(response.user)),
        AsyncStorage.removeItem(STORAGE_KEYS.GUEST_MODE),
      ]);

      dispatch({
        type: "LOGIN_SUCCESS",
        payload: { user: response.user, token: response.token },
      });
      setIsGuestMode(false);
    } catch (error) {
      dispatch({ type: "SET_LOADING", payload: false });
      throw error;
    }
  };

  const register = async (userData: Partial<User>, password: string) => {
    try {
      dispatch({ type: "SET_LOADING", payload: true });

      // Use AuthService for registration
      const response = await AuthService.register({ userData, password });

      // Clear guest mode and store auth data
      await Promise.all([
        AsyncStorage.setItem(STORAGE_KEYS.TOKEN, response.token),
        AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(response.user)),
        AsyncStorage.removeItem(STORAGE_KEYS.GUEST_MODE),
      ]);

      dispatch({
        type: "LOGIN_SUCCESS",
        payload: { user: response.user, token: response.token },
      });
      setIsGuestMode(false);
    } catch (error) {
      dispatch({ type: "SET_LOADING", payload: false });
      throw error;
    }
  };

  const logout = async () => {
    try {
      // Clear stored data
      await Promise.all([
        AsyncStorage.removeItem(STORAGE_KEYS.TOKEN),
        AsyncStorage.removeItem(STORAGE_KEYS.USER),
        AsyncStorage.removeItem(STORAGE_KEYS.GUEST_MODE),
      ]);

      dispatch({ type: "LOGOUT" });
      setIsGuestMode(false);
    } catch (error) {
      console.error("Error during logout:", error);
      // Still dispatch logout even if storage clear fails
      dispatch({ type: "LOGOUT" });
      setIsGuestMode(false);
    }
  };

  const updateUser = async (userData: Partial<User>) => {
    try {
      if (!state.user) return;

      const updatedUser = {
        ...state.user,
        ...userData,
        updatedAt: new Date(),
      };

      // Store updated user data
      await AsyncStorage.setItem(
        STORAGE_KEYS.USER,
        JSON.stringify(updatedUser)
      );

      dispatch({ type: "UPDATE_USER", payload: updatedUser });
    } catch (error) {
      console.error("Error updating user:", error);
      throw error;
    }
  };

  const refreshToken = async () => {
    try {
      if (!state.token) {
        throw new Error("No token to refresh");
      }

      const newToken = await AuthService.refreshToken(state.token);

      // Store new token
      await AsyncStorage.setItem(STORAGE_KEYS.TOKEN, newToken);

      dispatch({ type: "SET_TOKEN", payload: newToken });
    } catch (error) {
      console.error("Error refreshing token:", error);
      // If refresh fails, logout user
      await logout();
    }
  };

  const enterGuestMode = async () => {
    try {
      // Clear any existing auth data and set guest mode
      await Promise.all([
        AsyncStorage.removeItem(STORAGE_KEYS.TOKEN),
        AsyncStorage.removeItem(STORAGE_KEYS.USER),
        AsyncStorage.setItem(STORAGE_KEYS.GUEST_MODE, "true"),
      ]);

      dispatch({ type: "ENTER_GUEST_MODE" });
      setIsGuestMode(true);
    } catch (error) {
      console.error("Error entering guest mode:", error);
      // Still enter guest mode even if storage fails
      dispatch({ type: "ENTER_GUEST_MODE" });
      setIsGuestMode(true);
    }
  };

  const contextValue: AuthContextType = {
    ...state,
    login,
    register,
    logout,
    updateUser,
    refreshToken,
    enterGuestMode,
    isGuestMode,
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
