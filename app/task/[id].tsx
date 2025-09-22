import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Alert, SafeAreaView, ScrollView, StatusBar, Text, TouchableOpacity, View } from 'react-native';

import CommentForm from '../../components/CommentForm';
import CommentList from '../../components/CommentList';
import { TASK_STATUSES } from '../../constants';
import { useAuth } from '../../contexts/AuthContext';
import { commentDB, reportDB } from '../../lib/database';
import { Comment, IssueReport } from '../../types';

export default function TaskDetailScreen() {
    const { id } = useLocalSearchParams();
    const { t } = useTranslation();
    const { user } = useAuth();
    const [report, setReport] = useState<IssueReport | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchReport = async () => {
            try {
                const fetchedReport = await reportDB.getById(id as string);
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
        // Fallback for report statuses
        const keyMap: Record<string, string> = {
            Reported: "statusReported",
            "In Progress": "statusInProgress",
            Resolved: "statusResolved",
            Closed: "statusClosed",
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

    const handleStartTask = () => {
        // Navigate to task completion workflow
        router.push(`/task/complete?id=${id}` as any);
    };

    const handleCompleteTask = () => {
        // Navigate to task completion workflow
        router.push(`/task/complete?id=${id}` as any);
    };

    const handleRejectTask = () => {
        // Navigate to task rejection workflow
        router.push(`/task/reject?id=${id}` as any);
    };

    const handleCallReporter = () => {
        if (report?.reporter.contact) {
            const phoneNumber = report.reporter.contact.replace(/\D/g, ''); // Remove non-digits
            Linking.openURL(`tel:${phoneNumber}`);
        } else {
            Alert.alert(t('error'), t('noContactInfo'));
        }
    };

    const handleSmsReporter = () => {
        if (report?.reporter.contact) {
            const phoneNumber = report.reporter.contact.replace(/\D/g, ''); // Remove non-digits
            Linking.openURL(`sms:${phoneNumber}`);
        } else {
            Alert.alert(t('error'), t('noContactInfo'));
        }
    };

    const isAssignedToCurrentUser = report?.assignedTo?.workerId === user?.id;
    const canTakeActions = isAssignedToCurrentUser && report?.assignedTo?.status !== 'completed' && report?.assignedTo?.status !== 'rejected';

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
                    {/* Task Information Card */}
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

                        {/* Assignment Information */}
                        {report.assignedTo && (
                            <View className="mt-6 p-4 bg-slate-50 rounded-xl">
                                <Text className="text-sm font-semibold text-slate-700 mb-2">{t('taskAssignedTo')}</Text>
                                <Text className="text-slate-600 text-sm">
                                    {t('assignedAt')}: {new Date(report.assignedTo.assignedAt).toLocaleDateString()}
                                </Text>
                                {report.assignedTo.dueDate && (
                                    <Text className="text-slate-600 text-sm">
                                        {t('dueDate')}: {new Date(report.assignedTo.dueDate).toLocaleDateString()}
                                    </Text>
                                )}
                                <Text className="text-slate-600 text-sm">
                                    {t('taskPriority')}: {getTranslatedPriority(report.assignedTo.priority)}
                                </Text>
                            </View>
                        )}
                    </View>

                    {/* Action Buttons for Assigned Worker */}
                    {canTakeActions && (
                        <View className="bg-white p-5 rounded-2xl shadow-sm mb-4">
                            <Text className="text-lg font-bold text-slate-900 mb-4">{t('taskActions')}</Text>
                            <View className="flex-row flex-wrap gap-3">
                                <TouchableOpacity
                                    onPress={handleStartTask}
                                    className="flex-row items-center bg-teal-600 px-4 py-3 rounded-xl flex-1 min-w-[140px]"
                                >
                                    <Ionicons name="play" size={20} color="white" />
                                    <Text className="text-white font-semibold ml-2">{t('startTask')}</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    onPress={handleCompleteTask}
                                    className="flex-row items-center bg-green-600 px-4 py-3 rounded-xl flex-1 min-w-[140px]"
                                >
                                    <Ionicons name="checkmark" size={20} color="white" />
                                    <Text className="text-white font-semibold ml-2">{t('completeTask')}</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    onPress={handleRejectTask}
                                    className="flex-row items-center bg-red-600 px-4 py-3 rounded-xl flex-1 min-w-[140px]"
                                >
                                    <Ionicons name="close" size={20} color="white" />
                                    <Text className="text-white font-semibold ml-2">{t('rejectTask')}</Text>
                                </TouchableOpacity>
                            </View>

                            {/* Communication Buttons */}
                            <View className="flex-row gap-3 mt-3">
                                <TouchableOpacity
                                    onPress={handleCallReporter}
                                    className="flex-row items-center bg-blue-600 px-4 py-3 rounded-xl flex-1"
                                >
                                    <Ionicons name="call" size={20} color="white" />
                                    <Text className="text-white font-semibold ml-2">{t('callReporter')}</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    onPress={handleSmsReporter}
                                    className="flex-row items-center bg-blue-500 px-4 py-3 rounded-xl flex-1"
                                >
                                    <Ionicons name="chatbubble" size={20} color="white" />
                                    <Text className="text-white font-semibold ml-2">{t('smsReporter')}</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    )}

                    {/* Task History */}
                    {report.eventLog && report.eventLog.length > 0 ? (
                        <View className="mt-4 p-5 bg-white rounded-2xl shadow-sm">
                            <Text className="text-xl font-bold text-slate-900 mb-4">{t("taskHistory")}</Text>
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

                    {/* Comments Section */}
                    <View className="mt-4 p-5 bg-white rounded-2xl shadow-sm">
                        <Text className="text-xl font-bold text-slate-900">{t("taskComments")}</Text>
                        <CommentList reportId={report.id} />
                        <CommentForm reportId={report.id} onCommentAdded={handleCommentAdded} />
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}