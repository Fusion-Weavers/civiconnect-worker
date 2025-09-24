import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Alert, SafeAreaView, ScrollView, StatusBar, Text, TouchableOpacity, View } from 'react-native';

import { TASK_STATUSES } from '../../constants';
import { useAuth } from '../../contexts/AuthContext';
import { TaskService } from '../../lib/services/TaskService';
import { Report } from '../../types/worker-integration';

export default function TaskDetailScreen() {
    const { id } = useLocalSearchParams();
    const { t } = useTranslation();
    const { user } = useAuth();
    const [report, setReport] = useState<Report | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchReport = async () => {
            try {
                const fetchedReport = await TaskService.getTaskById(id as string);
                setReport(fetchedReport);
            } catch (error) {
                console.error('Error fetching report:', error);
                Alert.alert(t('error'), t('taskDetailsFetchError'));
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            fetchReport();
        }
    }, [id, t]);

    const getTranslatedStatus = (status: string) => {
        const taskStatus = status as keyof typeof TASK_STATUSES;
        if (TASK_STATUSES[taskStatus]) {
            return t(TASK_STATUSES[taskStatus].translationKey);
        }
        const keyMap: Record<string, string> = {
            Reported: "statusReported",
            "In Progress": "statusInProgress",
            Resolved: "statusResolved",
            Closed: "statusClosed",
            Assigned: "statusAssigned",
            Completed: "statusCompleted",
        };
        return t(keyMap[status] || status, status);
    };

    const getTranslatedPriority = (priority: string) => {
        const keyMap: Record<string, string> = {
            Low: "priorityLow",
            Medium: "priorityMedium",
            High: "priorityHigh",
            Critical: "priorityCritical",
        };
        return t(keyMap[priority] || priority, priority);
    };

    const getTranslatedCategory = (category: Report['category']) => {
        if (typeof category === 'object' && category.main && category.sub) {
            const mainKey = `category_${category.main}`;
            const subKey = `subcategory_${category.sub}`;
            return t('categorySubcategoryPair', {
                category: t(mainKey, category.main),
                subcategory: t(subKey, category.sub),
            });
        }
        if (typeof category === 'string') {
            const mainKey = `category_${category}`;
            return t(mainKey, category);
        }
        return t('notAvailable');
    };


    const handleStartTask = async () => {
        if (!report || !user) return;
        try {
            await TaskService.startTask(report.id, user.employeeId);
            Alert.alert(t('success'), t('taskStartedSuccess'));
            router.back();
        } catch (error) {
            console.error('Error starting task:', error);
            Alert.alert(t('error'), t('taskStartError'));
        }
    };

    const handleCompleteTask = () => {
        router.push(`/task/complete?id=${id}` as any);
    };

    const handleRejectTask = () => {
        router.push(`/task/reject?id=${id}` as any);
    };

    const isAssignedToCurrentUser = report?.assignedTo === user?.employeeId;
    const canTakeActions = isAssignedToCurrentUser && report?.status !== 'Completed' && report?.status !== 'Verified';

    if (loading) {
        return (
            <View className="flex-1 justify-center items-center bg-slate-100">
                <ActivityIndicator size="large" color="#0D9488" />
                <Text className="mt-2 text-slate-600">{t("taskDetailsLoading")}</Text>
            </View>
        );
    }

    if (!report) {
        return (
            <View className="flex-1 justify-center items-center bg-slate-100">
                <Text className="text-slate-600">{t("taskDetailsNotFound")}</Text>
            </View>
        );
    }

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
                    {/* Task Information Card */}
                    <View className="bg-white p-5 rounded-2xl shadow-sm mb-4">
                        <Text className="text-2xl font-bold text-slate-900 flex-1">{report.title}</Text>
                        <Text className="text-slate-600 text-sm mt-1">{report.location.address}</Text>

                        <View className="flex-row items-center mt-4 flex-wrap">
                            <View className={`px-3 py-1 rounded-full bg-teal-100 mr-2 mb-2`}>
                                <Text className={`text-teal-800 text-xs font-semibold`}>{getTranslatedCategory(report.category)}</Text>
                            </View>
                            <View className={`px-3 py-1 rounded-full bg-amber-100 mr-2 mb-2`}>
                                <Text className={`text-amber-800 text-xs font-semibold`}>{getTranslatedPriority(report.priority)}</Text>
                            </View>
                            <View className={`px-3 py-1 rounded-full bg-emerald-100 mr-2 mb-2`}>
                                <Text className={`text-emerald-800 text-xs font-semibold`}>{getTranslatedStatus(report.status)}</Text>
                            </View>
                        </View>

                        <Text className="text-slate-800 mt-6 text-base">{report.description}</Text>

                        {/* Assignment Information */}
                        {report.assignedTo && (
                            <View className="mt-6 p-4 bg-slate-50 rounded-xl">
                                <Text className="text-sm font-semibold text-slate-700 mb-2">{t('taskAssignedTo')}</Text>
                                <Text className="text-slate-600 text-sm">
                                    {t('assignedToLabel', { workerId: report.assignedTo })}
                                </Text>
                                {report.assignedAt && <Text className="text-slate-600 text-sm">
                                    {t('assignedAtLabel', { date: new Date(report.assignedAt).toLocaleDateString() })}
                                </Text>}
                            </View>
                        )}
                    </View>

                    {/* Action Buttons for Assigned Worker */}
                    {canTakeActions && (
                        <View className="bg-white p-5 rounded-2xl shadow-sm mb-4">
                            <Text className="text-lg font-bold text-slate-900 mb-4">{t('taskActions')}</Text>
                            <View className="flex-row flex-wrap gap-3">
                                {report.status === 'Assigned' && <TouchableOpacity
                                    onPress={handleStartTask}
                                    className="flex-row items-center bg-teal-600 px-4 py-3 rounded-xl flex-1 min-w-[140px]"
                                >
                                    <Ionicons name="play" size={20} color="white" />
                                    <Text className="text-white font-semibold ml-2">{t('startTask')}</Text>
                                </TouchableOpacity>}

                                {report.status === 'In Progress' && <TouchableOpacity
                                    onPress={handleCompleteTask}
                                    className="flex-row items-center bg-green-600 px-4 py-3 rounded-xl flex-1 min-w-[140px]"
                                >
                                    <Ionicons name="checkmark" size={20} color="white" />
                                    <Text className="text-white font-semibold ml-2">{t('completeTask')}</Text>
                                </TouchableOpacity>}

                                <TouchableOpacity
                                    onPress={handleRejectTask}
                                    className="flex-row items-center bg-red-600 px-4 py-3 rounded-xl flex-1 min-w-[140px]"
                                >
                                    <Ionicons name="close" size={20} color="white" />
                                    <Text className="text-white font-semibold ml-2">{t('rejectTask')}</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    )}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}