import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, RefreshControl, SafeAreaView, ScrollView, StatusBar, Text, TouchableOpacity, View } from 'react-native';
import { PerformanceCard } from '../../components/worker/PerformanceCard';
import { useAuth } from '../../contexts/AuthContext';
import { PerformanceMetrics, PerformanceService } from '../../lib/services/PerformanceService';

export default function PerformanceScreen() {
    const { t } = useTranslation();
    const router = useRouter();
    const { user } = useAuth();
    const [performanceHistory, setPerformanceHistory] = useState<PerformanceMetrics[]>([]);
    const [currentMonthPerformance, setCurrentMonthPerformance] = useState<PerformanceMetrics | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchPerformanceData = async () => {
        if (!user?.uid) return;

        try {
            // Fetch current month performance
            const currentMonth = await PerformanceService.getCurrentMonthPerformance(user.uid);
            setCurrentMonthPerformance(currentMonth);

            // Fetch performance history (last 12 months)
            const history = await PerformanceService.getPerformanceHistory(user.uid);
            setPerformanceHistory(history);
        } catch (error) {
            console.error('Error fetching performance data:', error);
        }
    };

    useEffect(() => {
        const loadData = async () => {
            setLoading(true);
            await fetchPerformanceData();
            setLoading(false);
        };

        loadData();
    }, [user]);

    const onRefresh = async () => {
        setRefreshing(true);
        await fetchPerformanceData();
        setRefreshing(false);
    };

    const getOverallRating = () => {
        if (performanceHistory.length === 0) return 'N/A';

        const avgCompletion = performanceHistory.reduce((acc, curr) => {
            const rate = curr.totalAssigned > 0 ? (curr.completedTasks / curr.totalAssigned) * 100 : 0;
            return acc + rate;
        }, 0) / performanceHistory.length;

        if (avgCompletion >= 90) return t('qualityExcellent');
        if (avgCompletion >= 75) return t('qualityGood');
        if (avgCompletion >= 60) return t('qualityAverage');
        return t('qualityNeedsImprovement');
    };

    const getRatingColor = (rating: string) => {
        switch (rating) {
            case t('qualityExcellent'): return 'text-green-600';
            case t('qualityGood'): return 'text-blue-600';
            case t('qualityAverage'): return 'text-yellow-600';
            default: return 'text-red-600';
        }
    };

    if (loading) {
        return (
            <SafeAreaView className="flex-1 bg-slate-100">
                <StatusBar barStyle="dark-content" />
                <View className="flex-1 justify-center items-center">
                    <ActivityIndicator size="large" color="#0D9488" />
                    <Text className="mt-2 text-slate-600">{t('loadingPerformance')}</Text>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView className="flex-1 bg-slate-100">
            <StatusBar barStyle="dark-content" />

            {/* Header */}
            <View className="flex-row justify-between items-center bg-white p-4 border-b border-slate-200">
                <View className="flex-row items-center">
                    <TouchableOpacity onPress={() => router.back()} className="mr-3">
                        <Ionicons name="arrow-back" size={24} color="#374151" />
                    </TouchableOpacity>
                    <Text className="text-xl font-bold text-slate-900">{t('myPerformance')}</Text>
                </View>
                <TouchableOpacity onPress={onRefresh} className="p-2">
                    <Ionicons name="refresh" size={20} color="#6b7280" />
                </TouchableOpacity>
            </View>

            <ScrollView
                className="flex-1"
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
            >
                {/* Overall Performance Summary */}
                <View className="bg-white m-4 rounded-2xl p-5 shadow-sm">
                    <View className="flex-row items-center mb-4">
                        <Ionicons name="trophy" size={24} color="#0d9488" />
                        <Text className="text-lg font-bold text-slate-900 ml-2">{t('overallRating')}</Text>
                    </View>

                    <View className="flex-row justify-between items-center">
                        <View>
                            <Text className={`text-2xl font-bold ${getRatingColor(getOverallRating())}`}>
                                {getOverallRating()}
                            </Text>
                            <Text className="text-sm text-slate-500 mt-1">
                                {t('basedOnLastMonths', { count: performanceHistory.length })}
                            </Text>
                        </View>

                        <View className="items-end">
                            <Text className="text-sm text-slate-600">{t('totalTasksCompleted')}</Text>
                            <Text className="text-xl font-bold text-slate-900">
                                {performanceHistory.reduce((acc, curr) => acc + curr.completedTasks, 0)}
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Current Month Performance */}
                <View className="px-4">
                    <Text className="text-lg font-bold text-slate-900 mb-3">{t('currentMonth')}</Text>
                    {currentMonthPerformance ? (
                        <PerformanceCard metrics={currentMonthPerformance} isCurrentMonth={true} />
                    ) : (
                        <View className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 mb-4">
                            <View className="items-center py-8">
                                <Ionicons name="bar-chart-outline" size={48} color="#9ca3af" />
                                <Text className="text-slate-500 text-center mt-3">
                                    {t('noPerformanceDataThisMonth')}
                                </Text>
                                <Text className="text-slate-400 text-center text-sm mt-1">
                                    {t('completeTasksToSeeMetrics')}
                                </Text>
                            </View>
                        </View>
                    )}
                </View>

                {/* Performance History */}
                {performanceHistory.length > 0 && (
                    <View className="px-4">
                        <Text className="text-lg font-bold text-slate-900 mb-3">{t('monthlyPerformanceHistory')}</Text>
                        {performanceHistory
                            .filter(metrics => !(
                                metrics.month === new Date().toLocaleString('default', { month: 'long' }) &&
                                metrics.year === new Date().getFullYear()
                            ))
                            .map((metrics, index) => (
                                <PerformanceCard key={`${metrics.year}-${metrics.month}`} metrics={metrics} />
                            ))
                        }
                    </View>
                )}

                {/* Empty State for No History */}
                {performanceHistory.length === 0 && !currentMonthPerformance && (
                    <View className="flex-1 justify-center items-center px-4 py-12">
                        <Ionicons name="analytics-outline" size={64} color="#9ca3af" />
                        <Text className="text-slate-600 text-xl font-semibold mt-4 text-center">
                            {t('noPerformanceData')}
                        </Text>
                        <Text className="text-slate-500 text-center mt-2 px-6">
                            {t('performanceDataWillAppear')}
                        </Text>
                    </View>
                )}

                {/* Performance Tips */}
                {(currentMonthPerformance || performanceHistory.length > 0) && (
                    <View className="bg-blue-50 m-4 rounded-2xl p-5">
                        <View className="flex-row items-center mb-3">
                            <Ionicons name="bulb" size={20} color="#2563eb" />
                            <Text className="text-base font-semibold text-blue-900 ml-2">{t('performanceTips')}</Text>
                        </View>
                        <Text className="text-blue-800 text-sm leading-relaxed">
                            • {t('tip1CompleteTasksOnTime')}{'\n'}
                            • {t('tip2AddCompletionPhotos')}{'\n'}
                            • {t('tip3CommunicateWithReporters')}{'\n'}
                            • {t('tip4UpdateTaskStatus')}
                        </Text>
                    </View>
                )}

                <View className="h-4" />
            </ScrollView>
        </SafeAreaView>
    );
}