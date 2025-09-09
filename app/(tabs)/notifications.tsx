import { collection, onSnapshot, orderBy, query, where } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Text, View, StatusBar } from "react-native";
import { db } from "../../lib/firebase";
import { EventLog, IssueReport } from "../../types";
import { useAuth } from "../../contexts/AuthContext";

type NotificationItem = EventLog & { reportId: string };

export default function NotificationsScreen() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) {
      setNotifications([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const reportsCollection = collection(db, "reports");
    const q = query(reportsCollection, where("reporter.userId", "==", user.id), orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      try {
        const reports = querySnapshot.docs.map(doc => doc.data() as IssueReport);
        const allNotifications = reports.reduce((acc: NotificationItem[], report: IssueReport) => {
          if (report.eventLog) {
            const reportEvents = report.eventLog.map(event => ({
              ...event,
              reportId: report.id,
            }));
            return [...acc, ...reportEvents];
          }
          return acc;
        }, []);
        
        allNotifications.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
        setNotifications(allNotifications);
      } catch (error) {
        console.error("Failed to process notifications:", error);
      } finally {
        setLoading(false);
      }
    }, (error) => {
        console.error("Failed to fetch notifications:", error);
        setLoading(false);
    });

    return () => unsubscribe(); // Cleanup on unmount
  }, [user]);

  const renderNotification = ({ item }: { item: NotificationItem }) => (
    <View className="bg-white p-4 mx-4 my-2 rounded-lg shadow-sm border border-slate-200">
      <Text className="text-lg font-bold text-slate-800">Update on Report #{item.reportId}</Text>
      <Text className="text-slate-700 text-sm my-1">{item.description}</Text>
      <Text className="text-slate-500 text-xs mt-1">{new Date(item.timestamp).toLocaleString()}</Text>
    </View>
  );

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
      {/* Header */}
      <View className="bg-teal-600 px-6 pb-8 pt-16 rounded-b-3xl">
        <Text className="text-3xl font-bold text-white">Notifications</Text>
        <Text className="text-base text-teal-100 mt-1">Stay updated on reports and alerts</Text>
      </View>

      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id}
        renderItem={renderNotification}
        ListEmptyComponent={<Text className="text-center text-slate-500 mt-10">No notifications yet.</Text>}
        contentContainerStyle={{ paddingTop: 8, paddingBottom: 80 }}
      />
    </View>
  );
}