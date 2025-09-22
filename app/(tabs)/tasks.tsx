import { Ionicons } from "@expo/vector-icons";
import { router, useRootNavigationState } from "expo-router";
import { collection, doc, onSnapshot, orderBy, query, updateDoc, where } from "firebase/firestore";
import React, { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Alert, ScrollView, StatusBar, Text, TouchableOpacity, View } from "react-native";
import { useAuth } from "../../contexts/AuthContext";
import { db } from "../../lib/firebase";
import { IssueReport } from "../../types";

type TaskStatusFilter = 'All' | 'pending' | 'active' | 'completed' | 'rejected';

const TaskCard = ({ report }: { report: IssueReport }) => {
    const { t } = useTranslation();

    const getTranslatedStatus = (status: string) => {
        const keyMap: Record<string, string> = {
            pending: "task_status_pending",
            active: "task_status_active",
            completed: "task_status_completed",
            rejected: "task_status_rejected",
            Reported: "reportsStatusReported",
            "In Progress": "reportsStatusInProgress",
            Resolved: "reportsStatusResolved",
            Closed: "reportsStatusClosed",
        };
        return t(keyMap[status] || status);
    };

    const statusColors: Record<string, string> = {
        pending: "bg-amber-100 text-amber-800",
        active: "bg-sky-100 text-sky-800",
        completed: "bg-emerald-100 text-emerald-800",
        rejected: "bg-red-100 text-red-800",
        Reported: "bg-amber-100 text-amber-800",
        Resolved: "bg-emerald-100 text-emerald-800",
        "In Progress": "bg-sky-100 text-sky-800",
        Closed: "bg-slate-100 text-slate-800",
    };
    const statusIcons: Record<string, string> = {
        pending: "time-outline",
        active: "play-circle-outline",
        completed: "checkmark-circle-outline",
        rejected: "close-circle-outline",
        Reported: "hourglass-outline",
        Resolved: "checkmark-circle-outline",
        "In Progress": "build-outline",
        Closed: "trash-outline",
    };
    const statusIconColors: Record<string, string> = {
        pending: '#f59e0b',
        active: '#0ea5e9',
        completed: '#10b981',
        rejected: '#dc2626',
        Reported: '#f59e0b',
        Resolved: '#10b981',
        "In Progress": '#0ea5e9',
        Closed: '#64748b',
    };

    const isMock = report.id === 'mock-task-01';
    const currentStatus = (report.status as any) || 'pending';
    const statusColorClass = statusColors[currentStatus] || 'bg-slate-200 text-slate-800';
    const statusIconName = statusIcons[currentStatus] || 'help-circle-outline';
    const statusIconColor = statusIconColors[currentStatus] || '#64748b';
    const statusTextColor = statusColorClass.split(' ')[1] || 'text-slate-800';

    const handleStartTask = async () => {
        const reportRef = doc(db, "reports", report.id);
        try {
            await updateDoc(reportRef, { status: 'active' });
        } catch (e) {
            console.error(e);
            Alert.alert(t("reportsErrorTitle"), t("reportsAlertUpdateError"));
        }
    };

    const handleCompleteTask = async () => {
        const reportRef = doc(db, "reports", report.id);
        try {
            await updateDoc(reportRef, { status: 'completed' });
        } catch (e) {
            console.error(e);
            Alert.alert(t("reportsErrorTitle"), t("reportsAlertUpdateError"));
        }
    };

    const handleRejectTask = async () => {
        Alert.alert("Reject Task", "Are you sure you want to reject this task?", [
            { text: t("cancel"), style: "cancel" },
            {
                text: "Reject",
                style: "destructive",
                onPress: async () => {
                    const reportRef = doc(db, "reports", report.id);
                    try {
                        await updateDoc(reportRef, { status: 'rejected' });
                    } catch (e) {
                        console.error(e);
                        Alert.alert(t("reportsErrorTitle"), t("reportsAlertUpdateError"));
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
                        <Ionicons name={statusIconName as any} size={12} color={statusIconColor} />
                        <Text className={`text-xs font-semibold ml-1.5 ${statusTextColor}`}>{getTranslatedStatus(currentStatus)}</Text>
                    </View>
                </View>
                <View className="border-t border-slate-100 mt-3 pt-2 flex-row justify-between items-center">
                    <Text className="text-xs text-slate-400">{new Date(report.createdAt).toLocaleDateString()}</Text>
                    {!isMock ? <Ionicons name="chevron-forward" size={20} color="#94a3b8" /> : null}
                </View>
            </TouchableOpacity>
            {currentStatus === 'pending' && !isMock ? (
                <View className="border-t border-slate-100 mt-3 pt-3 flex-row justify-end space-x-2 gap-2">
                    <TouchableOpacity onPress={handleStartTask} className="bg-sky-100 px-3 py-1.5 rounded-lg flex-row items-center">
                        <Ionicons name="play-outline" size={16} color="#0ea5e9" />
                        <Text className="text-sky-800 font-semibold text-xs ml-1">Start Task</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={handleRejectTask} className="bg-red-100 px-3 py-1.5 rounded-lg flex-row items-center">
                        <Ionicons name="close-outline" size={16} color="#DC2626" />
                        <Text className="text-red-700 font-semibold text-xs ml-1">Reject</Text>
                    </TouchableOpacity>
                </View>
            ) : currentStatus === 'active' && !isMock ? (
                <View className="border-t border-slate-100 mt-3 pt-3 flex-row justify-end">
                    <TouchableOpacity onPress={handleCompleteTask} className="bg-emerald-100 px-3 py-1.5 rounded-lg flex-row items-center">
                        <Ionicons name="checkmark-done-outline" size={16} color="#10b981" />
                        <Text className="text-emerald-800 font-semibold text-xs ml-1">Complete Task</Text>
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

export default function TasksScreen() {
    const { t } = useTranslation();
    const { isAuthenticated, isGuestMode, user } = useAuth();
    const [allTasks, setAllTasks] = useState<IssueReport[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [activeFilter, setActiveFilter] = useState<TaskStatusFilter>('All');

    const navigationState = useRootNavigationState();

    useEffect(() => {
        if (!navigationState?.key || !user?.id) return;

        setLoading(true);
        const reportsCollection = collection(db, "reports");
        const q = query(reportsCollection, where("assignedWorkerId", "==", user.id), orderBy("createdAt", "desc"));

        const unsubscribe = onSnapshot(q, (querySnapshot) => {
            setError(null);
            if (querySnapshot.empty) {
                const mockTask: IssueReport = {
                    id: 'mock-task-01',
                    title: "Welcome to your task dashboard!",
                    description: "",
                    category: { main: "other", sub: "" },
                    status: "pending",
                    priority: "Medium",
                    reporter: { isAnonymized: false },
                    location: { address: "Tap a task to view details and get started", lat: 0, lng: 0 },
                    images: [],
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                    comments: [],
                    internalNotes: [],
                    eventLog: [],
                };
                setAllTasks([mockTask]);
            } else {
                const tasksData: IssueReport[] = querySnapshot.docs.map(doc => doc.data() as IssueReport);
                setAllTasks(tasksData);
            }
            setLoading(false);
        }, (err) => {
            console.error("Error fetching tasks: ", err);
            setError(t("reportsErrorBody"));
            setLoading(false);
        });

        return () => unsubscribe();
    }, [user, navigationState?.key, t]);

    const tasksToDisplay = useMemo(() => {
        const filtered = activeFilter === 'All'
            ? allTasks
            : allTasks.filter(r => (r.status as any) === activeFilter || r.status === activeFilter);
        return filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }, [allTasks, activeFilter]);

    const handleSignIn = () => router.push("/(auth)/login");

    const filterOptions: TaskStatusFilter[] = ['All', 'pending', 'active', 'completed', 'rejected'];
    const translatedFilterLabels: Record<TaskStatusFilter, string> = {
        All: t("reportsStatusAll"),
        pending: t("task_status_pending"),
        active: t("task_status_active"),
        completed: t("task_status_completed"),
        rejected: t("task_status_rejected"),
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
                        <Text className="text-3xl font-bold text-white mb-1">My Tasks</Text>
                        <Text className="text-base text-teal-100">Manage your assigned tasks</Text>
                    </View>
                </View>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 80 }}>
                <View className="p-6">
                    <View className="mb-6">
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingVertical: 4, gap: 8 }}>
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
                    ) : tasksToDisplay.length === 0 ? (
                        <View className="bg-white p-8 rounded-2xl items-center mt-4 shadow-sm">
                            <Ionicons name="document-text-outline" size={54} color="#9ca3af" />
                            <Text className="text-xl font-bold text-slate-800 mt-4 mb-2">No Tasks Found</Text>
                            <Text className="text-slate-600 text-center mb-6">
                                {`There are no tasks matching the "${translatedFilterLabels[activeFilter]}" filter.`}
                            </Text>
                        </View>
                    ) : (
                        tasksToDisplay.map(task => <TaskCard key={task.id} report={task} />)
                    )}
                </View>
            </ScrollView>
        </View>
    );
}