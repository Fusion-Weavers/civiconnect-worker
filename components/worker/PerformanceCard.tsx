import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';

interface PerformanceMetrics {
    completedTasks: number;
    averageCompletionTime: number; // in hours
    satisfactionRating: number; // 1-5 scale
    tasksOnTime: number;
    totalAssigned: number;
    month: string;
    year: number;
}

interface PerformanceCardProps {
    metrics: PerformanceMetrics;
    isCurrentMonth?: boolean;
}

export const PerformanceCard: React.FC<PerformanceCardProps> = ({
    metrics,
    isCurrentMonth = false
}) => {
    const { t } = useTranslation();

    const completionRate = metrics.totalAssigned > 0
        ? Math.round((metrics.completedTasks / metrics.totalAssigned) * 100)
        : 0;

    const onTimeRate = metrics.completedTasks > 0
        ? Math.round((metrics.tasksOnTime / metrics.completedTasks) * 100)
        : 0;

    const getPerformanceColor = (rate: number) => {
        if (rate >= 90) return 'text-green-600';
        if (rate >= 75) return 'text-yellow-600';
        return 'text-red-600';
    };

    const getPerformanceBadgeColor = (rate: number) => {
        if (rate >= 90) return 'bg-green-100 text-green-800';
        if (rate >= 75) return 'bg-yellow-100 text-yellow-800';
        return 'bg-red-100 text-red-800';
    };

    const formatCompletionTime = (hours: number) => {
        if (hours < 24) {
            return t('timeHours', { hours: hours.toFixed(1) });
        }
        const days = Math.floor(hours / 24);
        const remainingHours = hours % 24;
        return t('timeDaysHours', { days, hours: remainingHours.toFixed(1) });
    };

    const getStarRating = (rating: number) => {
        return Array.from({ length: 5 }, (_, index) => (
            <Ionicons
                key={index}
                name={index < rating ? 'star' : 'star-outline'}
                size={16}
                color={index < rating ? '#fbbf24' : '#d1d5db'}
            />
        ));
    };

    return (
        <View className={`bg-white rounded-2xl p-5 shadow-sm border ${isCurrentMonth ? 'border-teal-200' : 'border-slate-100'} mb-4`}>
            {/* Header */}
            <View className="flex-row justify-between items-center mb-4">
                <View>
                    <Text className="text-lg font-bold text-slate-900">
                        {t('monthlyPerformanceTitle', { month: metrics.month, year: metrics.year })}
                    </Text>
                    {isCurrentMonth && (
                        <View className="bg-teal-100 px-2 py-1 rounded-full mt-1 self-start">
                            <Text className="text-teal-800 text-xs font-semibold">{t('currentMonth')}</Text>
                        </View>
                    )}
                </View>
                <View className={`px-3 py-1 rounded-full ${getPerformanceBadgeColor(completionRate)}`}>
                    <Text className="text-xs font-bold">{t('completionRateValue', { rate: completionRate })}</Text>
                </View>
            </View>

            {/* Main Metrics Grid */}
            <View className="flex-row flex-wrap justify-between mb-4">
                {/* Tasks Completed */}
                <View className="w-[48%] bg-slate-50 rounded-xl p-3 mb-3">
                    <View className="flex-row items-center mb-2">
                        <Ionicons name="checkmark-circle-outline" size={20} color="#0d9488" />
                        <Text className="text-sm font-semibold text-slate-700 ml-2">{t('tasksCompleted')}</Text>
                    </View>
                    <Text className="text-2xl font-bold text-slate-900">{metrics.completedTasks}</Text>
                    <Text className="text-xs text-slate-500">{t('outOfTotal', { total: metrics.totalAssigned })}</Text>
                </View>

                {/* Average Completion Time */}
                <View className="w-[48%] bg-slate-50 rounded-xl p-3 mb-3">
                    <View className="flex-row items-center mb-2">
                        <Ionicons name="time-outline" size={20} color="#0d9488" />
                        <Text className="text-sm font-semibold text-slate-700 ml-2">{t('avgCompletionTime')}</Text>
                    </View>
                    <Text className="text-2xl font-bold text-slate-900">
                        {formatCompletionTime(metrics.averageCompletionTime)}
                    </Text>
                    <Text className="text-xs text-slate-500">{t('perTask')}</Text>
                </View>

                {/* On-Time Delivery */}
                <View className="w-[48%] bg-slate-50 rounded-xl p-3">
                    <View className="flex-row items-center mb-2">
                        <Ionicons name="speedometer-outline" size={20} color="#0d9488" />
                        <Text className="text-sm font-semibold text-slate-700 ml-2">{t('onTimeDelivery')}</Text>
                    </View>
                    <Text className={`text-2xl font-bold ${getPerformanceColor(onTimeRate)}`}>
                        {t('percentage', { value: onTimeRate })}
                    </Text>
                    <Text className="text-xs text-slate-500">{t('tasksOnTime', { count: metrics.tasksOnTime })}</Text>
                </View>

                {/* Satisfaction Rating */}
                <View className="w-[48%] bg-slate-50 rounded-xl p-3">
                    <View className="flex-row items-center mb-2">
                        <Ionicons name="happy-outline" size={20} color="#0d9488" />
                        <Text className="text-sm font-semibold text-slate-700 ml-2">{t('satisfaction')}</Text>
                    </View>
                    <View className="flex-row items-center">
                        <Text className="text-2xl font-bold text-slate-900 mr-2">
                            {metrics.satisfactionRating.toFixed(1)}
                        </Text>
                        <View className="flex-row">
                            {getStarRating(Math.round(metrics.satisfactionRating))}
                        </View>
                    </View>
                </View>
            </View>

            {/* Performance Summary */}
            <View className="border-t border-slate-100 pt-3">
                <Text className="text-sm text-slate-600">
                    <Text className="font-semibold">{t('performanceSummary')}: </Text>
                    {completionRate >= 90 && t('excellentPerformance')}
                    {completionRate >= 75 && completionRate < 90 && t('goodPerformance')}
                    {completionRate < 75 && t('needsImprovement')}
                </Text>
            </View>
        </View>
    );
};