import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Text, View } from "react-native";
import { db } from "../../lib/firebase";
import { EventLog, IssueReport } from "../../types";

type NotificationItem = EventLog & { reportId: string };

export default function NotificationsScreen() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const reportsCollection = collection(db, "reports");
    const q = query(reportsCollection, orderBy("createdAt", "desc"));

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
  }, []);

  const renderNotification = ({ item }: { item: NotificationItem }) => (
    <View className="bg-white p-4 m-2 rounded-lg shadow-sm border border-neutral">
      <Text className="text-lg font-bold text-neutral">Update on Report #{item.reportId}</Text>
      <Text className="text-neutral text-sm">{item.description}</Text>
      <Text className="text-neutral text-xs mt-1">{new Date(item.timestamp).toLocaleString()}</Text>
    </View>
  );

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-secondary">
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-secondary">
      <View className="bg-white border-b border-neutral px-6 py-4 pt-12">
        <Text className="text-xl font-bold text-neutral">Notifications</Text>
        <Text className="text-neutral text-sm">Stay updated on reports and alerts</Text>
      </View>
      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id}
        renderItem={renderNotification}
        ListEmptyComponent={<Text className="text-center text-neutral mt-10">No notifications yet.</Text>}
      />
    </View>
  );
}