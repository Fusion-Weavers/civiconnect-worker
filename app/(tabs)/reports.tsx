import { Ionicons } from "@expo/vector-icons";
import { router, useRootNavigationState } from "expo-router";
import { collection, deleteDoc, doc, onSnapshot, orderBy, query, updateDoc, where } from "firebase/firestore";
import React, { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Alert, ScrollView, StatusBar, Text, TouchableOpacity, View } from "react-native";
import { useAuth } from "../../contexts/AuthContext";
import { db } from "../../lib/firebase";
import { IssueReport } from "../../types";

type StatusFilter = 'All' | 'Reported' | 'In Progress' | 'Resolved' | 'Closed';

const ReportCard = ({ report }: { report: IssueReport }) => {
  const { t } = useTranslation();

  const getTranslatedStatus = (status: string) => {
    const keyMap: Record<string, string> = {
      Reported: "reportsStatusReported",
      "In Progress": "reportsStatusInProgress",
      Resolved: "reportsStatusResolved",
      Closed: "reportsStatusClosed",
    };
    return t(keyMap[status] || status);
  };

  const statusColors: Record<string, string> = {
    Reported: "bg-amber-100 text-amber-800",
    Resolved: "bg-emerald-100 text-emerald-800",
    "In Progress": "bg-sky-100 text-sky-800",
    Closed: "bg-slate-100 text-slate-800",
  };
  const statusIcons: Record<string, keyof typeof Ionicons.glyphMap> = {
    Reported: "hourglass-outline",
    Resolved: "checkmark-circle-outline",
    "In Progress": "build-outline",
    Closed: "trash-outline",
  };
  const statusIconColors: Record<string, string> = {
    Reported: '#f59e0b',
    Resolved: '#10b981',
    "In Progress": '#0ea5e9',
    Closed: '#64748b',
  };

  const isMock = report.id === 'mock-report-01';
  const currentStatus = report.status || 'Reported';
  const statusColorClass = statusColors[currentStatus] || 'bg-slate-200 text-slate-800';
  const statusIconName = statusIcons[currentStatus] || 'help-circle-outline';
  const statusIconColor = statusIconColors[currentStatus] || '#64748b';
  const statusTextColor = statusColorClass.split(' ')[1] || 'text-slate-800';

  const handleMarkAsSolved = async () => {
    Alert.alert(t("reportsAlertMarkAsSolvedTitle"), t("reportsAlertMarkAsSolvedBody"), [
      { text: t("cancel"), style: "cancel" },
      {
        text: t("reportsAlertConfirm"),
        onPress: async () => {
          const reportRef = doc(db, "reports", report.id);
          try {
            await updateDoc(reportRef, { status: 'Resolved' });
          } catch (e) {
            console.error(e);
            Alert.alert(t("reportsErrorTitle"), t("reportsAlertUpdateError"));
          }
        },
      },
    ]);
  };

  const handleDelete = async () => {
    Alert.alert(t("reportsAlertDeleteTitle"), t("reportsAlertDeleteBody"), [
      { text: t("cancel"), style: "cancel" },
      {
        text: t("reportsAlertConfirm"),
        style: "destructive",
        onPress: async () => {
          const reportRef = doc(db, "reports", report.id);
          try {
            await deleteDoc(reportRef);
          } catch (e) {
            console.error(e);
            Alert.alert(t("reportsErrorTitle"), t("reportsAlertDeleteError"));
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
            <Text className="text-base font-bold text-slate-800 leading-snug"><Text className="text-teal-600 font-bold">#{report.id} </Text>{report.title}</Text>
            <Text className="text-sm text-slate-500 mt-1.5">{report.location.address}</Text>
          </View>
          <View className={`flex-row items-center rounded-full px-2.5 py-1 ml-2 ${statusColorClass}`}>
            <Ionicons name={statusIconName} size={12} color={statusIconColor} />
            <Text className={`text-xs font-semibold ml-1.5 ${statusTextColor}`}>{getTranslatedStatus(currentStatus)}</Text>
          </View>
        </View>
        <View className="border-t border-slate-100 mt-3 pt-2 flex-row justify-between items-center">
          <Text className="text-xs text-slate-400">{new Date(report.createdAt).toLocaleDateString()}</Text>
          {!isMock ? <Ionicons name="chevron-forward" size={20} color="#94a3b8" /> : null}
        </View>
      </TouchableOpacity>
      {(currentStatus === 'Reported' || currentStatus === 'In Progress') && !isMock ? (
        <View className="border-t border-slate-100 mt-3 pt-3 flex-row justify-end space-x-2 gap-2">
          <TouchableOpacity onPress={handleMarkAsSolved} className="bg-emerald-100 px-3 py-1.5 rounded-lg flex-row items-center">
            <Ionicons name="checkmark-done-outline" size={16} color="#10b981" />
            <Text className="text-emerald-800 font-semibold text-xs ml-1">{t("reportsButtonMarkAsSolved")}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleDelete} className="bg-red-100 px-3 py-1.5 rounded-lg flex-row items-center">
            <Ionicons name="trash-outline" size={16} color="#DC2626" />
            <Text className="text-red-700 font-semibold text-xs ml-1">{t("reportsButtonDelete")}</Text>
          </TouchableOpacity>
        </View>
      ) : null}
    </View>
  );
};

const FilterButton = ({ label, onPress, isActive }: { label: string, onPress: () => void, isActive: boolean }) => (
  <TouchableOpacity
    onPress={onPress}
    className={`px-4 py-2 rounded-full ${isActive ? 'bg-teal-600' : 'bg-white'} border ${isActive ? 'border-teal-600' : 'border-slate-200'} shadow-sm`}
  >
    <Text className={`font-semibold text-sm ${isActive ? 'text-white' : 'text-slate-700'}`}>{label}</Text>
  </TouchableOpacity>
);

export default function ReportsScreen() {
  const { t } = useTranslation();
  const { isAuthenticated, isGuestMode, user } = useAuth();
  const [allReports, setAllReports] = useState<IssueReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<StatusFilter>('All');

  const navigationState = useRootNavigationState();

  useEffect(() => {
    if (!navigationState?.key || !user?.id) return;
    
    setLoading(true);
    const reportsCollection = collection(db, "reports");
    const q = query(reportsCollection, where("reporter.userId", "==", user.id), orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      setError(null);
      if (querySnapshot.empty) {
        const mockReport: IssueReport = {
          id: 'mock-report-01',
          title: t("reportsMockTitle"),
          description: "",
          category: { main: "other", sub: "" },
          status: "Reported",
          priority: "Medium",
          reporter: { isAnonymized: false },
          location: { address: t("reportsMockAddress"), lat: 0, lng: 0 },
          images: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          comments: [],
          internalNotes: [],
          eventLog: [],
        };
        setAllReports([mockReport]);
      } else {
        const reportsData: IssueReport[] = querySnapshot.docs.map(doc => doc.data() as IssueReport);
        setAllReports(reportsData);
      }
      setLoading(false);
    }, (err) => {
      console.error("Error fetching reports: ", err);
      setError(t("reportsErrorBody"));
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user, navigationState?.key, t]);

  const reportsToDisplay = useMemo(() => {
    const filtered = activeFilter === 'All'
      ? allReports
      : allReports.filter(r => r.status === activeFilter);
    return filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [allReports, activeFilter]);

  const handleSignIn = () => router.push("/(auth)/login");
  const handleCreateReport = () => router.push("/report/create");

  const filterOptions: StatusFilter[] = ['All', 'Reported', 'In Progress', 'Resolved', 'Closed'];
  const translatedFilterLabels: Record<StatusFilter, string> = {
    All: t("reportsStatusAll"),
    Reported: t("reportsStatusReported"),
    "In Progress": t("reportsStatusInProgress"),
    Resolved: t("reportsStatusResolved"),
    Closed: t("reportsStatusClosed"),
  };

  if (!navigationState?.key) return null;

  if (!isAuthenticated && !isGuestMode) {
    return (
      <View className="flex-1 bg-slate-100">
        <View className="flex-1 justify-center items-center p-8">
          <StatusBar barStyle="dark-content" />
          <View className="bg-white p-8 rounded-2xl items-center w-full shadow-md">
            <Ionicons name="lock-closed-outline" size={54} color="#475569" />
            <Text className="text-xl font-bold text-slate-800 mt-4 mb-2">{t("reportsSignInRequiredTitle")}</Text>
            <Text className="text-slate-600 text-center mb-6">{t("reportsSignInRequiredBody")}</Text>
            <TouchableOpacity className="bg-teal-600 px-8 py-3 rounded-xl flex-row items-center" onPress={handleSignIn}>
              <Ionicons name="log-in-outline" size={20} color="white" />
              <Text className="text-white font-semibold ml-2">{t("signIn")}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-slate-100">
      <StatusBar barStyle="light-content" />
      <View className="bg-teal-600 px-6 pb-8 pt-16 rounded-b-3xl">
        <View className="flex-row justify-between items-start">
          <View className="flex-1">
            <Text className="text-3xl font-bold text-white mb-1">{t("reportsTitle")}</Text>
            <Text className="text-base text-teal-100">{t("homeSubtitle")}</Text>
          </View>
          <TouchableOpacity className="bg-teal-500 p-2.5 rounded-full" onPress={handleCreateReport}>
            <Ionicons name="add" size={22} color="white" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 80 }}>
        <View className="p-6">
          <View className="mb-6">
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingVertical: 4, gap: 8}}>
              {filterOptions.map(option => (
                <FilterButton
                  key={option}
                  label={translatedFilterLabels[option]}
                  onPress={() => setActiveFilter(option)}
                  isActive={activeFilter === option}
                />
              ))}
            </ScrollView>
          </View>

          {error ? (
            <View className="bg-red-100 p-4 rounded-lg">
              <Text className="text-red-700 font-semibold">{t("reportsErrorTitle")}</Text>
              <Text className="text-red-600 mt-1">{error}</Text>
            </View>
          ) : loading ? (
            <View className="items-center justify-center pt-16">
              <ActivityIndicator size="large" color="#0D9488" />
              <Text className="text-slate-500 mt-4">{t("reportsLoading")}</Text>
            </View>
          ) : reportsToDisplay.length === 0 ? (
            <View className="bg-white p-8 rounded-2xl items-center mt-4 shadow-sm">
              <Ionicons name="document-text-outline" size={54} color="#9ca3af" />
              <Text className="text-xl font-bold text-slate-800 mt-4 mb-2">{t("reportsNoReportsFound")}</Text>
              <Text className="text-slate-600 text-center mb-6">
                {t("reportsNoReportsForFilter", { filter: translatedFilterLabels[activeFilter] })}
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