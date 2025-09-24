import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Text, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import { PerformanceMetrics, PerformanceService } from '../../lib/services/PerformanceService';

interface PerformanceDashboardWidgetProps {
    className?: string;
}

export const PerformanceDashboardWidget: React.FC<PerformanceDashboardWidgetProps> = ({
    className = ""
}) => {
    const { t } = useTranslation();
    const { user } = useAuth();
    const [currentMonthPerformance, setCurrentMonthPerformance] = useState<PerformanceMetrics | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPerformance = async () => {
            if (!user?.uid) return;

            try {
                const performance = await PerformanceService.getCurrentMonthPerformance(user.uid);
                setCurrentMonthPerformance(performance);
            } catch (error) {
                console.error('Error fetching performance:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchPerformance();
    }, [user]);

    if (loading) {
        return (
            <View className={`bg-white rounded-2xl p-5 shadow-sm ${className}`}>
                <View className="flex-row items-center justify-center py-8">
                    <ActivityIndicator size="small" color="#0D9488" />
                    <Text className="text-slate-500 ml-2">{t('loadingPerformance')}</Text>
                </View>
            </View>
        );
    }

    const completionRate = currentMonthPerformance && currentMonthPerformance.totalAssigned > 0
        ? Math.round((currentMonthPerformance.completedTasks / currentMonthPerformance.totalAssigned) * 100)
        : 0;

    const onTimeRate = currentMonthPerformance && currentMonthPerformance.completedTasks > 0
        ? Math.round((currentMonthPerformance.tasksOnTime / currentMonthPerformance.completedTasks) * 100)
        : 0;

    const getPerformanceColor = (rate: number) => {
        if (rate >= 90) return 'text-green-600';
        if (rate >= 75) return 'text-yellow-600';
        return 'text-red-600';
    };

    const getPerformanceMessage = () => {
        if (!currentMonthPerformance) return t('noPerformanceDataThisMonth');

        if (completionRate >= 90) return t('excellentPerformanceThisMonth');
        if (completionRate >= 75) return t('goodPerformanceThisMonth');
        if (completionRate >= 50) return t('satisfactoryPerformanceThisMonth');
        return t('performanceNeedsImprovementThisMonth');
    };

    return (
        <View className={`bg-white rounded-2xl p-5 shadow-sm border border-slate-100 ${className}`}>
            {/* Header */}
            <View className="flex-row justify-between items-center mb-4">
                <View className="flex-row items-center">
                    <Ionicons name="analytics" size={24} color="#0d9488" />
                    <Text className="text-lg font-bold text-slate-900 ml-2">{t('monthlyPerformance')}</Text>
                </View>
                <TouchableOpacity
                    onPress={() => router.push('/performance/' as any)}
                    className="flex-row items-center bg-teal-50 px-3 py-1.5 rounded-full"
                >
                    <Text className="text-teal-700 text-sm font-medium">{t('viewDetails')}</Text>
                    <Ionicons name="chevron-forward" size={14} color="#0d9488" />
                </TouchableOpacity>
            </View>

            {currentMonthPerformance ? (
                <>
                    {/* Quick Stats */}
                    <View className="flex-row justify-between mb-4">
                        <View className="items-center flex-1">
                            <Text className="text-2xl font-bold text-teal-600">
                                {currentMonthPerformance.completedTasks}
                            </Text>
                            <Text className="text-xs text-slate-500 text-center">{t('completed')}</Text>
                        </View>

                        <View className="items-center flex-1">
                            <Text className={`text-2xl font-bold ${getPerformanceColor(completionRate)}`}>
                                {t('percentageValue', { value: completionRate })}
                            </Text>
                            <Text className="text-xs text-slate-500 text-center">{t('completionRate')}</Text>
                        </View>

                        <View className="items-center flex-1">
                            <Text className={`text-2xl font-bold ${getPerformanceColor(onTimeRate)}`}>
                                {t('percentageValue', { value: onTimeRate })}
                            </Text>
                            <Text className="text-xs text-slate-500 text-center">{t('onTime')}</Text>
                        </View>
                    </View>

                    {/* Performance Indicator */}
                    <View className="bg-slate-50 rounded-xl p-3">
                        <View className="flex-row items-center">
                            <View className={`w-3 h-3 rounded-full mr-2 ${completionRate >= 90 ? 'bg-green-500' :
                                completionRate >= 75 ? 'bg-yellow-500' : 'bg-red-500'
                                }`} />
                            <Text className="text-sm text-slate-700 flex-1">
                                {getPerformanceMessage()}
                            </Text>
                        </View>
                    </View>
                </>
            ) : (
                <View className="items-center py-6">
                    <Ionicons name="bar-chart-outline" size={48} color="#cbd5e1" />
                    <Text className="text-slate-500 text-center mt-3">{t('noPerformanceDataThisMonth')}</Text>
                    <Text className="text-slate-400 text-center text-sm mt-1">
                        {t('completeTasksToSeeMetrics')}
                    </Text>
                </View>
            )}
        </View>
    );
};