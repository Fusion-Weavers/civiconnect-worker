import { Redirect } from "expo-router";
import React from "react";
import { LoadingScreen } from "../components/LoadingScreen";
import { useAuth } from "../contexts/AuthContext";

export default function Index() {
  const { isLoading, isAuthenticated, isGuestMode } = useAuth();

  // Show loading spinner while checking auth state
  if (isLoading) {
    return <LoadingScreen message="Checking authentication..." />;
  }

  // Redirect based on authentication state
  if (isAuthenticated || isGuestMode) {
    return <Redirect href="/(tabs)" />;
  }

  // Not authenticated and not in guest mode - show auth screens
  return <Redirect href="/(auth)/login" />;
}
