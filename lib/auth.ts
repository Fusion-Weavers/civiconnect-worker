import {
  createUserWithEmailAndPassword,
  User as FirebaseUser,
  onAuthStateChanged,
  PhoneAuthProvider,
  signInWithCredential,
  signInWithEmailAndPassword,
  signInWithPhoneNumber,
  signOut,
  updatePassword,
  updateProfile
} from "firebase/auth";
import { collection, doc, getDoc, getDocs, query, setDoc, updateDoc, where } from "firebase/firestore";
import { User, WorkerProfile } from "../types";
import { auth, db } from "./firebase";

export interface WorkerLoginRequest {
  phone: string;
  password: string;
}

export interface OtpVerificationRequest {
  verificationId: string;
  otp: string;
}

export interface WorkerRegisterRequest {
  userData: Partial<User & { workerProfile: WorkerProfile }>;
  password: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface OtpResponse {
  verificationId: string;
  phoneNumber: string;
}

export class AuthService {
  static auth = auth;

  // Worker login with phone/password
  static async login(request: WorkerLoginRequest): Promise<AuthResponse> {
    const { phone, password } = request;

    // For worker authentication, we need to find the user by phone number
    // and then authenticate with their email (since Firebase Auth requires email)
    const userProfile = await this.getUserProfileByPhone(phone);

    if (!userProfile || !userProfile.email) {
      throw new Error("Worker account not found. Please contact administrator.");
    }

    if (userProfile.role !== 'worker') {
      throw new Error("This login is for workers only.");
    }

    // Authenticate using the worker's email
    const userCredential = await signInWithEmailAndPassword(
      this.auth,
      userProfile.email,
      password
    );

    const firebaseUser = userCredential.user;
    const token = await firebaseUser.getIdToken();
    const user = await this.getUserProfile(firebaseUser.uid);

    if (!user) {
      throw new Error("User profile not found.");
    }

    return { user, token };
  }

  // Send OTP for phone verification
  static async sendOtp(phoneNumber: string): Promise<OtpResponse> {
    try {
      // Format phone number with country code if not present
      const formattedPhone = phoneNumber.startsWith('+')
        ? phoneNumber
        : `+91${phoneNumber.replace(/\D/g, '')}`; // Default to India (+91)

      const confirmationResult = await signInWithPhoneNumber(
        this.auth,
        formattedPhone
      );

      return {
        verificationId: confirmationResult.verificationId,
        phoneNumber: formattedPhone,
      };
    } catch (error) {
      console.error('Error sending OTP:', error);
      throw new Error('Failed to send OTP. Please check your phone number.');
    }
  }

  // Verify OTP and complete authentication
  static async verifyOtp(request: OtpVerificationRequest): Promise<AuthResponse> {
    const { verificationId, otp } = request;

    try {
      const credential = PhoneAuthProvider.credential(verificationId, otp);
      const userCredential = await signInWithCredential(this.auth, credential);

      const firebaseUser = userCredential.user;
      const token = await firebaseUser.getIdToken();

      // Get or create user profile
      let user = await this.getUserProfile(firebaseUser.uid);

      if (!user) {
        // Create new user profile for OTP-verified user
        user = await this.createUserProfileFromOtp(firebaseUser, request);
      }

      return { user, token };
    } catch (error) {
      console.error('Error verifying OTP:', error);
      throw new Error('Invalid OTP. Please try again.');
    }
  }

  // Resend OTP
  static async resendOtp(phoneNumber: string): Promise<OtpResponse> {
    return this.sendOtp(phoneNumber);
  }

  // Get user profile by phone number
  static async getUserProfileByPhone(phone: string): Promise<User | null> {
    try {
      const usersRef = collection(db, "users");
      const q = query(usersRef, where("phone", "==", phone));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        const doc = querySnapshot.docs[0];
        return { id: doc.id, ...doc.data() } as User;
      }
      return null;
    } catch (error) {
      console.error("Error getting user by phone:", error);
      return null;
    }
  }

