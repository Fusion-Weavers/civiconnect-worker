import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useAuth } from "../../contexts/AuthContext";

export default function ReportsScreen() {
  const { isAuthenticated, isGuestMode } = useAuth();

  const handleSignIn = () => {
    router.push("/(auth)/login");
  };

  const handleCreateReport = () => {
    // TODO: Navigate to report creation when implemented
    console.log("Navigate to report creation");
  };

  if (!isAuthenticated && !isGuestMode) {
    return (
      <View className="flex-1 bg-gray-50">
        {/* Header */}
        <View className="bg-white border-b border-gray-200 px-6 py-4 pt-12">
          <Text className="text-xl font-bold text-gray-900">My Reports</Text>
          <Text className="text-gray-600 text-sm">
            Track your civic issue reports
          </Text>
        </View>

        {/* Sign In Prompt */}
        <View className="flex-1 justify-center items-center p-6">
          <View className="bg-white p-8 rounded-lg border border-gray-200 items-center">
            <Ionicons name="lock-closed-outline" size={64} color="#9ca3af" />
            <Text className="text-xl font-semibold text-gray-900 mt-4 mb-2">
              Sign In Required
            </Text>
            <Text className="text-gray-600 text-center mb-6">
              Sign in to view and track your reported issues
            </Text>
            <TouchableOpacity
              className="bg-blue-600 px-6 py-3 rounded-lg"
              onPress={handleSignIn}
            >
              <Text className="text-white font-semibold">Sign In</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-white border-b border-gray-200 px-6 py-4 pt-12">
        <View className="flex-row justify-between items-center">
          <View>
            <Text className="text-xl font-bold text-gray-900">My Reports</Text>
            <Text className="text-gray-600 text-sm">
              {isAuthenticated
                ? "Track your civic contributions"
                : "Guest mode - limited tracking"}
            </Text>
          </View>
          <TouchableOpacity
            className="bg-blue-600 px-4 py-2 rounded-lg"
            onPress={handleCreateReport}
          >
            <Ionicons name="add" size={20} color="white" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView className="flex-1">
        {/* Filter/Sort Controls */}
        <View className="bg-white border-b border-gray-200 px-6 py-3">
          <View className="flex-row justify-between items-center">
            <TouchableOpacity className="flex-row items-center">
              <Ionicons name="filter" size={16} color="#374151" />
              <Text className="text-gray-700 ml-1 text-sm">All Status</Text>
              <Ionicons name="chevron-down" size={16} color="#374151" />
            </TouchableOpacity>

            <TouchableOpacity className="flex-row items-center">
              <Ionicons name="swap-vertical" size={16} color="#374151" />
              <Text className="text-gray-700 ml-1 text-sm">Recent</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Empty State */}
        <View className="flex-1 justify-center items-center p-6">
          <View className="bg-white p-8 rounded-lg border border-gray-200 items-center">
            <Ionicons name="document-text-outline" size={64} color="#9ca3af" />
            <Text className="text-xl font-semibold text-gray-900 mt-4 mb-2">
              No Reports Yet
            </Text>
            <Text className="text-gray-600 text-center mb-6">
              {isAuthenticated
                ? "Start making a difference by reporting your first civic issue"
                : "Your reports will appear here once you create them"}
            </Text>

            <TouchableOpacity
              className="bg-blue-600 px-6 py-3 rounded-lg flex-row items-center"
              onPress={handleCreateReport}
            >
              <Ionicons name="add-circle" size={20} color="white" />
              <Text className="text-white font-semibold ml-2">
                Report First Issue
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Future: Report List will be rendered here */}
      </ScrollView>
    </View>
  );
}
