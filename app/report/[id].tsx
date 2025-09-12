import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, ScrollView, StatusBar, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import CommentForm from "../../components/CommentForm";
import CommentList from "../../components/CommentList";
import { useAuth } from "../../contexts/AuthContext";
import { commentDB, reportDB } from "../../lib/database";
import { Comment, IssueReport } from "../../types";

export default function ReportDetailsScreen() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [report, setReport] = useState<IssueReport | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      const fetchReport = async () => {
        try {
          const fetchedReport = await reportDB.getById(id as string);
          setReport(fetchedReport);
        } catch (error) {
          console.error("Error fetching report:", error);
        } finally {
          setLoading(false);
        }
      };
      fetchReport();
    }
  }, [id]);
  
  // --- Translation Helper Functions for Dynamic Tags ---
  const getTranslatedStatus = (status: string) => {
    const keyMap: Record<string, string> = {
      Reported: "reportsStatusReported",
      "In Progress": "reportsStatusInProgress",
      Resolved: "reportsStatusResolved",
      Closed: "reportsStatusClosed",
    };
    return t(keyMap[status] || status);
  };

  const getTranslatedPriority = (priority: string) => {
    const keyMap: Record<string, string> = {
      Low: "priorityLow",
      Medium: "priorityMedium",
      High: "priorityHigh",
    };
    return t(keyMap[priority] || priority);
  };
  
  const getTranslatedCategory = (category: string) => {
    // Basic mapping, can be expanded
    const keyMap: Record<string, string> = {
      pothole: "categoryPothole",
      streetlight: "categoryStreetlight",
      'waste-management': "categoryWaste",
      other: "categoryOther",
    };
    return t(keyMap[category.toLowerCase()] || category);
  };


  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-slate-100">
        <ActivityIndicator size="large" color="#0D9488" />
        <Text className="mt-2 text-slate-600">{t("reportDetailsLoading")}</Text>
      </View>
    );
  }

  if (!report) {
    return (
      <View className="flex-1 justify-center items-center bg-slate-100">
        <Text className="text-slate-600">{t("reportDetailsNotFound")}</Text>
      </View>
    );
  }

  const handleCommentAdded = async (comment: Omit<Comment, 'id' | 'createdAt'>) => {
    try {
      await commentDB.insert(report!.id, comment as Comment);
      const fetchedReport = await reportDB.getById(id as string);
      setReport(fetchedReport);
    } catch (error) {
      console.error("Error adding comment:", error);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-100">
      <StatusBar barStyle="dark-content" />
      <View className="flex-row justify-between items-center bg-white p-4 border-b border-slate-200">
        <Text className="text-xl font-bold text-slate-900 flex-1 mr-4" numberOfLines={1}>{report.title}</Text>
        <TouchableOpacity onPress={() => router.back()} className="p-2 bg-slate-100 rounded-full">
          <Ionicons name="close" size={24} color="#374151" />
        </TouchableOpacity>
      </View>
      <ScrollView>
        <View className="p-6">
          <View className="bg-white p-5 rounded-2xl shadow-sm mb-4">
            <Text className="text-2xl font-bold text-slate-900 flex-1">{report.title}</Text>
            <Text className="text-slate-600 text-sm mt-1">{report.location.address}</Text>

            <View className="flex-row items-center mt-4 flex-wrap">
              <View className={`px-3 py-1 rounded-full bg-teal-100 mr-2 mb-2`}>
                <Text className={`text-teal-800 text-xs font-semibold`}>{getTranslatedCategory(report.category.main)}</Text>
              </View>
              <View className={`px-3 py-1 rounded-full bg-amber-100 mr-2 mb-2`}>
                <Text className={`text-amber-800 text-xs font-semibold`}>{getTranslatedPriority(report.priority)}</Text>
              </View>
              <View className={`px-3 py-1 rounded-full bg-emerald-100 mr-2 mb-2`}>
                <Text className={`text-emerald-800 text-xs font-semibold`}>{getTranslatedStatus(report.status)}</Text>
              </View>
            </View>

            <Text className="text-slate-800 mt-6 text-base">{report.description}</Text>
          </View>

          {report.eventLog && report.eventLog.length > 0 ? (
            <View className="mt-4 p-5 bg-white rounded-2xl shadow-sm">
              <Text className="text-xl font-bold text-slate-900 mb-4">{t("reportDetailsHistory")}</Text>
              <View>
                {report.eventLog.slice().sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).map((event, index) => (
                  <View key={event.id} className={`flex-row items-start ${index < report.eventLog.length - 1 ? 'pb-4 mb-4 border-b border-slate-100' : ''}`}>
                    <View className="w-10 h-10 rounded-full bg-slate-100 items-center justify-center mr-4">
                      <Ionicons name="time-outline" size={24} color="#6b7280" />
                    </View>
                    <View className="flex-1">
                      <Text className="text-slate-800 font-semibold">{event.description}</Text>
                      <Text className="text-slate-500 text-xs mt-1">
                        {new Date(event.timestamp).toLocaleString()}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          ) : null}

          <View className="mt-4 p-5 bg-white rounded-2xl shadow-sm">
            <Text className="text-xl font-bold text-slate-900">{t("reportDetailsComments")}</Text>
            <CommentList reportId={report.id} />
            <CommentForm reportId={report.id} onCommentAdded={handleCommentAdded} />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}