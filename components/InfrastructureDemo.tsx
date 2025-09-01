import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { useApp } from "../contexts/AppContext";
import { useAuth } from "../contexts/AuthContext";
import { useReportStore } from "../stores/reportStore";
import { useUIStore } from "../stores/uiStore";

export const InfrastructureDemo: React.FC = () => {
  const { user, isAuthenticated, login, logout } = useAuth();
  const { isOnline, syncStatus, forceSync } = useApp();
  const { draftReport, setDraftReport } = useReportStore();
  const { showToast, isLoading, setLoading } = useUIStore();

  const handleTestLogin = async () => {
    try {
      setLoading(true, "Logging in...");
      await login("test@example.com", "password123");
      showToast("Login successful!", "success");
    } catch (error) {
      showToast("Login failed", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleTestLogout = async () => {
    try {
      await logout();
      showToast("Logged out successfully", "success");
    } catch (error) {
      showToast("Logout failed", "error");
    }
  };

  const handleTestDraftReport = () => {
    setDraftReport({
      title: "Test Report",
      description: "This is a test report created from infrastructure demo",
      category: { main: "Roads", sub: "Potholes" },
      priority: "medium",
    });
    showToast("Draft report created", "info");
  };

  const handleTestSync = async () => {
    try {
      await forceSync();
      showToast("Sync completed", "success");
    } catch (error) {
      showToast("Sync failed", "error");
    }
  };

  return (
    <View className="p-4 bg-white">
      <Text className="text-2xl font-bold mb-4 text-center">
        Infrastructure Demo
      </Text>

      {/* Auth Status */}
      <View className="mb-4 p-3 bg-gray-100 rounded">
        <Text className="font-semibold">Authentication Status:</Text>
        <Text>Authenticated: {isAuthenticated ? "Yes" : "No"}</Text>
        {user && (
          <Text>
            User: {user.name} ({user.email})
          </Text>
        )}
      </View>

      {/* App Status */}
      <View className="mb-4 p-3 bg-gray-100 rounded">
        <Text className="font-semibold">App Status:</Text>
        <Text>Online: {isOnline ? "Yes" : "No"}</Text>
        <Text>Sync Status: {syncStatus}</Text>
        <Text>Loading: {isLoading ? "Yes" : "No"}</Text>
      </View>

      {/* Draft Report Status */}
      <View className="mb-4 p-3 bg-gray-100 rounded">
        <Text className="font-semibold">Draft Report:</Text>
        <Text>Has Draft: {draftReport ? "Yes" : "No"}</Text>
        {draftReport && <Text>Title: {draftReport.title}</Text>}
      </View>

      {/* Action Buttons */}
      <View className="space-y-2">
        {!isAuthenticated ? (
          <TouchableOpacity
            onPress={handleTestLogin}
            className="bg-blue-500 p-3 rounded"
            disabled={isLoading}
          >
            <Text className="text-white text-center font-semibold">
              Test Login
            </Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            onPress={handleTestLogout}
            className="bg-red-500 p-3 rounded"
            disabled={isLoading}
          >
            <Text className="text-white text-center font-semibold">
              Test Logout
            </Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          onPress={handleTestDraftReport}
          className="bg-green-500 p-3 rounded"
          disabled={isLoading}
        >
          <Text className="text-white text-center font-semibold">
            Create Draft Report
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleTestSync}
          className="bg-purple-500 p-3 rounded"
          disabled={isLoading || syncStatus === "syncing"}
        >
          <Text className="text-white text-center font-semibold">
            Test Sync
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};
