import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { collection, onSnapshot, orderBy, query, where } from "firebase/firestore";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, StatusBar, Text, TouchableOpacity, View } from "react-native";
import CustomAlert from "../../components/CustomAlert";
import { TASK_STATUSES } from "../../constants";
import { useAuth } from "../../contexts/AuthContext";
import { db } from "../../lib/firebase";
import { FirebaseDebugService } from "../../lib/services/FirebaseDebugService";
import { useLocationStore } from "../../stores/locationStore";
import { IssueReport } from "../../types";

export default function DashboardScreen() {
  const { t } = useTranslation();
  const { user, isAuthenticated } = useAuth();
  const { fetchLocation, loading: locationLoading, error: locationError } = useLocationStore();
  const [stats, setStats] = useState({
    tasks: 0,
    completed: 0,
    active: 0,
    pending: 0,
    rejected: 0,
    highPriority: 0,
    overdue: 0
  });
  const [recentTasks, setRecentTasks] = useState<IssueReport[]>([]);
  const [isAlertVisible, setAlertVisible] = useState(false);

  console.log('Dashboard render:', { user: user ? 'exists' : 'null', isAuthenticated });

  // Early return if user is not available
  if (!user || !isAuthenticated) {
    console.log('Dashboard: No user or not authenticated');
    return (
      <View className="flex-1 justify-center items-center bg-gray-100">
        <Text className="text-gray-600">Loading user data...</Text>
      </View>
    );
  }

  useEffect(() => {
    if (!user?.employeeId) return;

    let isActive = true; // Flag to prevent state updates after cleanup

    console.log('Dashboard: Starting Firebase queries for user:', user.employeeId);

    // Debug Firebase data
    FirebaseDebugService.debugFirestoreData(user.employeeId);
    FirebaseDebugService.debugPerformanceService(user.employeeId);

    const reportsCollection = collection(db, "reports");
    // Fixed query - use assignedTo directly, not assignedTo.workerId
    const q = query(reportsCollection, where("assignedTo", "==", user.employeeId), orderBy("createdAt", "desc"));

    console.log('Dashboard: Setting up real-time listener...');

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      if (!isActive) return; // Don't update state if component is unmounted/logged out

      console.log('Dashboard: Firebase snapshot received, size:', querySnapshot.size);
      let completed = 0;
      let active = 0;
      let pending = 0;
      let rejected = 0;
      let highPriority = 0;
      let overdue = 0;
      const tasks: IssueReport[] = [];

      querySnapshot.forEach((doc) => {
        const data = doc.data();
        console.log('Dashboard: Processing document:', doc.id, data);

        const report = data as IssueReport;
        const taskStatus = (report.status as any) || 'pending';

        if (taskStatus === 'completed' || report.status === 'Resolved' || report.status === 'Closed') {
          completed++;
        } else if (taskStatus === 'active' || report.status === 'In Progress') {
          active++;
        } else if (taskStatus === 'pending' || report.status === 'Reported') {
          pending++;
        } else if (taskStatus === 'rejected') {
          rejected++;
        }

        // Only count alerts for non-verified tasks
        const isVerified = report.status.toLowerCase() === 'verified';
        if (!isVerified) {
          // Check priority
          if (report.priority === 'High' || report.priority === 'Critical') {
            highPriority++;
          }

          // Check if overdue (simplified - tasks older than 7 days)
          const createdDate = new Date(report.createdAt);
          const sevenDaysAgo = new Date();
          sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
          if (createdDate < sevenDaysAgo && (taskStatus === 'pending' || taskStatus === 'active')) {
            overdue++;
          }
        }

        tasks.push(report);
      });

      if (isActive) {
        setStats({
          tasks: querySnapshot.size,
          completed,
          active,
          pending,
          rejected,
          highPriority,
          overdue
        });
        setRecentTasks(tasks.slice(0, 3)); // Show only 3 most recent tasks
      }
    });

    return () => {
      isActive = false;
      unsubscribe();
    };
  }, [user]);

  const handleViewAssignedTasks = () => {
    router.push("/(tabs)/tasks");
  };

  const handleViewNotifications = () => {
    router.push("/(tabs)/notifications");
  };

  const handleViewTask = (taskId: string) => {
    router.push(`/report/${taskId}`);
  };

  const handleSignIn = () => {
    router.push("/(auth)/login");
  };

  const getStatusColor = (status: string) => {
    const statusKey = status.toLowerCase() as keyof typeof TASK_STATUSES;
    return TASK_STATUSES[statusKey]?.color || '#64748b';
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'Critical': return '#dc2626';
      case 'High': return '#ea580c';
      case 'Medium': return '#ca8a04';
      case 'Low': return '#16a34a';
      default: return '#64748b';
    }
  };

  return (
    <View className="flex-1 bg-slate-100">
      <StatusBar barStyle="light-content" />

      <View className="bg-teal-600 px-6 pb-6 pt-16 rounded-b-3xl">
        <Text className="text-3xl font-bold text-white mb-1">
          {isAuthenticated && user
            ? t("dashboardWelcomeUser", { name: user.name })
            : t("dashboardAppName")}
        </Text>
        <Text className="text-base text-teal-100">
          {t("dashboardSubtitle")}
        </Text>
        {locationLoading ? <Text className="text-teal-100 mt-2">{t("dashboardCheckingLocation")}</Text> : null}
        {locationError ? <Text className="text-red-300 mt-2">{t("dashboardLocationError", { error: locationError })}</Text> : null}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 24 }}>
        <View className="p-4">
          {/* Quick Actions */}
          <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm">
            <Text className="text-lg font-semibold text-slate-900 mb-4">
              {t("dashboardQuickActions")}
            </Text>
            <TouchableOpacity
              className="bg-teal-600 p-4 rounded-xl flex-row items-center justify-center mb-3 shadow-lg shadow-teal-500/40"
              onPress={handleViewAssignedTasks}
            >
              <Ionicons name="list-outline" size={22} color="white" />
              <Text className="text-white font-semibold text-center ml-2 text-base">
                {t("dashboardViewAssignedTasks")}
              </Text>
            </TouchableOpacity>

            <View className="flex-row space-x-4 gap-4">
              <TouchableOpacity
                className="flex-1 bg-slate-100 border border-slate-200 p-4 rounded-xl items-center justify-center"
                onPress={handleViewNotifications}
              >
                <Ionicons name="notifications-outline" size={24} color="#0D9488" />
                <Text className="text-slate-900 mt-2 text-sm font-medium">{t("dashboardNotifications")}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                className="flex-1 bg-slate-100 border border-slate-200 p-4 rounded-xl items-center justify-center"
                onPress={() => router.push("/(tabs)/profile")}
              >
                <Ionicons name="person-outline" size={24} color="#0D9488" />
                <Text className="text-slate-900 mt-2 text-sm font-medium">{t("dashboardMyProfile")}</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Task Overview Stats - now shows overall worker metrics */}
          <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm">
            <Text className="text-lg font-semibold text-slate-900 mb-4">
              {t("dashboardTaskOverview")}
            </Text>
            <View className="flex-row justify-between mb-4">
              <View className="items-center flex-1">
                <Text className="text-2xl font-bold text-teal-600">{user.completedTasksCount + user.activeTasksCount}</Text>
                <Text className="text-slate-500 text-xs mt-1">{t("dashboardTotalTasks")}</Text>
              </View>
              <View className="items-center flex-1">
                <Text className="text-2xl font-bold text-emerald-500">{user.activeTasksCount}</Text>
                <Text className="text-slate-500 text-xs mt-1">{t("dashboardTasksActive")}</Text>
              </View>
              <View className="items-center flex-1">
                <Text className="text-2xl font-bold text-amber-500">{stats.pending}</Text>
                <Text className="text-slate-500 text-xs mt-1">{t("dashboardTasksPending")}</Text>
              </View>
              <View className="items-center flex-1">
                <Text className="text-2xl font-bold text-slate-500">{user.completedTasksCount}</Text>
                <Text className="text-slate-500 text-xs mt-1">{t("dashboardTasksCompleted")}</Text>
              </View>
            </View>

            {/* Priority and Overdue Alerts */}
            {(stats.highPriority > 0 || stats.overdue > 0) && (
              <View className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                <View className="flex-row items-center mb-2">
                  <Ionicons name="warning-outline" size={20} color="#f59e0b" />
                  <Text className="text-amber-800 font-semibold ml-2">{t("dashboardAlerts")}</Text>
                </View>
                {stats.highPriority > 0 && (
                  <Text className="text-amber-700 text-sm">
                    {stats.highPriority} {t("dashboardHighPriorityTasks")}
                  </Text>
                )}
                {stats.overdue > 0 && (
                  <Text className="text-amber-700 text-sm">
                    {stats.overdue} {t("dashboardOverdueTasks")}
                  </Text>
                )}
              </View>
            )}
          </View>

          {/* Recent Tasks */}
          {recentTasks.length > 0 && (
            <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm">
              <Text className="text-lg font-semibold text-slate-900 mb-4">
                {t("dashboardRecentTasks")}
              </Text>
              {recentTasks.map((task) => (
                <TouchableOpacity
                  key={task.id}
                  className="flex-row items-center p-3 border border-slate-100 rounded-lg mb-2"
                  onPress={() => handleViewTask(task.id)}
                >
                  <View className="flex-1">
                    <Text className="text-sm font-semibold text-slate-800" numberOfLines={1}>
                      #{task.id} {task.title}
                    </Text>
                    <Text className="text-xs text-slate-500 mt-1">{task.location.address}</Text>
                  </View>
                  <View className="flex-row items-center ml-2">
                    <View
                      className="w-2 h-2 rounded-full mr-2"
                      style={{ backgroundColor: getPriorityColor(task.priority) }}
                    />
                    <View
                      className="px-2 py-1 rounded-full"
                      style={{ backgroundColor: getStatusColor(task.status) }}
                    >
                      <Text className="text-xs text-white font-medium">
                        {task.status}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}


          {!isAuthenticated ? (
            <View className="bg-white rounded-2xl p-4 shadow-sm">
              <Text className="text-lg font-semibold text-slate-900 mb-3">
                {t("dashboardJoinAsWorker")}
              </Text>
              <Text className="text-slate-600 mb-4 text-center">
                {t("dashboardJoinAsWorkerSubtext")}
              </Text>
              <TouchableOpacity
                className="bg-teal-600 p-3 rounded-xl flex-row items-center justify-center"
                onPress={handleSignIn}
              >
                <Ionicons name="log-in-outline" size={20} color="white" />
                <Text className="text-white text-center font-semibold ml-2">
                  {t("dashboardSignInOrRegister")}
                </Text>
              </TouchableOpacity>
            </View>
          ) : null}
        </View>
      </ScrollView>
      <CustomAlert
        visible={isAlertVisible}
        onClose={() => setAlertVisible(false)}
        message={t("alertLocationRequired")}
      />
    </View>
  );
}