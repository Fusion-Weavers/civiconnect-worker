import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import CommentForm from "../../components/CommentForm";
import CommentList from "../../components/CommentList";
import { useAuth } from "../../contexts/AuthContext";
import { commentDB, reportDB } from "../../lib/database";
import { Comment, Report } from "../../types";

export default function ReportDetailsScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { user } = useAuth();
  const [report, setReport] = useState<Report | null>(null);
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

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" />
        <Text>Loading report...</Text>
      </View>
    );
  }

  if (!report) {
    return (
      <View className="flex-1 justify-center items-center">
        <Text>Report not found.</Text>
      </View>
    );
  }

  const handleSupport = async () => {
    if (!user || !report) return;

    try {
      // Optimistic UI update
      setReport(prev => prev ? ({
        ...prev,
        supportCount: (prev.supportCount || 0) + 1,
        supportedBy: [...(prev.supportedBy || []), user.id],
      }) : null);

      // Pass two arguments: id and updates object
      await reportDB.update(report.id, {
        supportCount: (report.supportCount || 0) + 1,
        supportedBy: [...(report.supportedBy || []), user.id],
      });
    } catch (error) {
      console.error("Error supporting report:", error);
      // Revert UI on error if needed
    }
  };

  const handleCommentAdded = async (comment: Omit<Comment, 'id' | 'createdAt'>) => {
    try {
      await commentDB.insert(report!.id, comment as Comment);
      // Refresh comments by re-fetching
      const fetchedReport = await reportDB.getById(id as string);
      setReport(fetchedReport);
    } catch (error) {
      console.error("Error adding comment:", error);
    }
  };

  const hasSupported = report.supportedBy?.includes(user?.id || "");

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView>
        <View className="bg-white p-6">
          <View className="flex-row justify-between items-start">
              <Text className="text-2xl font-bold text-gray-900 flex-1">{report.title}</Text>
              <TouchableOpacity onPress={() => router.back()} className="p-2">
                  <Ionicons name="close" size={24} color="#374151" />
              </TouchableOpacity>
          </View>
          <Text className="text-gray-600 text-sm mt-1">{report.location.address}</Text>
          
          <View className="flex-row items-center mt-4">
              <View className={`px-3 py-1 rounded-full bg-blue-100`}>
                  <Text className={`text-blue-800 text-xs font-semibold`}>{report.category.main}</Text>
              </View>
              <View className={`px-3 py-1 rounded-full bg-yellow-100 ml-2`}>
                  <Text className={`text-yellow-800 text-xs font-semibold`}>{report.priority}</Text>
              </View>
              <View className={`px-3 py-1 rounded-full bg-green-100 ml-2`}>
                  <Text className={`text-green-800 text-xs font-semibold`}>{report.status}</Text>
              </View>
          </View>

          <Text className="text-gray-800 mt-6 text-base">{report.description}</Text>

          <View className="mt-6 flex-row justify-between items-center">
              <TouchableOpacity 
                  onPress={handleSupport}
                  disabled={hasSupported}
                  className={`flex-row items-center px-4 py-2 rounded-lg ${hasSupported ? 'bg-gray-300' : 'bg-blue-600'}`}>
                  <Ionicons name={hasSupported ? "heart" : "heart-outline"} size={20} color={hasSupported ? "#6b7280" : "white"} />
                  <Text className={`ml-2 font-semibold ${hasSupported ? 'text-gray-600' : 'text-white'}`}>
                      {hasSupported ? "Supported" : "Support"}
                  </Text>
              </TouchableOpacity>
              <Text className="text-gray-600 font-semibold">{report.supportCount} supporters</Text>
          </View>
        </View>

        {/* Comments Section */}
        <View className="mt-4 p-6 bg-white">
          <Text className="text-xl font-bold text-gray-900">Comments</Text>
          <CommentList reportId={report.id} />
          <CommentForm reportId={report.id} onCommentAdded={handleCommentAdded} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}