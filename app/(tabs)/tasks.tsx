import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { collection, getDocs, limit, onSnapshot, orderBy, query, where } from "firebase/firestore";
import React, { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, ScrollView, StatusBar, Text, TouchableOpacity, View } from "react-native";
import TaskCard from "../../components/TaskCard";
import { useAuth } from "../../contexts/AuthContext";
import { db } from "../../lib/firebase";
import { IssueReport } from "../../types";
import { Report } from "../../types/worker-integration";
import { inspectFirebaseData } from "../../utils/firebaseInspector";

type TaskStatus = 'All' | 'pending' | 'active' | 'completed' | 'rejected';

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

    // Convert IssueReport to Report format for the new TaskCard
    const convertIssueReportToReport = (issue: IssueReport): Report => {
        return {
            id: issue.id,
            title: issue.title,
            description: issue.description || '',
            category: issue.category,
            status: issue.status as string,
            priority: issue.priority as 'Low' | 'Medium' | 'High' | 'Critical',
            location: {
                address: issue.location.address,
                lat: issue.location.lat,
                lng: issue.location.lng,
                districtId: ''  // Default empty since IssueReport doesn't have this
            },
            attachments: issue.images || [],
            images: issue.images || [],
            assignedTo: typeof issue.assignedTo === 'string' ? issue.assignedTo : issue.assignedTo?.workerId,
            assignedAt: issue.assignedTo?.assignedAt || new Date(issue.createdAt),
            createdAt: new Date(issue.createdAt),
            updatedAt: new Date(issue.updatedAt || issue.createdAt),
            userId: issue.reporter?.userId || '',
            districtId: '' // Default empty since IssueReport doesn't have this
        };
    };

    useEffect(() => {
        if (!user?.employeeId) return;

        let isActive = true; // Flag to prevent state updates after cleanup

        setLoading(true);
        const reportsCollection = collection(db, "reports");

        console.log(`🔍 Searching for tasks for worker: ${user.employeeId}`);

        // Call inspector to see all data
        inspectFirebaseData();

        // Try multiple query patterns to find where tasks are stored
        const tryQueries = async () => {
            try {
                // Pattern 1: assignedTo (direct string field) - This should be the correct one!
                console.log('📋 Trying: assignedTo (direct string) query...');
                const q1 = query(reportsCollection, where("assignedTo", "==", user.employeeId));
                const snapshot1 = await getDocs(q1);
                console.log(`Found ${snapshot1.size} tasks with assignedTo`);

                // Pattern 2: assignedTo.workerId (nested object)
                console.log('📋 Trying: assignedTo.workerId query...');
                const q2 = query(reportsCollection, where("assignedTo.workerId", "==", user.employeeId));
                const snapshot2 = await getDocs(q2);
                console.log(`Found ${snapshot2.size} tasks with assignedTo.workerId`);

                // Pattern 3: assignedWorkerId (direct field)
                console.log('📋 Trying: assignedWorkerId query...');
                const q3 = query(reportsCollection, where("assignedWorkerId", "==", user.employeeId));
                const snapshot3 = await getDocs(q3);
                console.log(`Found ${snapshot3.size} tasks with assignedWorkerId`);

                // Pattern 4: Check all tasks and log their structure
                console.log('📋 Getting all tasks to analyze structure...');
                const allTasksQuery = query(reportsCollection, limit(5));
                const allSnapshot = await getDocs(allTasksQuery);

                console.log(`📊 Total tasks found: ${allSnapshot.size}`);
                allSnapshot.docs.forEach((doc: any, index: number) => {
                    const data = doc.data();
                    console.log(`📄 Task ${index + 1} (${doc.id}):`, {
                        assignedTo: data.assignedTo,
                        assignedWorkerId: data.assignedWorkerId,
                        status: data.status,
                        title: data.title
                    });
                });

                // Use the pattern that found results, prioritizing direct assignedTo
                let finalQuery;
                if (snapshot1.size > 0) {
                    console.log('✅ Using assignedTo (direct string) pattern');
                    finalQuery = query(reportsCollection, where("assignedTo", "==", user.employeeId), orderBy("createdAt", "desc"));
                } else if (snapshot2.size > 0) {
                    console.log('✅ Using assignedTo.workerId pattern');
                    finalQuery = query(reportsCollection, where("assignedTo.workerId", "==", user.employeeId), orderBy("createdAt", "desc"));
                } else if (snapshot3.size > 0) {
                    console.log('✅ Using assignedWorkerId pattern');
                    finalQuery = query(reportsCollection, where("assignedWorkerId", "==", user.employeeId), orderBy("createdAt", "desc"));
                } else {
                    console.log('⚠️ No tasks found with any pattern, using assignedTo as default');
                    finalQuery = query(reportsCollection, where("assignedTo", "==", user.employeeId), orderBy("createdAt", "desc"));
                }

                // Set up real-time listener
                const unsubscribe = onSnapshot(finalQuery, (querySnapshot) => {
                    if (!isActive) return; // Don't update state if component is unmounted/logged out

                    setError(null);
                    const tasksData: IssueReport[] = querySnapshot.docs.map(doc => {
                        const data = doc.data();
                        return {
                            ...data,
                            id: doc.id
                        } as IssueReport;
                    });

                    if (isActive) {
                        setAllTasks(tasksData);
                        console.log(`📈 Real-time update: Found ${tasksData.length} tasks for worker ${user.employeeId}`);
                        setLoading(false);
                    }
                }, (err) => {
                    if (!isActive) return;
                    console.error("❌ Error fetching tasks: ", err);
                    setError(t("tasksErrorBody"));
                    setLoading(false);
                });

                return unsubscribe;
            } catch (error) {
                console.error("❌ Error in tryQueries:", error);
                setLoading(false);
                setError("Failed to fetch tasks");
            }
        };

        const unsubscribePromise = tryQueries();

        return () => {
            isActive = false;
            unsubscribePromise.then(unsubscribe => {
                if (unsubscribe) unsubscribe();
            });
        };
    }, [user, t]);

    const tasksToDisplay = useMemo(() => {
        let filtered = allTasks;

        if (activeFilter !== 'All') {
            filtered = filtered.filter(task => {
                const taskStatus = (task.status as any)?.toLowerCase() || 'pending';
                return taskStatus === activeFilter;
            });
        }

        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(task =>
                task.title.toLowerCase().includes(query) ||
                task.id.toLowerCase().includes(query) ||
                task.location.address.toLowerCase().includes(query)
            );
        }

        return filtered.sort((a, b) => {
            // First sort by task priority: In Progress and pending tasks at top, verified at bottom
            const getStatusPriority = (status: string) => {
                const statusLower = status.toLowerCase();
                if (statusLower === 'in progress') return 0;
                if (statusLower === 'pending' || statusLower === 'reported') return 1;
                if (statusLower === 'verified') return 3;
                return 2; // Other statuses (completed, rejected, etc.) in between
            };

            const statusPriorityDiff = getStatusPriority(a.status) - getStatusPriority(b.status);
            if (statusPriorityDiff !== 0) return statusPriorityDiff;

            // If same status priority, sort by creation date (newest first)
            return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        });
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
                    <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm">
                        <View className="flex-row items-center">
                            <Ionicons name="search-outline" size={20} color="#94a3b8" />
                            <Text className="flex-1 ml-3 text-slate-500" onPress={() => {/* Implement search */ }}>
                                {searchQuery || t("tasksSearchPlaceholder")}
                            </Text>
                        </View>
                    </View>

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
                            title: t("mockTaskTitle"),
                            description: t("mockTaskDescription"),
                            location: {
                                lat: 22.5726,
                                lng: 88.3639,
                                address: t("mockTaskAddress"),
                                districtId: "district-1"
                            },
                            category: {
                                main: "publicWorks",
                                sub: t("mockTaskCategorySub"),
                            },
                            status: "pending",
                            priority: "Medium" as 'Medium',
                            createdAt: new Date(),
                            updatedAt: new Date(),
                            assignedTo: user?.employeeId || "worker-1",
                            assignedAt: new Date(),
                            attachments: [],
                            images: [],
                            userId: "system",
                            districtId: "district-1"
                        }} />
                    ) : (
                        <>
                            <Text className="text-slate-600 mb-4">
                                {t("tasksShowingResults", { count: tasksToDisplay.length })}
                            </Text>
                            {tasksToDisplay.map(task => (
                                <TaskCard
                                    key={task.id}
                                    task={convertIssueReportToReport(task)}
                                />
                            ))}
                        </>
                    )}
                </View>
            </ScrollView>
        </View>
    );
}