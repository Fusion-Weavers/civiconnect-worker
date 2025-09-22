import { useRouter } from "expo-router";
import React, { useEffect } from "react";
import { LoadingScreen } from "../components/LoadingScreen";
import { useAuth } from "../contexts/AuthContext";

export default function Index() {
  const { isLoading, isAuthenticated, user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Wait until auth state is loaded
    if (!isLoading) {
      if (isAuthenticated && user?.role === 'worker') {
        // Worker is authenticated, go to the main app
        router.replace("/(tabs)");
      } else {
        // User is not authenticated or not a worker, go to the login screen
        router.replace("/login");
      }
    }
  }, [isLoading, isAuthenticated, user, router]);

  // Show a loading screen while we determine the auth state
  return <LoadingScreen message="Initializing..." />;
}