import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { FC, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Image, Modal, ScrollView, StatusBar, Text, TouchableOpacity, View } from "react-native";
import { ActionRow } from "../../components/InfoRows";
import { LoadingScreen } from "../../components/LoadingScreen";
import { useAuth } from "../../contexts/AuthContext";
import { TaskService } from "../../lib/services/TaskService";
import { Report } from "../../types/worker-integration";

// Type Definition and Component for the Impact Stats
type PerformanceStatProps = { value: number | string; label: string; color: string; icon: string; };
const PerformanceStat: FC<PerformanceStatProps> = ({ value, label, color, icon }) => (
  <View className="items-center bg-white p-4 rounded-2xl shadow-sm flex-1 mx-1">
    <View className={`w-12 h-12 rounded-full items-center justify-center mb-2`} style={{ backgroundColor: color + '20' }}>
      <Ionicons name={icon as any} size={24} color={color} />
    </View>
    <Text className={`text-2xl font-bold ${color}`}>{value}</Text>
    <Text className="text-slate-500 text-sm mt-1 text-center">{label}</Text>
  </View>
);

interface Achievement {
  level: number;
  reports: number;
  labelKey: string;
  image: number;
}

interface BadgesModalContentProps {
  resolvedReports: number;
  achievements: Achievement[];
}

