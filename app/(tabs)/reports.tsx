import { Ionicons } from "@expo/vector-icons";
import { router, useRootNavigationState } from "expo-router";
import React, { useState, useEffect, useMemo } from "react";
import { ScrollView, StatusBar, Text, TouchableOpacity, View, ActivityIndicator, Alert } from "react-native";
import { useAuth } from "../../contexts/AuthContext";
import { collection, query, where, onSnapshot, orderBy, doc, updateDoc } from "firebase/firestore";
import { db } from "../../lib/firebase";

// --- Type Definition ---
type Report = {
  id: string;
  title: string;
  location: string;
  status: 'Pending' | 'Resolved' | 'InProgress' | 'Archived';
  date: string;
  rawDate: Date;
};

type StatusFilter = 'All' | 'Pending' | 'InProgress' | 'Resolved' | 'Archived';

const ReportCard = ({ report }: { report: Report }) => {
  const statusColors: Record<string, string> = {
    Pending: "bg-yellow-100 text-yellow-800",
    Resolved: "bg-green-100 text-green-800",
    InProgress: "bg-blue-100 text-blue-800",
    Archived: "bg-gray-100 text-gray-800",
  };
  const statusIcons: Record<string, keyof typeof Ionicons.glyphMap> = {
    Pending: "hourglass-outline",
    Resolved: "checkmark-circle-outline",
    InProgress: "build-outline",
    Archived: "trash-outline",
  };
  const statusIconColors: Record<string, string> = {
    Pending: '#f59e0b',
    Resolved: '#10b981',
    InProgress: '#3b82f6',
    Archived: '#6b7280',
  };

  const isMock = report.id === 'mock-report-01';
  const currentStatus = report.status || 'Pending';
  const statusColorClass = statusColors[currentStatus] || 'bg-gray-200 text-gray-800';
  const statusIconName = statusIcons[currentStatus] || 'help-circle-outline';
  const statusIconColor = statusIconColors[currentStatus] || '#6b7280';
  const statusTextColor = statusColorClass.split(' ')[1] || 'text-gray-800';

  const handleMarkAsSolved = async () => {
    Alert.alert("Mark as Solved", "Are you sure you want to mark this report as solved?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Confirm",
        onPress: async () => {
          const reportRef = doc(db, "reports", report.id);
          try {
            await updateDoc(reportRef, { status: 'Resolved' });
          } catch (e) {
            console.error(e);
            Alert.alert("Error", "Could not update report status.");
          }
        },
      },
    ]);
  };

  const handleDelete = async () => {
    Alert.alert("Delete Report", "This will archive the report.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          const reportRef = doc(db, "reports", report.id);
          try {
            await updateDoc(reportRef, { status: 'Archived' });
          } catch (e) {
            console.error(e);
            Alert.alert("Error", "Could not delete report.");
          }
        },
      },
    ]);
  };

  return (
    <View className="bg-white p-4 rounded-2xl mb-4 shadow-sm">
      <TouchableOpacity onPress={() => !isMock && router.push(`/report/${report.id}`)} disabled={isMock}>
        <View className="flex-row items-start">
          <View className="flex-1">
            <Text className="text-base font-bold text-gray-800 leading-snug">{report.title}</Text>
            <Text className="text-sm text-gray-500 mt-1.5">{report.location}</Text>
          </View>
          <View className={`flex-row items-center rounded-full px-2.5 py-1 ml-2 ${statusColorClass}`}>
            <Ionicons name={statusIconName} size={12} color={statusIconColor} />
            <Text className={`text-xs font-semibold ml-1.5 ${statusTextColor}`}>{currentStatus}</Text>
          </View>
        </View>
        <View className="border-t border-gray-100 mt-3 pt-2 flex-row justify-between items-center">
          <Text className="text-xs text-gray-400">{report.date}</Text>
          {!isMock && <Ionicons name="chevron-forward" size={20} color="#94a3b8" />}
        </View>
      </TouchableOpacity>
      {/* Only show actions for active, non-mock reports */}
      {(currentStatus === 'Pending' || currentStatus === 'InProgress') && !isMock && (
        <View className="border-t border-gray-100 mt-3 pt-3 flex-row justify-end space-x-2">
          <TouchableOpacity onPress={handleMarkAsSolved} className="bg-green-100 px-3 py-1.5 rounded-lg flex-row items-center">
            <Ionicons name="checkmark-done-outline" size={16} color="green" />
            <Text className="text-green-800 font-semibold text-xs ml-1">Mark as Solved</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleDelete} className="bg-red-100 px-3 py-1.5 rounded-lg flex-row items-center">
            <Ionicons name="trash-outline" size={16} color="red" />
            <Text className="text-red-800 font-semibold text-xs ml-1">Delete</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const FilterButton = ({ label, onPress, isActive }: { label: string, onPress: () => void, isActive: boolean }) => (
  <TouchableOpacity 
    onPress={onPress} 
    className={`px-4 py-2 rounded-full ${isActive ? 'bg-blue-600' : 'bg-white'} border ${isActive ? 'border-blue-600' : 'border-gray-200'} shadow-sm`}
  >
    <Text className={`font-semibold text-sm ${isActive ? 'text-white' : 'text-gray-700'}`}>{label}</Text>
  </TouchableOpacity>
);

export default function ReportsScreen() {
  const { isAuthenticated, isGuestMode, user } = useAuth();
  const [allReports, setAllReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<StatusFilter>('All');
  
  const navigationState = useRootNavigationState();

  useEffect(() => {
    if (!navigationState?.key || !user?.id) {
      return;
    }
    setLoading(true);
    const reportsCollection = collection(db, "reports");
    const q = query(reportsCollection, where("userId", "==", user.id), orderBy("createdAt", "desc"));
    
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      setError(null);

      if (querySnapshot.empty) {
        const mockReport: Report = {
            id: 'mock-report-01',
            title: 'Welcome! Ready to make a difference?',
            location: 'Tap the + button to submit your first report.',
            status: 'Pending',
            date: new Date().toLocaleDateString(),
            rawDate: new Date(),
        };
        setAllReports([mockReport]);
      } else {
        const reportsData: Report[] = querySnapshot.docs.map(doc => {
          const data = doc.data();
          const createdAt = data.createdAt?.toDate() ?? new Date();
          return {
            id: doc.id,
            title: String(data.title || 'Untitled Report'),
            location: String(data.location?.address || 'No address provided'),
            status: data.status || 'Pending',
            date: createdAt.toLocaleDateString(),
            rawDate: createdAt,
          };
        });
        setAllReports(reportsData);
      }
      setLoading(false);
    }, (err) => {
        console.error("Error fetching reports: ", err);
        setError("Could not load reports. A database index is likely required. Please check the developer console for an error message containing a link to create the index.");
        setLoading(false);
    });

    return () => unsubscribe();
  }, [user, navigationState?.key]);

  const reportsToDisplay = useMemo(() => {
    const filtered = activeFilter === 'All'
      ? allReports
      : allReports.filter(r => r.status === activeFilter);

    return filtered.sort((a, b) => b.rawDate.getTime() - a.rawDate.getTime());
  }, [allReports, activeFilter]);

  const handleSignIn = () => router.push("/(auth)/login");
  const handleCreateReport = () => router.push("/report/create");

  const filterOptions: StatusFilter[] = ['All', 'Pending', 'InProgress', 'Resolved', 'Archived'];

  if (!navigationState?.key) {
    return null; // Prevent rendering until navigation is ready
  }

  if (!isAuthenticated && !isGuestMode) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-100 p-8">
        <StatusBar barStyle="dark-content" />
        <View className="bg-white p-8 rounded-2xl items-center w-full shadow-md">
          <Ionicons name="lock-closed-outline" size={54} color="#475569" />
          <Text className="text-xl font-bold text-gray-800 mt-4 mb-2">Sign In Required</Text>
          <Text className="text-gray-600 text-center mb-6">Please sign in to view and manage your reports.</Text>
          <TouchableOpacity className="bg-blue-600 px-8 py-3 rounded-xl flex-row items-center" onPress={handleSignIn}>
            <Ionicons name="log-in-outline" size={20} color="white" />
            <Text className="text-white font-semibold ml-2">Sign In</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-50">
      <StatusBar barStyle="dark-content" />
      <View className="bg-white px-6 pb-4 pt-16 border-b border-gray-200">
        <View className="flex-row justify-between items-center">
            <Text className="text-2xl font-bold text-gray-900">My Reports</Text>
            <TouchableOpacity className="bg-blue-600 p-2.5 rounded-full" onPress={handleCreateReport}>
              <Ionicons name="add" size={22} color="white" />
            </TouchableOpacity>
        </View>
      </View>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 24 }}>
        <View className="p-6">
          <View className="mb-6">
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingVertical: 4, gap: 8}}>
              {filterOptions.map(option => (
                <FilterButton 
                  key={option}
                  label={option}
                  onPress={() => setActiveFilter(option)}
                  isActive={activeFilter === option}
                />
              ))}
            </ScrollView>
          </View>
          
          {error ? (
            <View className="bg-red-100 p-4 rounded-lg">
              <Text className="text-red-700 font-semibold">Error</Text>
              <Text className="text-red-600 mt-1">{error}</Text>
            </View>
          ) : loading ? (
            <View className="items-center justify-center pt-16">
              <ActivityIndicator size="large" color="#3b82f6" />
              <Text className="text-gray-500 mt-4">Loading reports...</Text>
            </View>
          ) : reportsToDisplay.length === 0 ? (
            // This case should now only be hit if all reports are filtered out
            <View className="bg-white p-8 rounded-2xl items-center mt-4 shadow-sm">
              <Ionicons name="document-text-outline" size={54} color="#9ca3af" />
              <Text className="text-xl font-bold text-gray-800 mt-4 mb-2">No Reports Found</Text>
              <Text className="text-gray-600 text-center mb-6">
                There are no reports matching the "{activeFilter}" filter.
              </Text>
            </View>
          ) : (
            reportsToDisplay.map(report => <ReportCard key={report.id} report={report} />)
          )}
        </View>
      </ScrollView>
    </View>
  );
}