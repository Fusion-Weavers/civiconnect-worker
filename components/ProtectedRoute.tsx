import { router } from "expo-router";
import React, { ReactNode, useEffect } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { useAuth } from "../contexts/AuthContext";

interface ProtectedRouteProps {
  children: ReactNode;
  requireAuth?: boolean;
  fallbackScreen?: any;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requireAuth = false,
  fallbackScreen = "/(auth)/login",
}) => {
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && requireAuth && !isAuthenticated) {
      router.replace(fallbackScreen);
    }
  }, [isLoading, requireAuth, isAuthenticated, fallbackScreen]);

  // Show loading spinner while checking auth state
  if (isLoading) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-50">
        <ActivityIndicator size="large" color="#2563eb" />
        <Text className="text-gray-600 mt-4">Loading...</Text>
      </View>
    );
  }

  // If authentication is required and user is not authenticated, show a loading screen while redirecting
  if (requireAuth && !isAuthenticated) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-50">
        <ActivityIndicator size="large" color="#2563eb" />
        <Text className="text-gray-600 mt-4">Redirecting to login...</Text>
      </View>
    );
  }

  // Render children if authentication check passes
  return <>{children}</>;
};

// Higher-order component for protecting screens
export const withProtectedRoute = <P extends object>(
  Component: React.ComponentType<P>,
  options?: Omit<ProtectedRouteProps, "children">
) => {
  const WrappedComponent = (props: P) => (
    <ProtectedRoute {...options}>
      <Component {...props} />
    </ProtectedRoute>
  );

  WrappedComponent.displayName = `withProtectedRoute(${Component.displayName || Component.name || 'Component'})`;

  return WrappedComponent;
};
