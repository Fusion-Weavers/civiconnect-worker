import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useAuth } from "../../contexts/AuthContext";

export default function HomeScreen() {
  const { user, isAuthenticated, isGuestMode, logout } = useAuth();

  const handleReportIssue = () => {
    // TODO: Navigate to report creation screen when implemented
    router.push("/report/create");
    console.log("Navigate to report creation");
  };

  const handleViewMap = () => {
    router.push("/(tabs)/map");
  };

  const handleViewReports = () => {
    router.push("/(tabs)/reports");
  };

  const handleSignIn = () => {
    router.push("/(auth)/login");
  };

  return (
    <ScrollView className="flex-1 bg-gray-50">
      <View className="flex-1 p-6">
        {/* Header */}
        <View className="mb-8 pt-4">
          <Text className="text-2xl font-bold text-gray-900 mb-2">
            {isAuthenticated && user
              ? `Welcome back, ${user.name}!`
              : isGuestMode
              ? "Welcome, Guest!"
              : "Welcome to Civic Reporter!"}
          </Text>
          <Text className="text-gray-600">
            Report civic issues and track their resolution in your community
          </Text>
        </View>

        {/* Quick Actions */}
        <View className="mb-8">
          <Text className="text-lg font-semibold text-gray-900 mb-4">
            Quick Actions
          </Text>
          <View className="space-y-3">
            <TouchableOpacity
              className="bg-blue-600 p-4 rounded-lg flex-row items-center justify-center"
              onPress={handleReportIssue}
            >
              <Ionicons name="add-circle" size={20} color="white" />
              <Text className="text-white font-semibold text-center ml-2">
                Report New Issue
              </Text>
            </TouchableOpacity>

            <View className="flex-row space-x-3">
              <TouchableOpacity
                className="flex-1 bg-white border border-gray-300 p-4 rounded-lg flex-row items-center justify-center"
                onPress={handleViewMap}
              >
                <Ionicons name="map" size={18} color="#374151" />
                <Text className="text-gray-700 font-semibold ml-2">
                  View Map
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                className="flex-1 bg-white border border-gray-300 p-4 rounded-lg flex-row items-center justify-center"
                onPress={handleViewReports}
              >
                <Ionicons name="list" size={18} color="#374151" />
                <Text className="text-gray-700 font-semibold ml-2">
                  My Reports
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Recent Activity or Stats */}
        <View className="mb-8">
          <Text className="text-lg font-semibold text-gray-900 mb-4">
            Community Impact
          </Text>
          <View className="bg-white p-4 rounded-lg border border-gray-200">
            <View className="flex-row justify-between items-center mb-3">
              <View className="items-center">
                <Text className="text-2xl font-bold text-blue-600">0</Text>
                <Text className="text-gray-600 text-sm">Your Reports</Text>
              </View>
              <View className="items-center">
                <Text className="text-2xl font-bold text-green-600">0</Text>
                <Text className="text-gray-600 text-sm">Resolved</Text>
              </View>
              <View className="items-center">
                <Text className="text-2xl font-bold text-orange-600">0</Text>
                <Text className="text-gray-600 text-sm">In Progress</Text>
              </View>
            </View>
            <Text className="text-gray-500 text-sm text-center">
              {isAuthenticated
                ? "Start reporting issues to see your impact!"
                : "Sign in to track your civic contributions"}
            </Text>
          </View>
        </View>

        {/* Account Status */}
        <View className="bg-white p-4 rounded-lg border border-gray-200">
          <Text className="text-lg font-semibold text-gray-900 mb-3">
            Account Status
          </Text>
          {isAuthenticated && user ? (
            <View>
              <View className="flex-row items-center mb-3">
                <Ionicons name="checkmark-circle" size={20} color="#10b981" />
                <Text className="text-gray-600 ml-2">
                  Signed in as {user.email || user.phone}
                </Text>
              </View>
              <TouchableOpacity
                className="bg-red-600 p-3 rounded-lg"
                onPress={logout}
              >
                <Text className="text-white text-center font-semibold">
                  Sign Out
                </Text>
              </TouchableOpacity>
            </View>
          ) : isGuestMode ? (
            <View>
              <View className="flex-row items-center mb-3">
                <Ionicons name="person-outline" size={20} color="#f59e0b" />
                <Text className="text-gray-600 ml-2">
                  Using guest mode with limited features
                </Text>
              </View>
              <TouchableOpacity
                className="bg-blue-600 p-3 rounded-lg"
                onPress={handleSignIn}
              >
                <Text className="text-white text-center font-semibold">
                  Sign In for Full Access
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View>
              <View className="flex-row items-center mb-3">
                <Ionicons name="alert-circle" size={20} color="#ef4444" />
                <Text className="text-gray-600 ml-2">
                  Not signed in - limited functionality
                </Text>
              </View>
              <TouchableOpacity
                className="bg-blue-600 p-3 rounded-lg"
                onPress={handleSignIn}
              >
                <Text className="text-white text-center font-semibold">
                  Sign In or Create Account
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </ScrollView>
  );
}
