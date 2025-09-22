import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Text, TouchableOpacity, View } from 'react-native';
import { IssueReport } from '../../types';
import TaskStatusBadge from './TaskStatusBadge';

interface TaskCardProps {
    task: IssueReport;
    onPress: () => void;
    onStart?: () => void;
    onComplete?: () => void;
    onReject?: () => void;
}

const TaskCard: React.FC<TaskCardProps> = ({
    task,
    onPress,
    onStart,
    onComplete,
    onReject
}) => {
    const { t, i18n } = useTranslation();

    const getPriorityColor = (priority: string) => {
        switch (priority) {
            case 'Critical': return 'bg-red-100 border-red-300';
            case 'High': return 'bg-orange-100 border-orange-300';
            case 'Medium': return 'bg-yellow-100 border-yellow-300';
            case 'Low': return 'bg-green-100 border-green-300';
            default: return 'bg-gray-100 border-gray-300';
        }
    };

    const getPriorityTextColor = (priority: string) => {
        switch (priority) {
            case 'Critical': return 'text-red-700';
            case 'High': return 'text-orange-700';
            case 'Medium': return 'text-yellow-700';
            case 'Low': return 'text-green-700';
            default: return 'text-gray-700';
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString(i18n.language, {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getTimeRemaining = () => {
        if (!task.assignedTo?.dueDate) return null;
        const now = new Date();
        const dueDate = new Date(task.assignedTo.dueDate);
        const diffMs = dueDate.getTime() - now.getTime();
        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
        const diffDays = Math.floor(diffHours / 24);

        if (diffMs < 0) return { text: t('timeRemainingOverdue'), urgent: true };
        if (diffDays > 0) return { text: t('timeRemainingDays', { count: diffDays }), urgent: false };
        if (diffHours > 0) return { text: t('timeRemainingHours', { count: diffHours }), urgent: diffHours < 24 };
        return { text: t('timeRemainingDueSoon'), urgent: true };
    };

    const timeRemaining = getTimeRemaining();

    return (
        <TouchableOpacity
            className={`bg-white rounded-xl p-4 mb-3 border-l-4 shadow-sm ${getPriorityColor(task.priority)}`}
            onPress={onPress}
        >
            {/* Header with Priority and Status */}
            <View className="flex-row justify-between items-start mb-2">
                <View className="flex-row items-center flex-1">
                    <Text className={`text-xs font-bold px-2 py-1 rounded-full ${getPriorityTextColor(task.priority)} bg-white bg-opacity-80`}>
                        {t(`priority${task.priority}` as any, task.priority)}
                    </Text>
                    <View className="ml-2">
                        <TaskStatusBadge status={task.assignedTo?.status || 'pending'} />
                    </View>
                </View>
                {timeRemaining && (
                    <Text className={`text-xs font-semibold ${timeRemaining.urgent ? 'text-red-600' : 'text-gray-600'}`}>
                        {timeRemaining.text}
                    </Text>
                )}
            </View>

            {/* Title and Description */}
            <Text className="text-lg font-semibold text-slate-900 mb-1" numberOfLines={1}>
                {task.title}
            </Text>
            <Text className="text-sm text-slate-600 mb-3" numberOfLines={2}>
                {task.description}
            </Text>

            {/* Location */}
            <View className="flex-row items-center mb-3">
                <Ionicons name="location-outline" size={14} color="#64748b" />
                <Text className="text-xs text-slate-500 ml-1 flex-1" numberOfLines={1}>
                    {task.location.address}
                </Text>
            </View>

            {/* Category and Reporter */}
            <View className="flex-row justify-between items-center mb-3">
                <View className="flex-row items-center">
                    <Ionicons name="folder-outline" size={14} color="#64748b" />
                    <Text className="text-xs text-slate-500 ml-1 capitalize">
                        {t(`category_${task.category.main}` as any, task.category.main)}
                    </Text>
                </View>
                <View className="flex-row items-center">
                    <Ionicons name="person-outline" size={14} color="#64748b" />
                    <Text className="text-xs text-slate-500 ml-1">
                        {task.reporter.isAnonymized ? t('reporterAnonymous') : (task.reporter.name || t('reporterUnknown'))}
                    </Text>
                </View>
            </View>

            {/* Assignment Info */}
            {task.assignedTo && (
                <View className="flex-row items-center mb-3 p-2 bg-slate-50 rounded-lg">
                    <Ionicons name="briefcase-outline" size={14} color="#64748b" />
                    <Text className="text-xs text-slate-600 ml-1">
                        {t('taskAssignedOn', { date: new Date(task.assignedTo.assignedAt).toLocaleDateString() })}
                    </Text>
                </View>
            )}

            {/* Images Count */}
            {task.images.length > 0 && (
                <View className="flex-row items-center mb-3">
                    <Ionicons name="images-outline" size={14} color="#64748b" />
                    <Text className="text-xs text-slate-500 ml-1">
                        {t('photosCount', { count: task.images.length })}
                    </Text>
                </View>
            )}

            {/* Action Buttons */}
            <View className="flex-row justify-end space-x-2">
                {task.assignedTo?.status === 'pending' && onStart && (
                    <TouchableOpacity
                        className="bg-teal-600 px-3 py-2 rounded-lg flex-row items-center"
                        onPress={onStart}
                    >
                        <Ionicons name="play" size={14} color="white" />
                        <Text className="text-white text-xs font-semibold ml-1">{t('start')}</Text>
                    </TouchableOpacity>
                )}

                {task.assignedTo?.status === 'active' && (
                    <>
                        {onComplete && (
                            <TouchableOpacity
                                className="bg-green-600 px-3 py-2 rounded-lg flex-row items-center mr-2"
                                onPress={onComplete}
                            >
                                <Ionicons name="checkmark" size={14} color="white" />
                                <Text className="text-white text-xs font-semibold ml-1">{t('complete')}</Text>
                            </TouchableOpacity>
                        )}

                        {onReject && (
                            <TouchableOpacity
                                className="bg-red-600 px-3 py-2 rounded-lg flex-row items-center"
                                onPress={onReject}
                            >
                                <Ionicons name="close" size={14} color="white" />
                                <Text className="text-white text-xs font-semibold ml-1">{t('reject')}</Text>
                            </TouchableOpacity>
                        )}
                    </>
                )}
            </View>

            {/* Footer with timestamps */}
            <View className="flex-row justify-between items-center mt-3 pt-2 border-t border-gray-100">
                <Text className="text-xs text-gray-500">
                    {t('createdOn', { date: formatDate(task.createdAt) })}
                </Text>
                {task.updatedAt !== task.createdAt && (
                    <Text className="text-xs text-gray-500">
                        {t('updatedOn', { date: formatDate(task.updatedAt) })}
                    </Text>
                )}
            </View>
        </TouchableOpacity>
    );
};

export default TaskCard;