import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { collection, onSnapshot, orderBy, query, where } from "firebase/firestore";
import React, { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Alert, ScrollView, StatusBar, Text, TouchableOpacity, View } from "react-native";
import { TASK_STATUSES } from "../../constants";
import { useAuth } from "../../contexts/AuthContext";
import { db } from "../../lib/firebase";
import { IssueReport } from "../../types";

type TaskStatus = 'All' | 'pending' | 'active' | 'completed' | 'rejected';

const TaskCard = ({ task }: { task: IssueReport }) => {
    const { t } = useTranslation();

    const getTranslatedStatus = (status: string) => {
        const statusKey = status.toLowerCase() as keyof typeof TASK_STATUSES;
        return t(TASK_STATUSES[statusKey]?.translationKey || status);
    };

    const statusColors: Record<string, string> = {
        pending: "bg-slate-100 text-slate-800",
        active: "bg-sky-100 text-sky-800",
        completed: "bg-emerald-100 text-emerald-800",
        rejected: "bg-red-100 text-red-800",
    };

    const statusIcons: Record<string, keyof typeof Ionicons.glyphMap> = {
        pending: "time-outline",
        active: "play-circle-outline",
        completed: "checkmark-circle-outline",
        rejected: "close-circle-outline",
    };

    const statusIconColors: Record<string, string> = {
        pending: '#64748b',
        active: '#0ea5e9',
        completed: '#10b981',
        rejected: '#dc2626',
    };

    const currentStatus = (task.status as any)?.toLowerCase() || 'pending';
    const statusColorClass = statusColors[currentStatus] || 'bg-slate-200 text-slate-800';
    const statusIconName = statusIcons[currentStatus] || 'help-circle-outline';
    const statusIconColor = statusIconColors[currentStatus] || '#64748b';
    const statusTextColor = statusColorClass.split(' ')[1] || 'text-slate-800';

    const getPriorityColor = (priority: string) => {
        switch (priority) {
            case 'Critical': return '#dc2626';
            case 'High': return '#ea580c';
            case 'Medium': return '#ca8a04';
            case 'Low': return '#16a34a';
            default: return '#64748b';
        }
    };

    const handleViewTask = () => {
        router.push(`/report/${task.id}`);
    };

    const handleStartTask = async () => {
        // Update task status to active
        // This would be implemented with proper task management
        Alert.alert(t("taskStartTitle"), t("taskStartMessage"));
    };

    return (
        <View className="bg-white p-4 rounded-2xl mb-4 shadow-sm">
            <TouchableOpacity onPress={handleViewTask}>
                <View className="flex-row items-start">
                    <View className="flex-1">
                        <View className="flex-row items-center mb-2">
                            <Text className="text-base font-bold text-slate-800 leading-snug flex-1">
                                <Text className="text-teal-600 font-bold">#{task.id} </Text>{task.title}
                            </Text>
                            <View
                                className="w-3 h-3 rounded-full ml-2"
                                style={{ backgroundColor: getPriorityColor(task.priority) }}
                            />
                        </View>
                        <Text className="text-sm text-slate-500 mt-1">{task.location.address}</Text>
                        <Text className="text-xs text-slate-400 mt-1">
                            {new Date(task.createdAt).toLocaleDateString()} • {task.priority} Priority
                        </Text>
                    </View>
                    <View className={`flex-row items-center rounded-full px-2.5 py-1 ml-2 ${statusColorClass}`}>
                        <Ionicons name={statusIconName} size={12} color={statusIconColor} />
                        <Text className={`text-xs font-semibold ml-1.5 ${statusTextColor}`}>
                            {getTranslatedStatus(currentStatus)}
                        </Text>
                    </View>
                </View>
                <View className="border-t border-slate-100 mt-3 pt-2 flex-row justify-between items-center">
                    <Text className="text-xs text-slate-400">
                        Category: {task.category.main}
                    </Text>
                    <Ionicons name="chevron-forward" size={20} color="#94a3b8" />
                </View>
            </TouchableOpacity>

            {/* Task Actions */}
            {(currentStatus === 'pending') && (
                <View className="border-t border-slate-100 mt-3 pt-3 flex-row justify-end space-x-2 gap-2">
                    <TouchableOpacity
                        onPress={handleStartTask}
                        className="bg-teal-100 px-3 py-1.5 rounded-lg flex-row items-center"
                    >
                        <Ionicons name="play-outline" size={16} color="#0D9488" />
                        <Text className="text-teal-800 font-semibold text-xs ml-1">{t("taskStart")}</Text>
                    </TouchableOpacity>
                </View>
            )}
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
    const { isAuthenticated, user } = useAuth();
    const [allTasks, setAllTasks] = useState<IssueReport[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [activeFilter, setActiveFilter] = useState<TaskStatus>('All');
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        if (!user?.id) return;

        setLoading(true);
        const reportsCollection = collection(db, "reports");
        const q = query(reportsCollection, where("assignedWorkerId", "==", user.id), orderBy("createdAt", "desc"));

        const unsubscribe = onSnapshot(q, (querySnapshot) => {
            setError(null);
            const tasksData: IssueReport[] = querySnapshot.docs.map(doc => doc.data() as IssueReport);
            setAllTasks(tasksData);
            setLoading(false);
        }, (err) => {
            console.error("Error fetching tasks: ", err);
            setError(t("tasksErrorBody"));
            setLoading(false);
        });

        return () => unsubscribe();
    }, [user, t]);

    const tasksToDisplay = useMemo(() => {
        let filtered = allTasks;

        // Filter by status
        if (activeFilter !== 'All') {
            filtered = filtered.filter(task => {
                const taskStatus = (task.status as any)?.toLowerCase() || 'pending';
                return taskStatus === activeFilter;
            });
        }

        // Filter by search query
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(task =>
                task.title.toLowerCase().includes(query) ||
                task.id.toLowerCase().includes(query) ||
                task.location.address.toLowerCase().includes(query)
            );
        }

        return filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }, [allTasks, activeFilter, searchQuery]);

    const handleSignIn = () => router.push("/(auth)/login");

    const filterOptions: TaskStatus[] = ['All', 'pending', 'active', 'completed', 'rejected'];
    const translatedFilterLabels: Record<TaskStatus, string> = {
        All: t("tasksStatusAll"),
        pending: t("task_status_pending"),
        active: t("task_status_active"),
        completed: t("task_status_completed"),
        rejected: t("task_status_rejected"),
    };

    if (!isAuthenticated) {
        return (
            <View className="flex-1 bg-slate-100">
                <View className="flex-1 justify-center items-center p-8">
                    <StatusBar barStyle="dark-content" />
                    <View className="bg-white p-8 rounded-2xl items-center w-full shadow-md">
                        <Ionicons name="lock-closed-outline" size={54} color="#475569" />
                        <Text className="text-xl font-bold text-slate-800 mt-4 mb-2">{t("tasksSignInRequiredTitle")}</Text>
                        <Text className="text-slate-600 text-center mb-6">{t("tasksSignInRequiredBody")}</Text>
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
                        <Text className="text-3xl font-bold text-white mb-1">{t("tasksTitle")}</Text>
                        <Text className="text-base text-teal-100">{t("tasksSubtitle")}</Text>
                    </View>
                    <TouchableOpacity className="bg-teal-500 p-2.5 rounded-full">
                        <Ionicons name="funnel-outline" size={22} color="white" />
                    </TouchableOpacity>
                </View>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 80 }}>
                <View className="p-6">
                    {/* Search Bar */}
                    <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm">
                        <View className="flex-row items-center">
                            <Ionicons name="search-outline" size={20} color="#94a3b8" />
                            <Text className="flex-1 ml-3 text-slate-500" onPress={() => {/* Implement search */ }}>
                                {searchQuery || t("tasksSearchPlaceholder")}
                            </Text>
                        </View>
                    </View>

                    {/* Filter Buttons */}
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
                            <Text className="text-red-700 font-semibold">{t("tasksErrorTitle")}</Text>
                            <Text className="text-red-600 mt-1">{error}</Text>
                        </View>
                    ) : loading ? (
                        <View className="items-center justify-center pt-16">
                            <ActivityIndicator size="large" color="#0D9488" />
                            <Text className="text-slate-500 mt-4">{t("tasksLoading")}</Text>
                        </View>
                    ) : tasksToDisplay.length === 0 ? (
                        <TaskCard key="mock-task-1" task={{
                            id: "mock-task-1",
                            title: "Welcome! This is a mock task.",
                            description: "This is a sample task to show you how the task screen works. You can view task details, start tasks, and complete them.",
                            location: {
                                latitude: 20.5937,
                                longitude: 78.9629,
                                address: "India",
                            },
                            category: {
                                main: "General",
                                sub: "Other",
                            },
                            status: "pending",
                            priority: "Medium",
                            createdAt: new Date().toISOString(),
                            updatedAt: new Date().toISOString(),
                            reporterId: "system",
                            assignedWorkerId: user?.id || "worker-1",
                            media: [],
                        }} />
                    ) : (
                        <>
                            <Text className="text-slate-600 mb-4">
                                {t("tasksShowingResults", { count: tasksToDisplay.length })}
                            </Text>
                            {tasksToDisplay.map(task => <TaskCard key={task.id} task={task} />)}
                        </>
                    )}
                </View>
            </ScrollView>
        </View>
    );
}