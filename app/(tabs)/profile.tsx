import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { LoadingScreen } from "../../components/LoadingScreen";
import { useAuth } from "../../contexts/AuthContext";

export default function ProfileScreen() {
  const {
    user,
    isAuthenticated,
    isGuestMode,
    isLoading,
    logout,
    enterGuestMode,
  } = useAuth();

  const handleSignIn = () => {
    router.push("/(auth)/login");
  };

  const handleSignUp = () => {
    router.push("/(auth)/register");
  };

  const handleEnterGuestMode = () => {
    enterGuestMode();
  };

  // Show loading screen while checking auth state
  if (isLoading) {
    return <LoadingScreen message="Loading profile..." />;
  }

  // Guest mode or not authenticated
  if (!isAuthenticated || !user) {
    return (
      <View className="flex-1 bg-gray-50">
        {/* Header */}
        <View className="bg-white border-b border-gray-200 px-6 py-4 pt-12">
          <Text className="text-xl font-bold text-gray-900">Profile</Text>
          <Text className="text-gray-600 text-sm">
            {isGuestMode ? "Guest mode active" : "Sign in for full access"}
          </Text>
        </View>

        <View className="flex-1 justify-center items-center p-6">
          <View className="bg-white p-8 rounded-lg border border-gray-200 items-center w-full">
            <Ionicons
              name={isGuestMode ? "person-outline" : "person-add-outline"}
              size={64}
              color="#9ca3af"
            />
            <Text className="text-xl font-semibold text-gray-900 mb-2 mt-4">
              {isGuestMode ? "Guest Mode" : "Welcome!"}
            </Text>
            <Text className="text-gray-600 text-center mb-8">
              {isGuestMode
                ? "You're using guest mode with limited features. Sign in for full access to track your reports and preferences."
                : "Sign in or create an account to access full features and track your civic contributions."}
            </Text>

            <View className="w-full space-y-3">
              <TouchableOpacity
                className="bg-blue-600 p-4 rounded-lg flex-row items-center justify-center"
                onPress={handleSignIn}
              >
                <Ionicons name="log-in" size={20} color="white" />
                <Text className="text-white font-semibold ml-2">Sign In</Text>
              </TouchableOpacity>

              <TouchableOpacity
                className="bg-white border border-gray-300 p-4 rounded-lg flex-row items-center justify-center"
                onPress={handleSignUp}
              >
                <Ionicons name="person-add" size={20} color="#374151" />
                <Text className="text-gray-700 font-semibold ml-2">
                  Create Account
                </Text>
              </TouchableOpacity>

              {!isGuestMode && (
                <TouchableOpacity
                  className="bg-gray-100 p-4 rounded-lg flex-row items-center justify-center"
                  onPress={handleEnterGuestMode}
                >
                  <Ionicons name="eye-off" size={20} color="#6b7280" />
                  <Text className="text-gray-600 font-semibold ml-2">
                    Continue as Guest
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      </View>
    );
  }

  // Authenticated user profile
  return (
    <View className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-white border-b border-gray-200 px-6 py-4 pt-12">
        <Text className="text-xl font-bold text-gray-900">Profile</Text>
        <Text className="text-gray-600 text-sm">
          Manage your account and preferences
        </Text>
      </View>

      <ScrollView className="flex-1">
        {/* User Info Card */}
        <View className="bg-white mx-6 mt-6 p-6 rounded-lg border border-gray-200">
          <View className="flex-row items-center mb-4">
            <View className="bg-blue-100 p-3 rounded-full">
              <Ionicons name="person" size={24} color="#2563eb" />
            </View>
            <View className="ml-4 flex-1">
              <Text className="text-lg font-semibold text-gray-900">
                {user.name}
              </Text>
              <Text className="text-gray-600 text-sm">
                {user.email || user.phone}
              </Text>
            </View>
            <TouchableOpacity className="p-2">
              <Ionicons name="pencil" size={20} color="#6b7280" />
            </TouchableOpacity>
          </View>

          <View className="border-t border-gray-200 pt-4">
            <Text className="text-gray-500 text-sm">
              Member since {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Unknown'}
            </Text>
          </View>
        </View>

        {/* Stats Card */}
        <View className="bg-white mx-6 mt-4 p-6 rounded-lg border border-gray-200">
          <Text className="text-lg font-semibold text-gray-900 mb-4">
            Your Impact
          </Text>
          <View className="flex-row justify-between">
            <View className="items-center">
              <Text className="text-2xl font-bold text-blue-600">0</Text>
              <Text className="text-gray-600 text-sm">Reports</Text>
            </View>
            <View className="items-center">
              <Text className="text-2xl font-bold text-green-600">0</Text>
              <Text className="text-gray-600 text-sm">Resolved</Text>
            </View>
            <View className="items-center">
              <Text className="text-2xl font-bold text-orange-600">0</Text>
              <Text className="text-gray-600 text-sm">Pending</Text>
            </View>
          </View>
        </View>

        {/* Preferences Card */}
        <View className="bg-white mx-6 mt-4 p-6 rounded-lg border border-gray-200">
          <Text className="text-lg font-semibold text-gray-900 mb-4">
            Preferences
          </Text>

          <View className="space-y-4">
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center">
                <Ionicons name="notifications" size={20} color="#6b7280" />
                <Text className="text-gray-700 ml-3">Notifications</Text>
              </View>
              <View className="flex-row items-center">
                <Text className="text-gray-600 text-sm mr-2">
                  {user.preferences.notifications ? "On" : "Off"}
                </Text>
                <Ionicons
                  name={
                    user.preferences.notifications ? "toggle" : "toggle-outline"
                  }
                  size={24}
                  color={user.preferences.notifications ? "#10b981" : "#6b7280"}
                />
              </View>
            </View>

            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center">
                <Ionicons name="location" size={20} color="#6b7280" />
                <Text className="text-gray-700 ml-3">Location Sharing</Text>
              </View>
              <View className="flex-row items-center">
                <Text className="text-gray-600 text-sm mr-2">
                  {user.preferences.locationSharing ? "On" : "Off"}
                </Text>
                <Ionicons
                  name={
                    user.preferences.locationSharing
                      ? "toggle"
                      : "toggle-outline"
                  }
                  size={24}
                  color={
                    user.preferences.locationSharing ? "#10b981" : "#6b7280"
                  }
                />
              </View>
            </View>

            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center">
                <Ionicons name="eye-off" size={20} color="#6b7280" />
                <Text className="text-gray-700 ml-3">Anonymous Reporting</Text>
              </View>
              <View className="flex-row items-center">
                <Text className="text-gray-600 text-sm mr-2">
                  {user.preferences.anonymousReporting ? "On" : "Off"}
                </Text>
                <Ionicons
                  name={
                    user.preferences.anonymousReporting
                      ? "toggle"
                      : "toggle-outline"
                  }
                  size={24}
                  color={
                    user.preferences.anonymousReporting ? "#10b981" : "#6b7280"
                  }
                />
              </View>
            </View>
          </View>
        </View>

        {/* Actions */}
        <View className="mx-6 mt-6 mb-8 space-y-3">
          <TouchableOpacity className="bg-white border border-gray-300 p-4 rounded-lg flex-row items-center">
            <Ionicons name="help-circle" size={20} color="#6b7280" />
            <Text className="text-gray-700 font-medium ml-3">
              Help & Support
            </Text>
            <Ionicons
              name="chevron-forward"
              size={20}
              color="#6b7280"
              className="ml-auto"
            />
          </TouchableOpacity>

          <TouchableOpacity className="bg-white border border-gray-300 p-4 rounded-lg flex-row items-center">
            <Ionicons name="shield-checkmark" size={20} color="#6b7280" />
            <Text className="text-gray-700 font-medium ml-3">
              Privacy Policy
            </Text>
            <Ionicons
              name="chevron-forward"
              size={20}
              color="#6b7280"
              className="ml-auto"
            />
          </TouchableOpacity>

          <TouchableOpacity
            className="bg-red-600 p-4 rounded-lg flex-row items-center justify-center"
            onPress={logout}
          >
            <Ionicons name="log-out" size={20} color="white" />
            <Text className="text-white font-semibold ml-2">Sign Out</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}
