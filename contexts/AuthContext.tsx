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
import { User, WorkerAuthState, WorkerProfile } from "../types";

// Auth actions
type AuthAction =
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "LOGIN_SUCCESS"; payload: { user: User; token: string } }
  | { type: "LOGOUT" }
  | { type: "UPDATE_USER"; payload: User }
  | { type: "SET_TOKEN"; payload: string }
  | { type: "SET_OTP_VERIFICATION"; payload: { phoneNumber: string; verificationId: string } }
  | { type: "CLEAR_OTP_VERIFICATION" };

// Auth context type
interface AuthContextType extends WorkerAuthState {
  login: (mobile: string, password: string) => Promise<void>;
  register: (userData: Partial<User>, password: string) => Promise<void>;
  verifyOTP: (otp: string) => Promise<void>;
  resendOTP: () => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (userData: Partial<User>) => Promise<void>;
  refreshToken: () => Promise<void>;
  updatePassword: (password: string) => Promise<void>;
  updateProfile: (data: { name: string }) => Promise<void>;
  setOtpVerification: (phoneNumber: string, verificationId: string) => void;
}

// Initial state
const initialState: WorkerAuthState = {
  user: null as any, // WorkerAuthState allows null user
  isAuthenticated: false,
  isLoading: true,
  token: undefined,
  otpVerification: undefined,
  currentTask: undefined,
  assignedTasks: [],
  notifications: [],
};

// Auth reducer
const authReducer = (state: WorkerAuthState, action: AuthAction): WorkerAuthState => {
  switch (action.type) {
    case "SET_LOADING":
      return { ...state, isLoading: action.payload };
    case "LOGIN_SUCCESS":
      return {
        ...state,
        user: action.payload.user as User & { role: 'worker'; workerProfile: WorkerProfile },
        token: action.payload.token,
        isAuthenticated: true,
        isLoading: false,
        otpVerification: undefined,
      };
    case "LOGOUT":
      return {
        ...state,
        user: null as any, // WorkerAuthState allows null user
        token: undefined,
        isAuthenticated: false,
        isLoading: false,
        otpVerification: undefined,
      };
    case "UPDATE_USER":
      return {
        ...state,
        user: action.payload as User & { role: 'worker'; workerProfile: WorkerProfile },
      };
    case "SET_TOKEN":
      return {
        ...state,
        token: action.payload,
      };
    case "SET_OTP_VERIFICATION":
      return {
        ...state,
        otpVerification: {
          phoneNumber: action.payload.phoneNumber,
          verificationId: action.payload.verificationId,
          isVerifying: true,
        },
      };
    case "CLEAR_OTP_VERIFICATION":
      return {
        ...state,
        otpVerification: undefined,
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
} as const;

// Auth provider component
export const AuthProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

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

  const login = async (mobile: string, password: string) => {
    try {
      dispatch({ type: "SET_LOADING", payload: true });
      const response = await AuthService.sendOtp(mobile);
      dispatch({ type: "SET_OTP_VERIFICATION", payload: { phoneNumber: mobile, verificationId: response.verificationId } });
      dispatch({ type: "SET_LOADING", payload: false });
    } catch (error) {
      dispatch({ type: "SET_LOADING", payload: false });
      throw error;
    }
  };

  const verifyOTP = async (otp: string) => {
    try {
      if (!state.otpVerification?.verificationId) {
        throw new Error("No OTP verification in progress");
      }
      const response = await AuthService.verifyOtp({
        verificationId: state.otpVerification.verificationId,
        otp: otp,
      });
      await AsyncStorage.setItem(STORAGE_KEYS.TOKEN, response.token);
      await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(response.user));
      dispatch({ type: "LOGIN_SUCCESS", payload: { user: response.user, token: response.token } });
    } catch (error) {
      dispatch({ type: "CLEAR_OTP_VERIFICATION" });
      throw error;
    }
  };

  const register = async (userData: Partial<User>, password: string) => {
    try {
      dispatch({ type: "SET_LOADING", payload: true });
      const response = await AuthService.registerWorker({
        userData: { ...userData, role: 'worker' },
        password,
      });
      await AsyncStorage.setItem(STORAGE_KEYS.TOKEN, response.token);
      await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(response.user));
      dispatch({ type: "LOGIN_SUCCESS", payload: { user: response.user, token: response.token } });
    } catch (error) {
      dispatch({ type: "SET_LOADING", payload: false });
      throw error;
    }
  };

  const resendOTP = async () => {
    try {
      if (!state.otpVerification?.phoneNumber) {
        throw new Error("No phone number available for resend");
      }
      const response = await AuthService.resendOtp(state.otpVerification.phoneNumber);
      dispatch({ type: "SET_OTP_VERIFICATION", payload: { phoneNumber: state.otpVerification.phoneNumber, verificationId: response.verificationId } });
    } catch (error) {
      throw error;
    }
  };

  const logout = async () => {
    try {
      await AuthService.logout();
      await Promise.all([
        AsyncStorage.removeItem(STORAGE_KEYS.TOKEN),
        AsyncStorage.removeItem(STORAGE_KEYS.USER),
      ]);
      dispatch({ type: "LOGOUT" });
    } catch (error) {
      console.error("Error during logout:", error);
      dispatch({ type: "LOGOUT" });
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

  const updatePassword = async (password: string) => {
    await AuthService.updatePassword(password);
  };

  const updateProfile = async (data: { name: string }) => {
    const user = getAuth().currentUser;
    if (user) {
      await AuthService.updateWorkerProfile(user.uid, { name: data.name });
      const updatedUser = { ...state.user, name: data.name, updatedAt: new Date() } as User;
      await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updatedUser));
      dispatch({ type: "UPDATE_USER", payload: updatedUser });
    } else {
      throw new Error("No authenticated user found to update profile.");
    }
  };

  const setOtpVerification = (phoneNumber: string, verificationId: string) => {
    dispatch({ type: "SET_OTP_VERIFICATION", payload: { phoneNumber, verificationId } });
  };

  const contextValue: AuthContextType = {
    ...state,
    login,
    register,
    verifyOTP,
    resendOTP,
    logout,
    updateUser,
    refreshToken,
    updatePassword,
    updateProfile,
    setOtpVerification,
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