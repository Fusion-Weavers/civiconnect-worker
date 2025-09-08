import {
  createUserWithEmailAndPassword,
  User as FirebaseUser,
  updatePassword,
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { User } from "../types";
import { app, db } from "./firebase"; // Assuming firebase is initialized in this file

export interface LoginRequest {
  emailOrPhone: string;
  password: string;
}

export interface RegisterRequest {
  userData: Partial<User>;
  password: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export class AuthService {
  static auth = getAuth(app);

  static async login(request: LoginRequest): Promise<AuthResponse> {
    const { emailOrPhone, password } = request;
    const userCredential = await signInWithEmailAndPassword(
      this.auth,
      emailOrPhone,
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

  static async register(request: RegisterRequest): Promise<AuthResponse> {
    const { userData, password } = request;
    if (!userData.email) {
      throw new Error("Email is required for registration.");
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

  static async updateUserProfile(displayName: string): Promise<void> {
    const user = this.auth.currentUser;
    if (user) {
      await updateProfile(user, { displayName });
    } else {
      throw new Error("No authenticated user found.");
    }
  }
}
