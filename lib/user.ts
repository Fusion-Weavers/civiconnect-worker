import { doc, getDoc } from "firebase/firestore";
import { db } from "./firebase";

// Fetch user profile from Firestore using Firebase UID
export async function getUserProfile(uid: string) {
  const userDoc = await getDoc(doc(db, "users", uid));
  if (userDoc.exists()) {
    const data = userDoc.data();
    // Add defaults for missing fields to match User type
    return {
      id: uid,
      name: data.name || "",
      email: data.email || "",
      preferences: data.preferences || {
        notifications: true,
        locationSharing: true,
        anonymousReporting: false,
      },
      createdAt: data.createdAt || new Date(),
      updatedAt: data.updatedAt || new Date(),
      ...data, // Override with actual data if present
    };
  }
  return null;
}