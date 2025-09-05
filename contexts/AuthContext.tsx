import AsyncStorage from "@react-native-async-storage/async-storage";
import { getAuth } from "firebase/auth";
import React, {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useReducer,
} from "react";
import { AuthService } from "../lib/auth";
import { auth } from "../lib/firebase";
import { signInWithEmailAndPassword } from "firebase/auth";
import { getUserProfile } from "../lib/user"; // <-- implement this to fetch user profile from Firestore/DB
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

  useEffect(() => {
    const unsubscribe = AuthService.onAuthStateChanged(async (user) => {
      if (user) {
        const token = await getAuth().currentUser?.getIdToken();
        if (token) {
          await AsyncStorage.setItem(STORAGE_KEYS.TOKEN, token);
          await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
          dispatch({ type: "LOGIN_SUCCESS", payload: { user, token } });
        } else {
          dispatch({ type: "LOGOUT" });
        }
      } else {
        dispatch({ type: "LOGOUT" });
      }
    });

    return () => unsubscribe();
  }, []);

  const login = async (emailOrPhone: string, password: string) => {
    // Only email login is supported by Firebase Auth by default
    // If you want phone login, you need to implement phone auth separately
    await signInWithEmailAndPassword(auth, emailOrPhone, password);
    // The onAuthStateChanged will handle updating state and storage
  };

  const register = async (userData: Partial<User>, password: string) => {
    try {
      dispatch({ type: "SET_LOADING", payload: true });
      const response = await AuthService.register({ userData, password });
      await AsyncStorage.setItem(STORAGE_KEYS.TOKEN, response.token);
      await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(response.user));
      await AsyncStorage.removeItem(STORAGE_KEYS.GUEST_MODE);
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
      await AuthService.logout();
      await Promise.all([
        AsyncStorage.removeItem(STORAGE_KEYS.TOKEN),
        AsyncStorage.removeItem(STORAGE_KEYS.USER),
        AsyncStorage.removeItem(STORAGE_KEYS.GUEST_MODE),
      ]);
      dispatch({ type: "LOGOUT" });
      setIsGuestMode(false);
    } catch (error) {
      console.error("Error during logout:", error);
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
      const user = getAuth().currentUser;
      if (user) {
        const token = await AuthService.refreshToken(user);
        if (token) {
          await AsyncStorage.setItem(STORAGE_KEYS.TOKEN, token);
          dispatch({ type: "SET_TOKEN", payload: token });
        } else {
          await logout();
        }
      } else {
        await logout();
      }
    } catch (error) {
      console.error("Error refreshing token:", error);
      await logout();
    }
  };

  const enterGuestMode = async () => {
    try {
      await Promise.all([
        AsyncStorage.removeItem(STORAGE_KEYS.TOKEN),
        AsyncStorage.removeItem(STORAGE_KEYS.USER),
        AsyncStorage.setItem(STORAGE_KEYS.GUEST_MODE, "true"),
      ]);
      dispatch({ type: "ENTER_GUEST_MODE" });
      setIsGuestMode(true);
    } catch (error) {
      console.error("Error entering guest mode:", error);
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
