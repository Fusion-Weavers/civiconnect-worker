import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { doc, getDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Alert, Image, Linking, Modal, ScrollView, StatusBar, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../../contexts/AuthContext";
import { db } from "../../lib/firebase";
import { TaskService } from "../../lib/services/TaskService";
import { getUserProfile } from "../../lib/user";
import { User } from "../../types";
import { Report } from "../../types/worker-integration";

export default function TaskDetailsScreen() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { user } = useAuth();
  const [report, setReport] = useState<Report | null>(null);
  const [reporter, setReporter] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [reporterLoading, setReporterLoading] = useState(false);
  const [imageModalVisible, setImageModalVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string>("");
  const [selectedImageIndex, setSelectedImageIndex] = useState<number>(0);
  const [currentImageSet, setCurrentImageSet] = useState<string[]>([]);

  useEffect(() => {
    if (id) {
      const fetchReport = async () => {
        try {
          const fetchedReport = await TaskService.getTaskById(id as string);
          console.log('Fetched Report:', fetchedReport);
          console.log('Report Images:', fetchedReport?.images);
          console.log('Report Attachments:', fetchedReport?.attachments);
          setReport(fetchedReport);

          // Fetch reporter information if available
          // Try both userId (from TaskService mapping) and direct Firestore access for reporter.userId
          let reporterUserId = fetchedReport?.userId;

          // If we need to get reporter.userId from Firestore directly, we need to query Firestore
          if (fetchedReport && (!reporterUserId || reporterUserId === 'unknown')) {
            try {
              const reportDoc = await getDoc(doc(db, 'reports', id as string));
              if (reportDoc.exists()) {
                const data = reportDoc.data();
                console.log('Raw Firestore Data:', data);
                console.log('Raw Images:', data.images);
                console.log('Raw Attachments:', data.attachments);
                reporterUserId = data.reporter?.userId || data.userId || data.reporterId;
              }
            } catch (error) {
              console.error("Error fetching report directly:", error);
            }
          }

          if (reporterUserId && reporterUserId !== 'unknown') {
            setReporterLoading(true);
            try {
              const reporterData = await getUserProfile(reporterUserId);
              if (reporterData) {
                setReporter(reporterData as User);
              }
            } catch (error) {
              console.error("Error fetching reporter data:", error);
            } finally {
              setReporterLoading(false);
            }
          }
        } catch (error) {
          console.error("Error fetching report:", error);
        } finally {
          setLoading(false);
        }
      };
      fetchReport();
    }
  }, [id]);

  // Helper functions
  const getTranslatedStatus = (status: string) => {
    const keyMap: Record<string, string> = {
      Reported: "reportsStatusReported",
      "In Progress": "reportsStatusInProgress",
      Resolved: "reportsStatusResolved",
      Closed: "reportsStatusClosed",
      Assigned: "statusAssigned",
      Completed: "statusCompleted",
      pending: "statusPending",
      active: "statusActive",
      rejected: "statusRejected",
    };
    return t(keyMap[status] || status);
  };

  const getTranslatedPriority = (priority: string) => {
    const keyMap: Record<string, string> = {
      Low: "priorityLow",
      Medium: "priorityMedium",
      High: "priorityHigh",
      Critical: "priorityCritical",
    };
    return t(keyMap[priority] || priority);
  };

  const getPriorityBadgeStyle = (priority: string) => {
    const styles: Record<string, string> = {
      'Low': 'bg-green-100 text-green-800',
      'Medium': 'bg-yellow-100 text-yellow-800',
      'High': 'bg-orange-100 text-orange-800',
      'Critical': 'bg-red-100 text-red-800',
    };
    return styles[priority] || 'bg-gray-100 text-gray-800';
  };

  const getStatusBadgeStyle = (status: string) => {
    const statusLower = status.toLowerCase();
    const styles: Record<string, string> = {
      'pending': 'bg-amber-100 text-amber-800',
      'active': 'bg-blue-100 text-blue-800',
      'in-progress': 'bg-blue-100 text-blue-800',
      'completed': 'bg-green-100 text-green-800',
      'rejected': 'bg-red-100 text-red-800',
      'assigned': 'bg-purple-100 text-purple-800',
    };
    return styles[statusLower] || 'bg-gray-100 text-gray-800';
  };

  const formatDateTime = (date: Date | any) => {
    const taskDate = date instanceof Date ? date : new Date(date);
    return taskDate.toLocaleDateString() + ' ' + taskDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Action handlers
  const handleCallReporter = async () => {
    if (reporter?.phone) {
      const phoneNumber = `tel:${reporter.phone}`;
      const supported = await Linking.canOpenURL(phoneNumber);

      if (supported) {
        await Linking.openURL(phoneNumber);
      } else {
        Alert.alert(t('cannotMakeCall'));
      }
    } else {
      Alert.alert(t('noPhoneNumber'));
    }
  };

  const openImageModal = (imageUri: string, images: string[], index: number) => {
    setSelectedImage(imageUri);
    setSelectedImageIndex(index);
    setCurrentImageSet(images);
    setImageModalVisible(true);
  };

  const closeImageModal = () => {
    setImageModalVisible(false);
    setSelectedImage("");
    setSelectedImageIndex(0);
    setCurrentImageSet([]);
  };

  const navigateImage = (direction: 'prev' | 'next') => {
    const currentIndex = selectedImageIndex;
    let newIndex = currentIndex;

    if (direction === 'next' && currentIndex < currentImageSet.length - 1) {
      newIndex = currentIndex + 1;
    } else if (direction === 'prev' && currentIndex > 0) {
      newIndex = currentIndex - 1;
    }

    if (newIndex !== currentIndex) {
      setSelectedImageIndex(newIndex);
      setSelectedImage(currentImageSet[newIndex]);
    }
  };

  const handleSendSMS = () => {
    const phoneNumber = reporter?.phone ? `sms:${reporter.phone}` : 'sms:+1234567890'; // Fallback number
    const message = t('workerSMSTemplate', { taskId: report?.id, workerName: user?.name });
    const smsUrl = `${phoneNumber}?body=${encodeURIComponent(message)}`;

    Linking.openURL(smsUrl).catch(() =>
      Alert.alert(t('error'), t('cannotSendSMS'))
    );
  };

  const handleStartTask = () => {
    Alert.alert(
      t('startTask'),
      t('startTaskConfirmation'),
      [
        { text: t('cancel'), style: 'cancel' },
        {
          text: t('start'),
          onPress: async () => {
            try {
              await TaskService.startTask(report!.id, user!.employeeId);
              setReport(prev => prev ? { ...prev, status: 'active' } : null);
            } catch (error) {
              Alert.alert(t('error'), t('failedToStartTask'));
            }
          }
        }
      ]
    );
  };

  const handleCompleteTask = () => {
    router.push(`/task/complete?id=${report?.id}`);
  };

  const handleRejectTask = () => {
    router.push(`/task/reject?id=${report?.id}`);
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

  const canStartTask = report.status?.toLowerCase() === 'pending' || report.status?.toLowerCase() === 'assigned';

  // Check if task is awaiting verification (completed/rejected by worker, pending district officer verification)
  const isAwaitingVerification = ['completed', 'rejected'].includes(report.status?.toLowerCase());

  // Tasks can be completed if they're active/in-progress and not already completed or rejected
  const canCompleteTask = !isAwaitingVerification && !['resolved', 'closed', 'verified'].includes(report.status?.toLowerCase());

  // Tasks can be rejected if they're not already completed, rejected, or resolved
  const canRejectTask = !isAwaitingVerification && !['resolved', 'closed', 'verified'].includes(report.status?.toLowerCase());

  return (
    <SafeAreaView className="flex-1 bg-slate-100">
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View className="flex-row justify-between items-center bg-white p-4 border-b border-slate-200">
        <Text className="text-xl font-bold text-slate-900 flex-1 mr-4" numberOfLines={1}>
          {t('taskDetails')}
        </Text>
        <TouchableOpacity onPress={() => router.back()} className="p-2 bg-slate-100 rounded-full">
          <Ionicons name="close" size={24} color="#374151" />
        </TouchableOpacity>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Issue Information Card */}
        <View className="p-4">
          <View className="bg-white rounded-2xl shadow-sm p-5 mb-4">
            {/* Issue ID and Status Row */}
            <View className="flex-row justify-between items-start mb-3">
              <Text className="text-sm font-semibold text-teal-600">
                #{report.id.slice(-8).toUpperCase()}
              </Text>
              <View className={`px-3 py-1.5 rounded-full ${getStatusBadgeStyle(report.status)}`}>
                <Text className="text-xs font-bold">{getTranslatedStatus(report.status)}</Text>
              </View>
            </View>

            {/* Title */}
            <Text className="text-2xl font-bold text-slate-900 mb-2">{report.title}</Text>

            {/* Priority Badge */}
            <View className="flex-row items-center mb-4">
              <View className={`px-3 py-1.5 rounded-full ${getPriorityBadgeStyle(report.priority)} mr-2`}>
                <Text className="text-xs font-bold">{getTranslatedPriority(report.priority)}</Text>
              </View>
              <Text className="text-sm text-slate-600">
                {typeof report.category === 'string' ? report.category : report.category.main}
              </Text>
            </View>

            {/* Location */}
            <View className="flex-row items-center mb-4">
              <Ionicons name="location-outline" size={16} color="#64748b" />
              <Text className="text-sm text-slate-600 ml-2 flex-1">{report.location.address}</Text>
            </View>

            {/* Description */}
            <Text className="text-base text-slate-800 leading-relaxed mb-4">{report.description}</Text>

            {/* Dates */}
            <View className="border-t border-slate-100 pt-4">
              <View className="flex-row justify-between items-center mb-2">
                <Text className="text-xs text-slate-500">{t('reportedOn')}:</Text>
                <Text className="text-xs text-slate-700 font-medium">{formatDateTime(report.createdAt)}</Text>
              </View>
              {report.assignedAt && (
                <View className="flex-row justify-between items-center">
                  <Text className="text-xs text-slate-500">{t('assignedOn')}:</Text>
                  <Text className="text-xs text-slate-700 font-medium">{formatDateTime(report.assignedAt)}</Text>
                </View>
              )}
            </View>
          </View>

          {/* Reporter Information Card */}
          <View className="bg-white rounded-2xl shadow-sm p-5 mb-4">
            <View className="flex-row items-center mb-3">
              <Ionicons name="person-circle-outline" size={24} color="#0d9488" />
              <Text className="text-lg font-bold text-slate-900 ml-2">{t('reporterInformation')}</Text>
            </View>

            {reporterLoading ? (
              <View className="flex-row items-center justify-center py-4">
                <ActivityIndicator size="small" color="#0D9488" />
                <Text className="text-slate-500 ml-2">{t('loadingReporterInfo')}</Text>
              </View>
            ) : reporter ? (
              <View className="border-l-4 border-teal-200 pl-4">
                <Text className="text-base font-semibold text-slate-800 mb-1">{reporter.name}</Text>
                {reporter.phone && (
                  <View className="flex-row items-center mb-2">
                    <Ionicons name="call-outline" size={16} color="#64748b" />
                    <Text className="text-sm text-slate-600 ml-2">{reporter.phone}</Text>
                  </View>
                )}
                {reporter.email && (
                  <View className="flex-row items-center mb-2">
                    <Ionicons name="mail-outline" size={16} color="#64748b" />
                    <Text className="text-sm text-slate-600 ml-2">{reporter.email}</Text>
                  </View>
                )}
                <Text className="text-xs text-slate-500">{t('reporterIdVerified')}</Text>
              </View>
            ) : (
              <View className="border-l-4 border-gray-200 pl-4">
                <Text className="text-base font-semibold text-slate-800 mb-1">{t('anonymousReporter')}</Text>
                <Text className="text-xs text-slate-500">{t('reporterInfoNotAvailable')}</Text>
              </View>
            )}
          </View>



          {/* Images Gallery */}
          {((report.images && report.images.length > 0) || (report.attachments && report.attachments.length > 0)) && (
            <View className="bg-white rounded-2xl shadow-sm p-5 mb-4">
              <Text className="text-lg font-bold text-slate-900 mb-4">{t('issueImages')}</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row gap-3">
                {(report.images || report.attachments || []).map((image, index) => (
                  <TouchableOpacity
                    key={index}
                    className="relative"
                    onPress={() => openImageModal(image, report.images || report.attachments || [], index)}
                  >
                    <Image
                      source={{ uri: image }}
                      className="w-32 h-32 rounded-xl"
                      resizeMode="cover"
                    />
                    <View className="absolute top-2 right-2 bg-black/50 rounded-full px-2 py-1">
                      <Text className="text-white text-xs font-bold">{index + 1}</Text>
                    </View>
                    <View className="absolute bottom-2 left-2 bg-blue-600 rounded px-2 py-1">
                      <Text className="text-white text-xs font-bold">{t('original')}</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}

          {/* Worker Actions Card */}
          <View className="bg-white rounded-2xl shadow-sm p-5 mb-4">
            <Text className="text-lg font-bold text-slate-900 mb-4">{t('workerActions')}</Text>

            {/* Communication Actions */}
            <View className="mb-4">
              <Text className="text-sm font-semibold text-slate-700 mb-3">{t('contactReporter')}</Text>
              <View className="flex-row gap-3">
                <TouchableOpacity
                  onPress={handleCallReporter}
                  className="flex-1 bg-green-50 border border-green-200 rounded-xl p-3 flex-row items-center justify-center"
                >
                  <Ionicons name="call" size={18} color="#16a34a" />
                  <Text className="text-green-700 font-semibold ml-2">{t('call')}</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={handleSendSMS}
                  className="flex-1 bg-blue-50 border border-blue-200 rounded-xl p-3 flex-row items-center justify-center"
                >
                  <Ionicons name="chatbubble-outline" size={18} color="#2563eb" />
                  <Text className="text-blue-700 font-semibold ml-2">{t('sendSMS')}</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Task Actions */}
            <View className="border-t border-slate-100 pt-4">
              <Text className="text-sm font-semibold text-slate-700 mb-3">{t('taskActions')}</Text>

              {/* Verification Status Message */}
              {isAwaitingVerification && (
                <View className="mb-4 bg-amber-50 border border-amber-200 rounded-xl p-4">
                  <View className="flex-row items-center mb-2">
                    <Ionicons name="time-outline" size={20} color="#d97706" />
                    <Text className="text-amber-800 font-semibold ml-2">
                      {report.status?.toLowerCase() === 'completed' ? t('awaitingCompletionVerification') : t('awaitingRejectionVerification')}
                    </Text>
                  </View>
                  <Text className="text-sm text-amber-700">
                    {t('districtOfficerVerificationPending')}
                  </Text>
                </View>
              )}

              <View className="flex-row gap-3">
                <TouchableOpacity
                  onPress={handleCompleteTask}
                  disabled={!canCompleteTask}
                  className={`flex-1 rounded-xl p-4 flex-row items-center justify-center ${canCompleteTask ? 'bg-green-600' : 'bg-gray-300'
                    }`}
                >
                  <Ionicons name="checkmark-circle" size={20} color="white" />
                  <Text className={`font-bold ml-2 ${canCompleteTask ? 'text-white' : 'text-gray-500'}`}>
                    {t('complete')}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={handleRejectTask}
                  disabled={!canRejectTask}
                  className={`flex-1 rounded-xl p-4 flex-row items-center justify-center ${canRejectTask ? 'bg-red-600' : 'bg-gray-300'
                    }`}
                >
                  <Ionicons name="close-circle" size={20} color="white" />
                  <Text className={`font-bold ml-2 ${canRejectTask ? 'text-white' : 'text-gray-500'}`}>
                    {t('reject')}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Completion Photos (if task is completed) */}
          {report.completionImages && report.completionImages.length > 0 && (
            <View className="bg-white rounded-2xl shadow-sm p-5 mb-4">
              <Text className="text-lg font-bold text-slate-900 mb-4">{t('completionPhotos')}</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row gap-3">
                {report.completionImages.map((image, index) => (
                  <TouchableOpacity
                    key={index}
                    className="relative"
                    onPress={() => openImageModal(image, report.completionImages || [], index)}
                  >
                    <Image
                      source={{ uri: image }}
                      className="w-32 h-32 rounded-xl"
                      resizeMode="cover"
                    />
                    <View className="absolute bottom-2 left-2 bg-green-600 rounded px-2 py-1">
                      <Text className="text-white text-xs font-bold">{t('after')}</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              {report.completionNotes && (
                <View className="mt-4 bg-green-50 rounded-xl p-3">
                  <Text className="text-sm font-semibold text-green-800 mb-1">{t('completionNotes')}</Text>
                  <Text className="text-sm text-green-700">{report.completionNotes}</Text>
                </View>
              )}
            </View>
          )}

          {/* Rejection Photos and Notes (if task is rejected) */}
          {report.rejectionImages && report.rejectionImages.length > 0 && (
            <View className="bg-white rounded-2xl shadow-sm p-5 mb-4">
              <Text className="text-lg font-bold text-slate-900 mb-4">{t('rejectionEvidence')}</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row gap-3">
                {report.rejectionImages.map((image, index) => (
                  <TouchableOpacity
                    key={index}
                    className="relative"
                    onPress={() => openImageModal(image, report.rejectionImages || [], index)}
                  >
                    <Image
                      source={{ uri: image }}
                      className="w-32 h-32 rounded-xl"
                      resizeMode="cover"
                    />
                    <View className="absolute bottom-2 left-2 bg-red-600 rounded px-2 py-1">
                      <Text className="text-white text-xs font-bold">{t('evidence')}</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              {(report.rejectionReason || report.rejectionNotes) && (
                <View className="mt-4 bg-red-50 rounded-xl p-3">
                  {report.rejectionReason && (
                    <View className="mb-2">
                      <Text className="text-sm font-semibold text-red-800 mb-1">{t('rejectionReason')}</Text>
                      <Text className="text-sm text-red-700">{report.rejectionReason}</Text>
                    </View>
                  )}
                  {report.rejectionNotes && (
                    <View>
                      <Text className="text-sm font-semibold text-red-800 mb-1">{t('rejectionNotes')}</Text>
                      <Text className="text-sm text-red-700">{report.rejectionNotes}</Text>
                    </View>
                  )}
                </View>
              )}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Image Modal */}
      <Modal
        visible={imageModalVisible}
        transparent={true}
        animationType="fade"
        statusBarTranslucent={true}
        onRequestClose={closeImageModal}
      >
        <View className="flex-1 bg-black">
          <StatusBar barStyle="light-content" backgroundColor="black" />

          {/* Header */}
          <SafeAreaView className="absolute top-0 left-0 right-0 z-10">
            <View className="flex-row items-center justify-between px-4 py-2 bg-black/50">
              <TouchableOpacity onPress={closeImageModal} className="p-2">
                <Ionicons name="close" size={28} color="white" />
              </TouchableOpacity>
              <Text className="text-white font-semibold text-lg">
                {selectedImageIndex + 1} / {currentImageSet.length}
              </Text>
              <View className="w-12" />
            </View>
          </SafeAreaView>

          {/* Image */}
          <View className="flex-1 justify-center items-center">
            <Image
              source={{ uri: selectedImage }}
              className="w-full h-full"
              resizeMode="contain"
            />
          </View>

          {/* Navigation Controls */}
          {currentImageSet.length > 1 && (
            <>
              {/* Previous Button */}
              {selectedImageIndex > 0 && (
                <TouchableOpacity
                  onPress={() => navigateImage('prev')}
                  className="absolute left-4 top-1/2 -mt-6 bg-black/50 rounded-full p-3"
                >
                  <Ionicons name="chevron-back" size={24} color="white" />
                </TouchableOpacity>
              )}

              {/* Next Button */}
              {selectedImageIndex < currentImageSet.length - 1 && (
                <TouchableOpacity
                  onPress={() => navigateImage('next')}
                  className="absolute right-4 top-1/2 -mt-6 bg-black/50 rounded-full p-3"
                >
                  <Ionicons name="chevron-forward" size={24} color="white" />
                </TouchableOpacity>
              )}
            </>
          )}

          {/* Bottom Controls */}
          <SafeAreaView className="absolute bottom-0 left-0 right-0">
            <View className="flex-row justify-center items-center px-4 py-2 bg-black/50">
              {currentImageSet.length > 1 && (
                <View className="flex-row space-x-2">
                  {currentImageSet.map((_, index) => (
                    <TouchableOpacity
                      key={index}
                      onPress={() => {
                        setSelectedImageIndex(index);
                        setSelectedImage(currentImageSet[index]);
                      }}
                      className={`w-2 h-2 rounded-full ${index === selectedImageIndex ? 'bg-white' : 'bg-white/50'
                        }`}
                    />
                  ))}
                </View>
              )}
            </View>
          </SafeAreaView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
