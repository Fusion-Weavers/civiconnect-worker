import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, Text, View } from 'react-native';
import { WorkerPerformanceMetrics } from '../../types';

interface TaskAnalyticsProps {
    metrics: WorkerPerformanceMetrics;
    period?: 'monthly' | 'weekly' | 'daily';
}

const TaskAnalytics: React.FC<TaskAnalyticsProps> = ({
    metrics,
    period = 'monthly'
}) => {
    const { t } = useTranslation();

    const formatTime = (milliseconds: number) => {
        const hours = Math.floor(milliseconds / (1000 * 60 * 60));
        const minutes = Math.floor((milliseconds % (1000 * 60 * 60)) / (1000 * 60));

        if (hours > 0) {
            return t('timeHoursMinutes', { hours, minutes });
        }
        return t('timeMinutes', { minutes });
    };

    const formatPercentage = (value: number) => {
        return t('percentageValue', { value: Math.round(value) });
    };

    const getTranslatedMonth = (monthName: string) => {
        if (!monthName) return '';
        const lowerMonth = monthName.toLowerCase();
        const key = `month_${lowerMonth}`; // e.g. month_september
        return t(key, monthName); // Fallback to original name if key not found
    };

    const getQualityColor = (score: number) => {
        if (score >= 4.5) return 'text-green-600';
        if (score >= 3.5) return 'text-yellow-600';
        return 'text-red-600';
    };

    const getQualityBgColor = (score: number) => {
        if (score >= 4.5) return 'bg-green-100';
        if (score >= 3.5) return 'bg-yellow-100';
        return 'bg-red-100';
    };

    const MetricCard = ({
        title,
        value,
        subtitle,
        icon,
        color = 'text-teal-600',
        bgColor = 'bg-teal-100'
    }: {
        title: string;
        value: string | number;
        subtitle?: string;
        icon: string;
        color?: string;
        bgColor?: string;
    }) => (
        <View className={`p-4 rounded-xl ${bgColor} flex-1 mr-2 mb-4`}>
            <View className="flex-row items-center justify-between mb-2">
                <Ionicons name={icon as any} size={24} className={color} />
                <Text className={`text-2xl font-bold ${color}`}>{value}</Text>
            </View>
            <Text className="text-sm font-semibold text-slate-900">{title}</Text>
            {subtitle && <Text className="text-xs text-slate-600 mt-1">{subtitle}</Text>}
        </View>
    );

    const ProgressBar = ({
        label,
        value,
        maxValue,
        color = 'bg-teal-600'
    }: {
        label: string;
        value: number;
        maxValue: number;
        color?: string;
    }) => {
        const percentage = Math.min((value / maxValue) * 100, 100);

        return (
            <View className="mb-4">
                <View className="flex-row justify-between items-center mb-2">
                    <Text className="text-sm font-medium text-slate-700">{label}</Text>
                    <Text className="text-sm text-slate-600">{t('valueOutOfMax', { value, max: maxValue })}</Text>
                </View>
                <View className="bg-gray-200 rounded-full h-2">
                    <View
                        className={`h-2 rounded-full ${color}`}
                        style={{ width: `${percentage}%` }}
                    />
                </View>
            </View>
        );
    };

    return (
        <ScrollView className="flex-1 bg-gray-50">
            <View className="p-6">
                <Text className="text-2xl font-bold text-slate-900 mb-6">
                    {t('analyticsTitle')}
                </Text>

                {/* Key Metrics Grid */}
                <View className="mb-6">
                    <Text className="text-lg font-semibold text-slate-900 mb-4">
                        {t('analyticsKeyMetrics')}
                    </Text>
                    <View className="flex-row flex-wrap">
                        <MetricCard
                            title={t('analyticsTasksCompleted')}
                            value={metrics.totalTasksCompleted}
                            subtitle={t('analyticsPeriod', { period })}
                            icon="checkmark-circle"
                            color="text-green-600"
                            bgColor="bg-green-100"
                        />
                        <MetricCard
                            title={t('completionRate')}
                            value={formatPercentage(metrics.completionRate)}
                            subtitle={t('analyticsSuccessRate')}
                            icon="trending-up"
                            color="text-blue-600"
                            bgColor="bg-blue-100"
                        />
                        <MetricCard
                            title={t('analyticsAvgResponse')}
                            value={formatTime(metrics.averageResponseTime)}
                            subtitle={t('analyticsTimeToStart')}
                            icon="time"
                            color="text-orange-600"
                            bgColor="bg-orange-100"
                        />
                        <MetricCard
                            title={t('analyticsAvgCompletion')}
                            value={formatTime(metrics.averageCompletionTime)}
                            subtitle={t('analyticsTimeToFinish')}
                            icon="timer"
                            color="text-purple-600"
                            bgColor="bg-purple-100"
                        />
                    </View>
                </View>

                {/* Quality Score */}
                <View className="bg-white rounded-xl p-6 mb-6 shadow-sm">
                    <Text className="text-lg font-semibold text-slate-900 mb-4">
                        {t('qualityScore')}
                    </Text>
                    <View className="flex-row items-center justify-between mb-4">
                        <View className="flex-row items-center">
                            <Ionicons name="star" size={24} color="#fbbf24" />
                            <Text className={`text-3xl font-bold ml-2 ${getQualityColor(metrics.qualityScore)}`}>
                                {t('scoreOutOfFive', { score: metrics.qualityScore.toFixed(1) })}
                            </Text>
                        </View>
                        <View className={`px-3 py-1 rounded-full ${getQualityBgColor(metrics.qualityScore)}`}>
                            <Text className={`text-sm font-semibold ${getQualityColor(metrics.qualityScore)}`}>
                                {metrics.qualityScore >= 4.5 ? t('qualityExcellent') :
                                    metrics.qualityScore >= 3.5 ? t('qualityGood') :
                                        metrics.qualityScore >= 2.5 ? t('qualityAverage') : t('qualityNeedsImprovement')}
                            </Text>
                        </View>
                    </View>

                    {/* Quality Breakdown */}
                    <View className="space-y-3">
                        <ProgressBar
                            label={t('quality5Stars')}
                            value={Math.round(metrics.qualityScore * 20)} // Approximate distribution
                            maxValue={100}
                            color="bg-green-600"
                        />
                        <ProgressBar
                            label={t('quality4Stars')}
                            value={Math.round((5 - metrics.qualityScore) * 15)}
                            maxValue={100}
                            color="bg-yellow-600"
                        />
                        <ProgressBar
                            label={t('quality3StarsAndBelow')}
                            value={Math.round((5 - metrics.qualityScore) * 10)}
                            maxValue={100}
                            color="bg-red-600"
                        />
                    </View>
                </View>

                {/* Monthly Performance History */}
                {metrics.monthlyStats && metrics.monthlyStats.length > 0 && (
                    <View className="bg-white rounded-xl p-6 mb-6 shadow-sm">
                        <Text className="text-lg font-semibold text-slate-900 mb-4">
                            {t('monthlyPerformanceHistory')}
                        </Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                            <View className="flex-row space-x-4">
                                {metrics.monthlyStats.slice(-6).map((month, index) => (
                                    <View key={index} className="bg-gray-50 rounded-lg p-4 min-w-[120px]">
                                        <Text className="text-sm font-semibold text-slate-900 mb-2">
                                            {getTranslatedMonth(month.month)}
                                        </Text>
                                        <View className="space-y-2">
                                            <View className="flex-row justify-between">
                                                <Text className="text-xs text-slate-600">{t('dashboardTasksCompleted')}</Text>
                                                <Text className="text-xs font-semibold text-green-600">
                                                    {month.tasksCompleted}
                                                </Text>
                                            </View>
                                            <View className="flex-row justify-between">
                                                <Text className="text-xs text-slate-600">{t('avgTime')}</Text>
                                                <Text className="text-xs font-semibold text-slate-900">
                                                    {formatTime(month.averageCompletionTime)}
                                                </Text>
                                            </View>
                                            <View className="flex-row justify-between">
                                                <Text className="text-xs text-slate-600">{t('quality')}</Text>
                                                <Text className={`text-xs font-semibold ${getQualityColor(month.qualityScore)}`}>
                                                    {month.qualityScore.toFixed(1)}
                                                </Text>
                                            </View>
                                        </View>
                                    </View>
                                ))}
                            </View>
                        </ScrollView>
                    </View>
                )}

                {/* Performance Insights */}
                <View className="bg-white rounded-xl p-6 shadow-sm">
                    <Text className="text-lg font-semibold text-slate-900 mb-4">
                        {t('performanceInsights')}
                    </Text>

                    <View className="space-y-4">
                        {/* Response Time Insight */}
                        <View className="flex-row items-start p-3 bg-blue-50 rounded-lg">
                            <Ionicons name="bulb" size={20} color="#3b82f6" />
                            <View className="ml-3 flex-1">
                                <Text className="text-sm font-semibold text-blue-900 mb-1">
                                    {t('responseTimeInsightTitle')}
                                </Text>
                                <Text className="text-sm text-blue-700">
                                    {metrics.averageResponseTime < 3600000 // Less than 1 hour
                                        ? t('responseTimeInsightExcellent')
                                        : metrics.averageResponseTime < 7200000 // Less than 2 hours
                                            ? t('responseTimeInsightGood')
                                            : t('responseTimeInsightNeedsImprovement')
                                    }
                                </Text>
                            </View>
                        </View>

                        {/* Completion Rate Insight */}
                        <View className="flex-row items-start p-3 bg-green-50 rounded-lg">
                            <Ionicons name="checkmark-circle" size={20} color="#22c55e" />
                            <View className="ml-3 flex-1">
                                <Text className="text-sm font-semibold text-green-900 mb-1">
                                    {t('completionRateInsightTitle')}
                                </Text>
                                <Text className="text-sm text-green-700">
                                    {metrics.completionRate >= 90
                                        ? t('completionRateInsightExcellent')
                                        : metrics.completionRate >= 75
                                            ? t('completionRateInsightGood')
                                            : t('completionRateInsightNeedsImprovement')
                                    }
                                </Text>
                            </View>
                        </View>

                        {/* Quality Insight */}
                        <View className="flex-row items-start p-3 bg-yellow-50 rounded-lg">
                            <Ionicons name="star" size={20} color="#f59e0b" />
                            <View className="ml-3 flex-1">
                                <Text className="text-sm font-semibold text-yellow-900 mb-1">
                                    {t('qualityScoreInsightTitle')}
                                </Text>
                                <Text className="text-sm text-yellow-700">
                                    {metrics.qualityScore >= 4.5
                                        ? t('qualityScoreInsightExcellent')
                                        : metrics.qualityScore >= 3.5
                                            ? t('qualityScoreInsightGood')
                                            : t('qualityScoreInsightNeedsImprovement')
                                    }
                                </Text>
                            </View>
                        </View>
                    </View>
                </View>
            </View>
        </ScrollView>
    );
};

export default TaskAnalytics;