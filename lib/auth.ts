import {
  createUserWithEmailAndPassword,
  User as FirebaseUser,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updatePassword,
  updateProfile
} from "firebase/auth";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { User, WorkerProfile } from "../types";
import { auth, db } from "./firebase";

export interface WorkerLoginRequest {
  email: string;
  password: string;
}

export interface WorkerRegisterRequest {
  userData: Partial<User & { workerProfile: WorkerProfile }>;
  password: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export class AuthService {
  static auth = auth;

  // Worker login with email/password
  static async login(request: WorkerLoginRequest): Promise<AuthResponse> {
    const { email, password } = request;

    const userCredential = await signInWithEmailAndPassword(
      this.auth,
      email,
      password
    );

    const firebaseUser = userCredential.user;
    const token = await firebaseUser.getIdToken();
    const user = await this.getUserProfile(firebaseUser.uid);

    if (!user) {
      throw new Error("User profile not found.");
    }

    if (user.role !== 'worker') {
      throw new Error("This login is for workers only.");
    }

    return { user, token };
  }

  // Register new worker
  static async registerWorker(request: WorkerRegisterRequest): Promise<AuthResponse> {
    const { userData, password } = request;

    if (!userData.email) {
      throw new Error("Email is required for worker registration.");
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
      role: 'worker',
      preferences: {
        notifications: true,
        locationSharing: true,
        anonymousReporting: false,
        ...userData.preferences,
      },
      workerProfile: {
        employeeId: `TEMP-${firebaseUser.uid.slice(0, 5).toUpperCase()}`,
        department: "Unassigned",
        position: "New Recruit",
        isVerified: false,
        phone: "",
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
