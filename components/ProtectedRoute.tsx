import { router } from "expo-router";
import React, { ReactNode, useEffect } from "react";
import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native";
import { useAuth } from "../contexts/AuthContext";

interface ProtectedRouteProps {
  children: ReactNode;
  requireAuth?: boolean;
  fallbackScreen?: any;
  showGuestPrompt?: boolean;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requireAuth = false,
  fallbackScreen = "/(auth)/login",
  showGuestPrompt = true,
}) => {
  const { isAuthenticated, isLoading, isGuestMode, enterGuestMode } = useAuth();

  // Show loading spinner while checking auth state
  if (isLoading) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-50">
        <ActivityIndicator size="large" color="#2563eb" />
        <Text className="text-gray-600 mt-4">Loading...</Text>
      </View>
    );
  }

  // If authentication is required and user is not authenticated
  if (requireAuth && !isAuthenticated) {
    if (showGuestPrompt && !isGuestMode) {
      return (
        <View className="flex-1 justify-center items-center bg-gray-50 p-6">
          <Text className="text-xl font-semibold text-gray-900 mb-4 text-center">
            Authentication Required
          </Text>
          <Text className="text-gray-600 text-center mb-8">
            This feature requires you to be signed in. You can sign in for full
            access or continue as a guest with limited features.
          </Text>

          <View className="w-full space-y-3">
            <TouchableOpacity
              className="bg-blue-600 p-4 rounded-lg"
              onPress={() => router.push(fallbackScreen)}
            >
              <Text className="text-white font-semibold text-center">
                Sign In
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="bg-white border border-gray-300 p-4 rounded-lg"
              onPress={() => router.push("/(auth)/register")}
            >
              <Text className="text-gray-700 font-semibold text-center">
                Create Account
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="bg-gray-100 p-4 rounded-lg"
              onPress={enterGuestMode}
            >
              <Text className="text-gray-700 font-semibold text-center">
                Continue as Guest
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      );
    }

    // Redirect to fallback screen
    useEffect(() => {
      router.replace(fallbackScreen);
    }, [fallbackScreen]);

    return null;
  }

  // Render children if authentication check passes
  return <>{children}</>;
};

// Higher-order component for protecting screens
export const withProtectedRoute = <P extends object>(
  Component: React.ComponentType<P>,
  options?: Omit<ProtectedRouteProps, "children">
) => {
  return (props: P) => (
    <ProtectedRoute {...options}>
      <Component {...props} />
    </ProtectedRoute>
  );
};
