import { collection, onSnapshot, orderBy, query, where } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, FlatList, ScrollView, StatusBar, Text, TouchableOpacity, View } from "react-native";
import { useAuth } from "../../contexts/AuthContext";
import { db } from "../../lib/firebase";
import { EventLog, IssueReport } from "../../types";

type NotificationItem = EventLog & {
  reportId: string;
  type: 'task_assigned' | 'task_updated' | 'task_due_soon' | 'task_overdue' | 'admin_message' | 'priority_changed';
  priority?: 'low' | 'medium' | 'high' | 'urgent';
};

const NotificationCard = ({ item }: { item: NotificationItem }) => {
  const { t } = useTranslation();

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'task_assigned': return 'person-add-outline';
      case 'task_updated': return 'refresh-outline';
      case 'task_due_soon': return 'time-outline';
      case 'task_overdue': return 'alert-circle-outline';
      case 'admin_message': return 'megaphone-outline';
      case 'priority_changed': return 'flag-outline';
      default: return 'notifications-outline';
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'task_assigned': return '#0d9488'; // teal
      case 'task_updated': return '#3b82f6'; // blue
      case 'task_due_soon': return '#f59e0b'; // amber
      case 'task_overdue': return '#dc2626'; // red
      case 'admin_message': return '#7c3aed'; // violet
      case 'priority_changed': return '#ea580c'; // orange
      default: return '#64748b'; // slate
    }
  };

  const getPriorityBadge = (priority?: string) => {
    if (!priority || priority === 'low') return null;

    const colors = {
      medium: 'bg-blue-100 text-blue-800',
      high: 'bg-orange-100 text-orange-800',
      urgent: 'bg-red-100 text-red-800',
    };

    return (
      <View className={`px-2 py-1 rounded-full ml-2 ${colors[priority as keyof typeof colors] || 'bg-slate-100 text-slate-800'}`}>
        <Text className="text-xs font-semibold">{priority?.toUpperCase()}</Text>
      </View>
    );
  };

  const formatTimeAgo = (timestamp: string) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInMinutes = Math.floor((now.getTime() - time.getTime()) / (1000 * 60));

    if (diffInMinutes < 1) return t('justNow');
    if (diffInMinutes < 60) return t('minutesAgo', { count: diffInMinutes });

    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return t('hoursAgo', { count: diffInHours });

    const diffInDays = Math.floor(diffInHours / 24);
    return t('daysAgo', { count: diffInDays });
  };

  return (
    <View className="bg-white p-4 rounded-2xl mb-4 shadow-sm">
      <View className="flex-row items-start">
        <View
          className="w-10 h-10 rounded-full items-center justify-center mr-3"
          style={{ backgroundColor: getNotificationColor(item.type) + '20' }}
        >
          <Text style={{ color: getNotificationColor(item.type) }}>
            {getNotificationIcon(item.type)}
          </Text>
        </View>
        <View className="flex-1">
          <View className="flex-row items-center justify-between mb-1">
            <Text className="text-sm font-semibold text-slate-800">
              {t("notificationUpdateOnReport", { reportId: item.reportId })}
            </Text>
            {getPriorityBadge(item.priority)}
          </View>
          <Text className="text-sm text-slate-700 mb-2">{item.description}</Text>
          <Text className="text-xs text-slate-500">
            {formatTimeAgo(item.timestamp)}
          </Text>
        </View>
      </View>
    </View>
  );
};

const FilterButton = ({ label, onPress, isActive }: { label: string, onPress: () => void, isActive: boolean }) => (
  <TouchableOpacity
    onPress={onPress}
    className={`px-4 py-2 rounded-full mr-2 ${isActive ? 'bg-teal-600' : 'bg-slate-100'} border ${isActive ? 'border-teal-600' : 'border-slate-200'}`}
  >
    <Text className={`font-semibold text-sm ${isActive ? 'text-white' : 'text-slate-700'}`}>{label}</Text>
  </TouchableOpacity>
);

