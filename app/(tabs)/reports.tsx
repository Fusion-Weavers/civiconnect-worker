import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState, useEffect } from "react";
import { ScrollView, StatusBar, Text, TouchableOpacity, View, ActivityIndicator } from "react-native";
import { useAuth } from "../../contexts/AuthContext";
import { collection, query, where, onSnapshot, orderBy } from "firebase/firestore";
import { db } from "../../lib/firebase";

// --- Type Definition ---
// Defines the structure for a single report object
type Report = {
  id: string;
  title: string;
  location: string;
  status: 'Pending' | 'Resolved' | 'InProgress'; // Use a union type for specific statuses
  date: string;
};

// --- A reusable component for displaying a single report ---
// Type the props for the ReportCard component
const ReportCard = ({ report }: { report: Report }) => {
  const statusColors: Record<Report['status'], string> = {
    Pending: "bg-yellow-100 text-yellow-800",
    Resolved: "bg-green-100 text-green-800",
    InProgress: "bg-blue-100 text-blue-800",
  };
  const statusIcons: Record<Report['status'], keyof typeof Ionicons.glyphMap> = {
    Pending: "hourglass-outline",
    Resolved: "checkmark-circle-outline",
    InProgress: "build-outline",
  };

  return (
    <TouchableOpacity 
      onPress={() => router.push(`/report/${report.id}`)}
      className="bg-white p-4 rounded-2xl mb-4 shadow-sm"
    >
      <View className="flex-row items-start">
        <View className="flex-1">
          <Text className="text-base font-bold text-gray-800 leading-snug">{report.title}</Text>
          <Text className="text-sm text-gray-500 mt-1.5">{report.location}</Text>
        </View>
        <View 
          className={`flex-row items-center rounded-full px-2.5 py-1 ml-2 ${statusColors[report.status]}`}
        >
          <Ionicons name={statusIcons[report.status]} size={12} color={statusColors[report.status].split(' ')[1].replace('text-', 'border-')} />
          <Text className={`text-xs font-semibold ml-1.5 ${statusColors[report.status].split(' ')[1]}`}>{report.status}</Text>
        </View>
      </View>
      <View className="border-t border-gray-100 mt-3 pt-2 flex-row justify-between items-center">
        <Text className="text-xs text-gray-400">{report.date}</Text>
        <Ionicons name="chevron-forward" size={20} color="#94a3b8" />
      </View>
    </TouchableOpacity>
  );
};

export default function ReportsScreen() {
  const { isAuthenticated, isGuestMode, user } = useAuth();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) {
      setReports([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const reportsCollection = collection(db, "reports");
    const q = query(reportsCollection, where("userId", "==", user.id), orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const reportsData: Report[] = querySnapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          title: data.title,
          location: data.location?.address || 'No address provided',
          status: data.status || 'Pending',
          date: data.createdAt?.toDate().toLocaleDateString() ?? new Date().toLocaleDateString(),
        };
      });
      
      setReports(reportsData);
      setLoading(false);
    }, (error) => {
        console.error("Error fetching reports: ", error);
        setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const handleSignIn = () => router.push("/(auth)/login");
  const handleCreateReport = () => router.push("/report/create");

  // 1. Logged Out State
  if (!isAuthenticated && !isGuestMode) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-100 p-8">
        <StatusBar barStyle="dark-content" />
        <View className="bg-white p-8 rounded-2xl items-center w-full shadow-md">
          <Ionicons name="lock-closed-outline" size={54} color="#475569" />
          <Text className="text-xl font-bold text-gray-800 mt-4 mb-2">
            Sign In Required
          </Text>
          <Text className="text-gray-600 text-center mb-6">
            Please sign in to view and manage your reports.
          </Text>
          <TouchableOpacity
            className="bg-blue-600 px-8 py-3 rounded-xl flex-row items-center"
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
    <View className="flex-1 bg-gray-50">
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View className="bg-white px-6 pb-4 pt-16 border-b border-gray-200">
        <View className="flex-row justify-between items-center">
            <Text className="text-2xl font-bold text-gray-900">My Reports</Text>
            <TouchableOpacity 
              className="bg-blue-600 p-2.5 rounded-full"
              onPress={handleCreateReport}
            >
              <Ionicons name="add" size={22} color="white" />
            </TouchableOpacity>
        </View>
      </View>
      
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 24 }}>
        <View className="p-6">
          
          {/* Filter/Sort Controls */}
          <View className="bg-white p-2 rounded-xl flex-row justify-around items-center mb-6 shadow-sm">
            <TouchableOpacity className="flex-row items-center px-4 py-2">
              <Ionicons name="filter-outline" size={18} color="#475569" />
              <Text className="text-gray-600 font-medium ml-2">All Statuses</Text>
            </TouchableOpacity>
            <TouchableOpacity className="flex-row items-center px-4 py-2">
              <Ionicons name="swap-vertical-outline" size={18} color="#475569" />
              <Text className="text-gray-600 font-medium ml-2">Most Recent</Text>
            </TouchableOpacity>
          </View>

          {/* Conditional Content: Loading, Empty State or Report List */}
          {loading ? (
            <View className="items-center justify-center pt-16">
              <ActivityIndicator size="large" color="#3b82f6" />
              <Text className="text-gray-500 mt-4">Loading reports...</Text>
            </View>
          ) : reports.length === 0 ? (
            <View className="bg-white p-8 rounded-2xl items-center mt-4 shadow-sm">
              <Ionicons name="document-text-outline" size={54} color="#9ca3af" />
              <Text className="text-xl font-bold text-gray-800 mt-4 mb-2">
                No Reports Yet
              </Text>
              <Text className="text-gray-600 text-center mb-6">
                Your submitted reports will appear here.
              </Text>
              <TouchableOpacity
                className="bg-blue-600 px-6 py-3 rounded-xl flex-row items-center"
                onPress={handleCreateReport}
              >
                <Ionicons name="add-circle-outline" size={20} color="white" />
                <Text className="text-white font-semibold ml-2">
                  Report Your First Issue
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            reports.map(report => <ReportCard key={report.id} report={report} />)
          )}
        </View>
      </ScrollView>
    </View>
  );
}
