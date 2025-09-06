import { useRouter } from "expo-router";
import React, { useEffect } from "react";
import { LoadingScreen } from "../components/LoadingScreen";
import { useAuth } from "../contexts/AuthContext";

export default function Index() {
  const { isLoading, isAuthenticated, isGuestMode } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Wait until auth state is loaded
    if (!isLoading) {
      if (isAuthenticated || isGuestMode) {
        // User is authenticated or in guest mode, go to the main app
        router.replace("/(tabs)");
      } else {
        // User is not authenticated, go to the login screen
        router.replace("/(auth)/login");
      }
    }
  }, [isLoading, isAuthenticated, isGuestMode, router]);

  // Show a loading screen while we determine the auth state
  return <LoadingScreen message="Initializing..." />;
}