const BadgesModalContent: FC<BadgesModalContentProps> = ({ resolvedReports, achievements }) => {
  const { t } = useTranslation();
  return (
    <View>
      <Text className="text-xl font-bold text-slate-900 mb-4 text-center">{t('badgeCollectionTitle')}</Text>
      <ScrollView>
        <View className="flex-row flex-wrap justify-center gap-2">
          {achievements.map(ach => {
            const isUnlocked = resolvedReports >= ach.reports;
            return (
              <View key={ach.level} className={`items-center p-3 rounded-lg w-28 ${isUnlocked ? 'bg-emerald-50' : 'bg-slate-50'}`}>
                <Image source={ach.image} className={`w-20 h-20 mb-2 ${isUnlocked ? '' : 'opacity-20'}`} />
                <Text className="font-bold text-center text-slate-800 text-sm">{t(ach.labelKey)}</Text>
                <Text className="text-xs text-slate-500 text-center">{t('badgeTasksRequired', { count: ach.reports })}</Text>
                {isUnlocked ? <Text className="text-xs mt-1 font-bold text-emerald-600">{t('badgeUnlocked')}</Text> : null}
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
};

// Language options mapping
const languageMap: { [key: string]: string } = {
  en: "english",
  hi: "hindi",
  bn: "bengali",
};

export default function ProfileScreen() {
  const { t, i18n } = useTranslation();
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const [badgesModalVisible, setBadgesModalVisible] = useState(false);
  const [languageModalVisible, setLanguageModalVisible] = useState(false);
  type StatsType = {
    reports: number;
    tasks: number;
    resolved: number;
    active: number;
    pending: number;
    completed: number;
    highPriority: number;
    overdue: number;
  };
  const [stats, setStats] = useState<StatsType>({
    reports: 0,
    tasks: 0,
    resolved: 0,
    active: 0,
    pending: 0,
    completed: 0,
    highPriority: 0,
    overdue: 0
  });
  // ...existing code...

  const achievements: Achievement[] = [
    { level: 1, reports: 1, labelKey: 'badgeFirstTask', image: require('../../assets/images/badges/level1.png') },
    { level: 2, reports: 5, labelKey: 'badgeReliableWorker', image: require('../../assets/images/badges/level2.png') },
    { level: 3, reports: 10, labelKey: 'badgeEfficientSolver', image: require('../../assets/images/badges/level3.png') },
    { level: 4, reports: 25, labelKey: 'badgeExpertTechnician', image: require('../../assets/images/badges/level4.png') },
    { level: 5, reports: 50, labelKey: 'badgeCityGuardian', image: require('../../assets/images/badges/level5.png') },
  ];

  useEffect(() => {
    if (!user?.employeeId || !user?.uid) return;

    let isActive = true; // Flag to prevent state updates after cleanup

    // No monthly fetch needed for overall metrics

    const unsubscribe = TaskService.subscribeToTasks(user.employeeId, (tasks: Report[]) => {
      if (!isActive) return; // Don't update state if component is unmounted/logged out

      console.log('[DEBUG] TaskService.subscribeToTasks result:', tasks);
      let completed = 0;
      let active = 0;
      let pending = 0;
      let highPriority = 0;
      let overdue = 0;
      const now = new Date();
      tasks.forEach((task) => {
        if (task.status === 'Completed' || task.status === 'Verified' || task.status === 'Closed') {
          completed++;
        } else if (task.status === 'Assigned' || task.status === 'In Progress') {
          active++;
          // Check for overdue: if a due date field exists and is past
          const dueDate = (task as any).dueDate || (task as any).dueAt || (task as any).deadline;
          if (dueDate && dueDate < now) {
            overdue++;
          }
          // Check for high priority
          if (task.priority === 'High') {
            highPriority++;
          }
        } else {
          pending++;
        }
      });

      if (isActive) {
        setStats({
          reports: tasks.length,
          tasks: tasks.length,
          resolved: completed,
          active,
          pending,
          completed,
          highPriority,
          overdue
        });
      }
    });

    return () => {
      isActive = false;
      unsubscribe();
    };
  }, [user]);

  const handleSignOut = async () => {
    try {
      console.log("Starting signout process...");
      await logout();
      console.log("Logout successful, navigating to login...");
      router.replace("/(auth)/login");
    } catch (error) {
      console.error("Error during signout:", error);
      // Force navigation to login even if logout fails
      router.replace("/(auth)/login");
    }
  };

  const changeLanguage = (langCode: string) => {
    i18n.changeLanguage(langCode);
    setLanguageModalVisible(false);
  };

  if (isLoading) return <LoadingScreen message={t("loadingProfile")} />

  if (!isAuthenticated) {
    return (
      <View className="flex-1 justify-center items-center bg-slate-100 p-8">
        <Text className="text-2xl font-bold mb-4">{t("profileJoinCommunity")}</Text>
        <Text className="text-slate-600 text-center mb-8">{t("profileJoinCommunitySubtext")}</Text>
        <TouchableOpacity
          className="bg-teal-600 w-full py-4 rounded-xl flex-row items-center justify-center"
          onPress={() => router.push("/(auth)/login")}
        >
          <Ionicons name="log-in-outline" size={20} color="white" />
          <Text className="text-white font-semibold ml-2">{t("signInOrRegister")}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!user) return <LoadingScreen message={t("loadingUserData")} />

  return (
    <View className="flex-1 bg-slate-100">
      <StatusBar barStyle="light-content" />
      <View className="bg-teal-600 px-6 pb-6 pt-16 rounded-b-3xl">
        <View className="mb-6">
          <Text className="text-2xl font-bold text-white">{t('profileTitle')}</Text>
          <Text className="text-sm text-teal-100">{t('workerProfileSubtitle')}</Text>
        </View>
        <View className="flex-row items-center">
          <View className="border-4 border-teal-500 rounded-full">
            <View className="w-16 h-16 bg-teal-500 rounded-full items-center justify-center">
              <Ionicons name="person-outline" size={32} color="white" />
            </View>
          </View>
          <View className="ml-4 flex-1">
            <Text className="text-xl font-bold text-white shadow-sm">{user.name}</Text>
            <Text className="text-sm text-teal-100">{user.email}</Text>
            <View className="mt-1">
              <Text className="text-xs text-teal-200">{user.position}</Text>
              <Text className="text-xs text-teal-200">{t('workerIdLabel', { id: user.employeeId })}</Text>
            </View>
          </View>
        </View>
      </View>


      <ScrollView showsVerticalScrollIndicator={false}>


        <View className="p-6 pb-12">
          {/* Overall Performance Metrics */}
          <View className="bg-white p-4 rounded-2xl mb-6 shadow-sm">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-lg font-semibold text-slate-800">{t('performanceMetrics')}</Text>
            </View>

            <View className="flex-row justify-between mb-4">
              <PerformanceStat
                value={user.completedTasksCount ?? 0}
                label={t('tasksCompleted')}
                color="#0D9488"
                icon="checkmark-circle-outline"
              />
              <PerformanceStat
                value={user.activeTasksCount ?? 0}
                label={t('activeTasks')}
                color="#0ea5e9"
                icon="briefcase-outline"
              />
              <PerformanceStat
                value={user.completedTasksCount + user.activeTasksCount}
                label={t('totalTasks')}
                color="#10b981"
                icon="list-outline"
              />
            </View>

            <View className="border-t border-slate-100 pt-4">
              <View className="flex-row justify-between items-center mb-3">
                <Text className="text-slate-600">{t('avgCompletionTime')}</Text>
                <Text className="font-semibold text-slate-800">
                  {typeof user.averageCompletionTime === 'number'
                    ? (user.averageCompletionTime < 24
                      ? `${user.averageCompletionTime.toFixed(1)}h`
                      : `${Math.floor(user.averageCompletionTime / 24)}d ${(user.averageCompletionTime % 24).toFixed(1)}h`)
                    : '0h'}
                </Text>
              </View>
              <View className="flex-row justify-between items-center mb-3">
                <Text className="text-slate-600">{t('lastActivity')}</Text>
                <Text className="font-semibold text-slate-800">
                  {user.lastActivity ? new Date(user.lastActivity).toLocaleString() : t('unknown')}
                </Text>
              </View>
              <View className="flex-row justify-between items-center">
                <Text className="text-slate-600">{t('currentStatus')}</Text>
                <Text className="font-semibold text-slate-800">
                  {user.currentStatus ? t(user.currentStatus) : t('unknown')}
                </Text>
              </View>
            </View>
          </View>

          <View className="bg-white rounded-2xl mb-6 shadow-sm">
            <ActionRow
              icon="language-outline"
              label={t('language')}
              value={t(languageMap[i18n.language])}
              onPress={() => setLanguageModalVisible(true)}
            />
          </View>

          <View className="bg-white rounded-2xl mb-6 shadow-sm">
            <ActionRow icon="information-circle-outline" label={t('aboutUs')} onPress={() => router.push("/settings/about")} />
            <ActionRow icon="help-circle-outline" label={t('helpSupport')} onPress={() => router.push("/settings/help")} />
            <ActionRow icon="shield-checkmark-outline" label={t('privacyPolicy')} onPress={() => router.push("/settings/privacy")} />
          </View>

          <TouchableOpacity
            className="bg-white py-4 rounded-xl flex-row items-center justify-center shadow-sm"
            onPress={handleSignOut}
          >
            <Ionicons name="log-out-outline" size={20} color="#EF4444" />
            <Text className="text-red-500 font-semibold ml-2">{t('signOut')}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <Modal
        animationType="slide"
        transparent={true}
        visible={badgesModalVisible}
        onRequestClose={() => setBadgesModalVisible(false)}
      >
        <View className="flex-1 justify-center items-center bg-black/50 p-4">
          <View className="bg-white rounded-2xl p-6 w-full max-w-md">
            <BadgesModalContent resolvedReports={user.completedTasksCount} achievements={achievements} />
            <TouchableOpacity
              className="mt-6 bg-slate-100 rounded-lg py-3 items-center"
              onPress={() => setBadgesModalVisible(false)}
            >
              <Text className="text-slate-700 font-semibold">{t('close')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal
        animationType="slide"
        transparent={true}
        visible={languageModalVisible}
        onRequestClose={() => setLanguageModalVisible(false)}
      >
        <View className="flex-1 justify-end bg-black/50">
          <View className="bg-white rounded-t-2xl p-6 w-full">
            <Text className="text-xl font-bold text-slate-900 mb-4 text-center">{t('selectLanguage')}</Text>
            <TouchableOpacity onPress={() => changeLanguage('en')} className="py-4 border-b border-slate-200">
              <Text className="text-center text-lg text-slate-700">{t('english')}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => changeLanguage('hi')} className="py-4 border-b border-slate-200">
              <Text className="text-center text-lg text-slate-700">{t('hindi')}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => changeLanguage('bn')} className="py-4">
              <Text className="text-center text-lg text-slate-700">{t('bengali')}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="mt-6 bg-slate-100 rounded-lg py-3 items-center"
              onPress={() => setLanguageModalVisible(false)}
            >
              <Text className="text-slate-700 font-semibold">{t('cancel')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}
