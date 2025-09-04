import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import { ScrollView, Text, TouchableOpacity, View, StatusBar } from "react-native";
import { useAuth } from "../../contexts/AuthContext";

// --- Type Definition ---
// Defines the structure for a single report object
type Report = {
  id: string;
  title: string;
  location: string;
  status: 'Pending' | 'Resolved' | 'InProgress'; // Use a union type for specific statuses
  date: string;
};

// --- Mock Data ---
// Explicitly type the array as an array of Reports
const mockReports: Report[] = [];

// --- A reusable component for displaying a single report ---
// Type the props for the ReportCard component
const ReportCard = ({ report }: { report: Report }) => {
  const statusColors: Record<Report['status'], string> = {
    Pending: "bg-amber-100 text-amber-800",
    Resolved: "bg-emerald-100 text-emerald-800",
    InProgress: "bg-sky-100 text-sky-800",
  };
  return (
    <TouchableOpacity className="bg-white/90 p-4 rounded-2xl mb-3 flex-row items-center">
      <View className="flex-1">
        <Text className="text-base font-bold text-slate-800">{report.title}</Text>
        <Text className="text-sm text-slate-500 mt-1">{report.location}</Text>
        <View className={`rounded-full px-2 py-1 mt-2 self-start ${statusColors[report.status]}`}>
          <Text className="text-xs font-semibold">{report.status}</Text>
        </View>
      </View>
      <Ionicons name="chevron-forward" size={24} color="#94a3b8" />
    </TouchableOpacity>
  );
};

export default function ReportsScreen() {
  const { isAuthenticated, isGuestMode } = useAuth();

  const handleSignIn = () => router.push("/(auth)/login");
  const handleCreateReport = () => router.push("/report/create");

  // 1. Logged Out State
  if (!isAuthenticated && !isGuestMode) {
    return (
      <View className="flex-1 justify-center items-center bg-[#C0D6FB] p-8">
        <StatusBar barStyle="dark-content" />
        <View className="bg-white/80 p-8 rounded-2xl items-center w-full">
          <Ionicons name="lock-closed-outline" size={54} color="#D2812F" />
          <Text className="text-xl font-bold text-slate-800 mt-4 mb-2">
            Sign In Required
          </Text>
          <Text className="text-slate-600 text-center mb-6">
            Please sign in to view and manage your reports.
          </Text>
          <TouchableOpacity
            className="bg-[#D2812F] px-8 py-3 rounded-xl flex-row items-center"
            onPress={handleSignIn}
          >
            <Ionicons name="log-in-outline" size={20} color="white" />
            <Text className="text-white font-semibold ml-2">Sign In</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // 2. Logged In / Guest Mode State
  return (
    <View className="flex-1 bg-[#C0D6FB]">
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <View className="bg-[#D2812F] px-6 pb-6 pt-16 rounded-b-3xl flex-row justify-between items-center">
        <View>
          <Text className="text-2xl font-bold text-white/90">My Reports</Text>
          <Text className="text-sm text-white/70">
            {isAuthenticated ? "Track your civic contributions" : "Guest mode"}
          </Text>
        </View>
        <TouchableOpacity 
          className="bg-white/20 p-3 rounded-full"
          onPress={handleCreateReport}
        >
          <Ionicons name="add-outline" size={24} color="white" />
        </TouchableOpacity>
      </View>
      
      <ScrollView showsVerticalScrollIndicator={false}>
        <View className="p-6">
          
          {/* Filter/Sort Controls */}
          <View className="bg-white/80 p-2 rounded-xl flex-row justify-around items-center mb-6">
            <TouchableOpacity className="flex-row items-center px-4 py-2">
              <Ionicons name="filter-outline" size={18} color="#475569" />
              <Text className="text-slate-600 font-medium ml-2">All Statuses</Text>
            </TouchableOpacity>
            <TouchableOpacity className="flex-row items-center px-4 py-2">
              <Ionicons name="swap-vertical-outline" size={18} color="#475569" />
              <Text className="text-slate-600 font-medium ml-2">Most Recent</Text>
            </TouchableOpacity>
          </View>

          {/* Conditional Content: Empty State or Report List */}
          {mockReports.length === 0 ? (
            <View className="bg-white/80 p-8 rounded-2xl items-center mt-4">
              <Ionicons name="document-text-outline" size={54} color="#D2812F" />
              <Text className="text-xl font-bold text-slate-800 mt-4 mb-2">
                No Reports Yet
              </Text>
              <Text className="text-slate-600 text-center mb-6">
                Your submitted reports will appear here.
              </Text>
              <TouchableOpacity
                className="bg-[#D2812F] px-6 py-3 rounded-xl flex-row items-center"
                onPress={handleCreateReport}
              >
                <Ionicons name="add-circle-outline" size={20} color="white" />
                <Text className="text-white font-semibold ml-2">
                  Report Your First Issue
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            mockReports.map(report => <ReportCard key={report.id} report={report} />)
          )}
        </View>
      </ScrollView>
    </View>
  );
}