  // Create user profile from OTP verification
  static async createUserProfileFromOtp(
    firebaseUser: FirebaseUser,
    request: OtpVerificationRequest
  ): Promise<User> {
    // Try to find existing user profile by phone
    const phoneNumber = firebaseUser.phoneNumber || "";
    const existingUser = await this.getUserProfileByPhone(phoneNumber);

    if (existingUser) {
      return existingUser;
    }

    // Create new user profile
    const userProfile: User = {
      id: firebaseUser.uid,
      name: firebaseUser.displayName || "Worker",
      phone: phoneNumber,
      role: 'worker',
      preferences: {
        notifications: true,
        locationSharing: true,
        anonymousReporting: false,
      },
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await setDoc(doc(db, "users", firebaseUser.uid), userProfile);
    return userProfile;
  }

  // Register new worker (typically done by admin)
  static async registerWorker(request: WorkerRegisterRequest): Promise<AuthResponse> {
    const { userData, password } = request;

    if (!userData.email) {
      throw new Error("Email is required for worker registration.");
    }

    if (!userData.phone) {
      throw new Error("Phone number is required for worker registration.");
    }

    const userCredential = await createUserWithEmailAndPassword(
      this.auth,
      userData.email,
      password
    );
    const firebaseUser = userCredential.user;
    const token = await firebaseUser.getIdToken();

    // Update Firebase user profile
    await updateProfile(firebaseUser, {
      displayName: userData.name,
    });

    // Create user profile in Firestore
    const userProfile: User = {
      id: firebaseUser.uid,
      name: userData.name || "",
      email: userData.email,
      phone: userData.phone,
      role: 'worker',
      workerProfile: userData.workerProfile,
      preferences: {
        notifications: true,
        locationSharing: true,
        anonymousReporting: false,
        ...userData.preferences,
      },
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await setDoc(doc(db, "users", firebaseUser.uid), userProfile);

    return { user: userProfile, token };
  }

  static async logout(): Promise<void> {
    await signOut(this.auth);
  }

  static onAuthStateChanged(callback: (user: User | null) => void): () => void {
    return onAuthStateChanged(this.auth, async (firebaseUser) => {
      if (firebaseUser) {
        const user = await this.getUserProfile(firebaseUser.uid);
        callback(user);
      } else {
        callback(null);
      }
    });
  }

  static async getUserProfile(uid: string): Promise<User | null> {
    const userDoc = await getDoc(doc(db, "users", uid));
    if (userDoc.exists()) {
      return userDoc.data() as User;
    }
    return null;
  }

  static async refreshToken(
    firebaseUser: FirebaseUser | null
  ): Promise<string | null> {
    if (!firebaseUser) return null;
    return await firebaseUser.getIdToken(true);
  }

  static async validateToken(token: string): Promise<boolean> {
    // Firebase handles token validation automatically,
    // but you could add custom validation here if needed.
    return !!token;
  }

  static async updatePassword(password: string): Promise<void> {
    const user = this.auth.currentUser;
    if (user) {
      await updatePassword(user, password);
    } else {
      throw new Error("No authenticated user found.");
    }
  }

  static async updateWorkerProfile(uid: string, updates: Partial<User>): Promise<void> {
    const userRef = doc(db, "users", uid);
    await updateDoc(userRef, {
      ...updates,
      updatedAt: new Date(),
    });
  }

  // Validate worker role and permissions
  static async validateWorkerAccess(uid: string): Promise<{ isValid: boolean; user?: User; error?: string }> {
    try {
      const user = await this.getUserProfile(uid);

      if (!user) {
        return { isValid: false, error: "User not found" };
      }

      if (user.role !== 'worker') {
        return { isValid: false, error: "Access denied: Worker role required" };
      }

      if (user.workerProfile && !user.workerProfile.isVerified) {
        return { isValid: false, error: "Worker account not verified. Please contact administrator." };
      }

      return { isValid: true, user };
    } catch (error) {
      console.error("Error validating worker access:", error);
      return { isValid: false, error: "Validation failed" };
    }
  }

  // Get worker statistics
  static async getWorkerStats(uid: string): Promise<any> {
    // This would integrate with task management to get worker statistics
    // For now, return basic profile info
    const user = await this.getUserProfile(uid);
    return {
      totalTasks: 0, // Would be calculated from task assignments
      completedTasks: 0,
      pendingTasks: 0,
      performance: user?.workerProfile?.performanceMetrics || null,
    };
  }
}
