import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Image, ScrollView, StatusBar, Text, TouchableOpacity, View } from "react-native";
import AchievementSystem from "../../components/AchievementSystem";
import { useAuth } from "../../contexts/AuthContext";
import { useLocationStore } from "../../stores/locationStore";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { IssueReport } from "../../types";

export default function HomeScreen() {
  const { user, isAuthenticated, isGuestMode, logout } = useAuth();
  const { permissionGranted, fetchLocation, loading: locationLoading, error: locationError } = useLocationStore();
  const [stats, setStats] = useState({ reports: 0, resolved: 0, pending: 0 });

  // Check location permissions on mount to avoid issues later
  useEffect(() => {
    if (permissionGranted === null) {
      fetchLocation();
    }
  }, [permissionGranted, fetchLocation]);

  useEffect(() => {
    if (!user?.id) return;

    const reportsCollection = collection(db, "reports");
    const q = query(reportsCollection, where("reporter.userId", "==", user.id));

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      let resolved = 0;
      let pending = 0;
      const reportsCount = querySnapshot.size;

      querySnapshot.forEach((doc) => {
        const report = doc.data() as IssueReport;
        if (report.status === 'Resolved') {
          resolved++;
        } else if (report.status === 'Reported' || report.status === 'In Progress') {
          pending++;
        }
      });

      setStats({ reports: reportsCount, resolved, pending });
    });

    return () => unsubscribe();
  }, [user]);

  const handleReportIssue = () => {
    if (permissionGranted === false) {
      // If permissions are denied, prompt user or show error
      alert("Location access is required to report issues. Please enable it in settings.");
      return;
    }
    router.push("/report/create");
  };

  const handleViewReports = () => {
    router.push("/(tabs)/reports");
  };

  const handleViewNotifications = () => {
    router.push("/(tabs)/notifications");
  };

  const handleSignIn = () => {
    router.push("/(auth)/login");
  };

  return (
    <View className="flex-1 bg-slate-100">
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <View className="bg-teal-600 px-6 pb-6 pt-16 rounded-b-3xl">
        <Text className="text-3xl font-bold text-white mb-1">
          {isAuthenticated && user
            ? `Welcome, ${user.name}!`
            : "Civic Reporter"}
        </Text>
        <Text className="text-base text-teal-100">
          Your voice for a better community.
        </Text>
        {locationLoading && <Text className="text-teal-100 mt-2">Checking location access...</Text>}
        {locationError && <Text className="text-red-300 mt-2">Location error: {locationError}</Text>}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 24 }}>
        <View className="p-4">
          {/* Quick Actions Card */}
          <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm">
            <Text className="text-lg font-semibold text-slate-900 mb-4">
              Quick Actions
            </Text>
            <TouchableOpacity
              className="bg-teal-600 p-4 rounded-xl flex-row items-center justify-center mb-3 shadow-lg shadow-teal-500/40"
              onPress={handleReportIssue}
              disabled={locationLoading}
            >
              <Ionicons name="add-circle-outline" size={22} color="white" />
              <Text className="text-white font-semibold text-center ml-2 text-base">
                Report a New Issue
              </Text>
            </TouchableOpacity>

            <View className="flex-row space-x-4 gap-4">
              <TouchableOpacity
                className="flex-1 bg-slate-100 border border-slate-200 p-4 rounded-xl items-center justify-center"
                onPress={handleViewNotifications}
              >
                <Ionicons name="notifications-outline" size={24} color="#0D9488" />
                <Text className="text-slate-900 mt-2 text-sm font-medium">Notifications</Text>
              </TouchableOpacity>
              <TouchableOpacity
                className="flex-1 bg-slate-100 border border-slate-200 p-4 rounded-xl items-center justify-center"
                onPress={handleViewReports}
              >
                <Ionicons name="list-outline" size={24} color="#0D9488" />
                <Text className="text-slate-900 mt-2 text-sm font-medium">My Reports</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Community Impact Card */}
          <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm">
            <Text className="text-lg font-semibold text-slate-900 mb-4">
              Your Impact
            </Text>
            <View className="flex-row justify-around">
              <View className="items-center">
                <Text className="text-3xl font-bold text-teal-600">{stats.reports}</Text>
                <Text className="text-slate-500 text-sm mt-1">Reports</Text>
              </View>
              <View className="items-center">
                <Text className="text-3xl font-bold text-emerald-500">{stats.resolved}</Text>
                <Text className="text-slate-500 text-sm mt-1">Resolved</Text>
              </View>
              <View className="items-center">
                <Text className="text-3xl font-bold text-amber-500">{stats.pending}</Text>
                <Text className="text-slate-500 text-sm mt-1">Pending</Text>
              </View>
            </View>
          </View>

          {isAuthenticated && <AchievementSystem resolvedReports={stats.resolved} />}

          {/* Account Status Card */}
          {!isAuthenticated && (
            <View className="bg-white rounded-2xl p-4 shadow-sm">
              <Text className="text-lg font-semibold text-slate-900 mb-3">
                Join the Community
              </Text>
              <Text className="text-slate-600 mb-4 text-center">
                Sign in or create an account to track your contributions and get full access.
              </Text>
              <TouchableOpacity
                className="bg-teal-600 p-3 rounded-xl flex-row items-center justify-center"
                onPress={handleSignIn}
              >
                <Ionicons name="log-in-outline" size={20} color="white" />
                <Text className="text-white text-center font-semibold ml-2">
                  Sign In or Register
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}