export default function NotificationsScreen() {
  const { t } = useTranslation();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [filteredNotifications, setFilteredNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<'all' | 'tasks' | 'admin'>('all');
  const { user } = useAuth();

  useEffect(() => {
    if (!user) {
      setNotifications([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const reportsCollection = collection(db, "reports");
    const q = query(
      reportsCollection,
      where("assignedTo.workerId", "==", user.employeeId),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(
      q,
      (querySnapshot) => {
        try {
          const reports = querySnapshot.docs.map(
            (doc) => doc.data() as IssueReport
          );
          const allNotifications: NotificationItem[] = [];

          reports.forEach((report: IssueReport) => {
            if (report.eventLog) {
              const reportEvents = report.eventLog.map((event) => ({
                ...event,
                reportId: report.id,
                type: 'task_updated' as const,
                priority: report.priority === 'High' || report.priority === 'Critical' ? 'high' as const : 'low' as const,
              }));
              allNotifications.push(...reportEvents);
            }

            // Add task assignment notification if recently assigned
            const assignedAt = report.assignedTo?.assignedAt;
            if (assignedAt) {
              const daysSinceAssigned = (new Date().getTime() - new Date(assignedAt).getTime()) / (1000 * 60 * 60 * 24);
              if (daysSinceAssigned < 7) { // Show assignments from last 7 days
                allNotifications.push({
                  id: `assigned-${report.id}`,
                  timestamp: assignedAt.toISOString(),
                  description: t('notificationTaskAssigned', { taskId: report.id }),
                  reportId: report.id,
                  type: 'task_assigned',
                  priority: report.priority === 'High' || report.priority === 'Critical' ? 'high' : 'medium',
                });
              }
            }

            // Add due soon/overdue notifications
            const createdDate = new Date(report.createdAt);
            const now = new Date();
            const daysOld = (now.getTime() - createdDate.getTime()) / (1000 * 60 * 60 * 24);

            if (daysOld > 5 && daysOld < 8 && (report.status === 'pending' || report.status === 'active')) {
              allNotifications.push({
                id: `due-soon-${report.id}`,
                timestamp: now.toISOString(),
                description: t('notificationTaskDueSoon', { taskId: report.id }),
                reportId: report.id,
                type: 'task_due_soon',
                priority: 'medium',
              });
            } else if (daysOld >= 8 && (report.status === 'pending' || report.status === 'active')) {
              allNotifications.push({
                id: `overdue-${report.id}`,
                timestamp: now.toISOString(),
                description: t('notificationTaskOverdue', { taskId: report.id }),
                reportId: report.id,
                type: 'task_overdue',
                priority: 'urgent',
              });
            }
          });

          // Sort by timestamp (most recent first)
          allNotifications.sort(
            (a, b) =>
              new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
          );

          setNotifications(allNotifications);
        } catch (error) {
          console.error("Failed to process notifications:", error);
        } finally {
          setLoading(false);
        }
      },
      (error) => {
        console.error("Failed to fetch notifications:", error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user, t]);

  useEffect(() => {
    let filtered = notifications;

    if (activeFilter === 'tasks') {
      filtered = notifications.filter(n =>
        ['task_assigned', 'task_updated', 'task_due_soon', 'task_overdue', 'priority_changed'].includes(n.type)
      );
    } else if (activeFilter === 'admin') {
      filtered = notifications.filter(n => n.type === 'admin_message');
    }

    setFilteredNotifications(filtered);
  }, [notifications, activeFilter]);

  const filterOptions = [
    { key: 'all', label: t('notificationsFilterAll') },
    { key: 'tasks', label: t('notificationsFilterTasks') },
    { key: 'admin', label: t('notificationsFilterAdmin') },
  ] as const;

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-slate-100">
        <ActivityIndicator size="large" color="#0D9488" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-slate-100">
      <StatusBar barStyle="light-content" />
      <View className="bg-teal-600 px-6 pb-8 pt-16 rounded-b-3xl">
        <Text className="text-3xl font-bold text-white">
          {t("notificationsTitle")}
        </Text>
        <Text className="text-base text-teal-100 mt-1">
          {t("notificationsSubtitle")}
        </Text>
      </View>

      {/* Filter Buttons */}
      <View className="px-6 py-4">
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {filterOptions.map(option => (
            <FilterButton
              key={option.key}
              label={option.label}
              onPress={() => setActiveFilter(option.key)}
              isActive={activeFilter === option.key}
            />
          ))}
        </ScrollView>
      </View>

      <View className="px-6 pb-6">
        <FlatList
          data={filteredNotifications}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <NotificationCard item={item} />}
          ListEmptyComponent={
            <View className="bg-white p-8 rounded-2xl items-center mt-4 shadow-sm">
              <Text className="text-center text-slate-500 mt-4">
                {t("noNotifications")}
              </Text>
              <Text className="text-center text-slate-400 text-sm mt-2">
                {activeFilter === 'all'
                  ? t("noNotificationsDescription")
                  : t("noNotificationsForFilter", { filter: filterOptions.find(f => f.key === activeFilter)?.label })
                }
              </Text>
            </View>
          }
          contentContainerStyle={{ paddingBottom: 80 }}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </View>
  );
}