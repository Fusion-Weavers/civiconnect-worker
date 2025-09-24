import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { Report } from '../types/worker-integration';

interface TaskCardProps {
    task: Report;
    onStatusUpdate?: (taskId: string, newStatus: string) => void;
    showActions?: boolean;
    compact?: boolean;
}

export default function TaskCard({ task, onStatusUpdate, showActions = true, compact = false }: TaskCardProps) {
    const { t } = useTranslation();

    // Helper functions
    const getTranslatedStatus = (status: string) => {
        const keyMap: Record<string, string> = {
            'pending': 'statusPending',
            'active': 'statusActive',
            'in-progress': 'statusInProgress',
            'completed': 'statusCompleted',
            'rejected': 'statusRejected',
            'assigned': 'statusAssigned',
        };
        return t(keyMap[status.toLowerCase()] || status, status);
    };

    const getTranslatedPriority = (priority: string) => {
        const keyMap: Record<string, string> = {
            'Low': 'priorityLow',
            'Medium': 'priorityMedium',
            'High': 'priorityHigh',
            'Critical': 'priorityCritical',
        };
        return t(keyMap[priority] || priority, priority);
    };

    const getTranslatedCategory = (category: Report['category']) => {
        const categoryMain = typeof category === 'string' ? category : category.main;
        const key = `category_${categoryMain}`;
        return t(key, categoryMain);
    }

    const getStatusBadgeStyle = (status: string) => {
        const statusLower = status.toLowerCase();
        const styles: Record<string, string> = {
            'pending': 'bg-amber-100 text-amber-800',
            'active': 'bg-blue-100 text-blue-800',
            'in-progress': 'bg-blue-100 text-blue-800',
            'completed': 'bg-green-100 text-green-800',
            'rejected': 'bg-red-100 text-red-800',
            'assigned': 'bg-purple-100 text-purple-800',
        };
        return styles[statusLower] || 'bg-gray-100 text-gray-800';
    };

    const getPriorityBadgeStyle = (priority: string) => {
        const styles: Record<string, string> = {
            'Low': 'bg-green-100 text-green-800',
            'Medium': 'bg-yellow-100 text-yellow-800',
            'High': 'bg-orange-100 text-orange-800',
            'Critical': 'bg-red-100 text-red-800',
        };
        return styles[priority] || 'bg-gray-100 text-gray-800';
    };

    const getStatusIcon = (status: string) => {
        const statusLower = status.toLowerCase();
        const icons: Record<string, keyof typeof Ionicons.glyphMap> = {
            'pending': 'time-outline',
            'active': 'play-circle-outline',
            'in-progress': 'play-circle-outline',
            'completed': 'checkmark-circle-outline',
            'rejected': 'close-circle-outline',
            'assigned': 'person-outline',
        };
        return icons[statusLower] || 'help-circle-outline';
    };

    const getRelativeTime = (date: Date | any) => {
        const now = new Date();
        const taskDate = date instanceof Date ? date : new Date(date);
        const diffMs = now.getTime() - taskDate.getTime();
        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
        const diffDays = Math.floor(diffHours / 24);

        if (diffHours < 1) {
            const diffMinutes = Math.floor(diffMs / (1000 * 60));
            return diffMinutes <= 1 ? t('justNow') : t('minutesAgo', { count: diffMinutes });
        } else if (diffHours < 24) {
            return t('hoursAgo', { count: diffHours });
        } else if (diffDays === 1) {
            return t('yesterday');
        } else if (diffDays < 7) {
            return t('daysAgo', { count: diffDays });
        } else {
            return taskDate.toLocaleDateString();
        }
    };

    const getTruncatedDescription = (description: string, maxLength: number = 100) => {
        if (description.length <= maxLength) return description;
        return description.substring(0, maxLength) + '...';
    };

    const getCategoryIcon = (category: string | { main: string; sub?: string }) => {
        const categoryMain = typeof category === 'string' ? category : category.main;
        const icons: Record<string, keyof typeof Ionicons.glyphMap> = {
            'Water': 'water-outline',
            'Roads': 'car-outline',
            'Waste': 'trash-bin-outline',
            'Electricity': 'flash-outline',
            'Sanitation': 'medical-outline',
            'Parks': 'leaf-outline',
        };
        return icons[categoryMain] || 'document-outline';
    };

    // Action handlers
    const handleViewDetails = () => {
        router.push(`/task/details?id=${task.id}`);
    };

    if (compact) {
        return (
            <TouchableOpacity
                onPress={handleViewDetails}
                className="bg-white p-3 rounded-xl mb-2 shadow-sm border border-slate-100"
            >
                <View className="flex-row justify-between items-start">
                    <View className="flex-1">
                        <Text className="font-bold text-slate-900 text-sm" numberOfLines={1}>
                            <Text className="text-teal-600">{t('taskIDShort', { id: task.id.slice(-6) })} </Text>
                            {task.title}
                        </Text>
                        <Text className="text-xs text-slate-500 mt-1" numberOfLines={1}>
                            <Ionicons name="location-outline" size={12} color="#64748b" /> {task.location.address}
                        </Text>
                    </View>
                    <View className={`px-2 py-1 rounded-full ${getStatusBadgeStyle(task.status)}`}>
                        <Text className="text-xs font-medium">{getTranslatedStatus(task.status)}</Text>
                    </View>
                </View>
            </TouchableOpacity>
        );
    }

    return (
        <View className="bg-white rounded-2xl shadow-sm border border-slate-100 mb-4 overflow-hidden">
            {/* Header Section */}
            <View className="p-4 pb-3">
                <View className="flex-row justify-between items-start mb-3">
                    <View className="flex-1 mr-3">
                        <Text className="text-xs font-semibold text-teal-600 mb-1">
                            {t('taskID', { id: task.id.slice(-8).toUpperCase() })}
                        </Text>
                        <Text className="text-lg font-bold text-slate-900 leading-tight" numberOfLines={2}>
                            {task.title}
                        </Text>
                    </View>
                    <View className={`px-3 py-1.5 rounded-full ${getPriorityBadgeStyle(task.priority)}`}>
                        <Text className="text-xs font-bold">{getTranslatedPriority(task.priority)}</Text>
                    </View>
                </View>

                {/* Status and Location Row */}
                <View className="flex-row justify-between items-center mb-3">
                    <View className={`flex-row items-center px-3 py-1.5 rounded-full ${getStatusBadgeStyle(task.status)}`}>
                        <Ionicons name={getStatusIcon(task.status)} size={14} />
                        <Text className="text-xs font-semibold ml-1.5">{getTranslatedStatus(task.status)}</Text>
                    </View>
                    <Text className="text-xs text-slate-500 flex-1 ml-3" numberOfLines={1}>
                        <Ionicons name="location-outline" size={12} color="#64748b" /> {task.location.address}
                    </Text>
                </View>

                {/* Assigned Date */}
                <Text className="text-xs text-slate-400 mb-3">
                    <Ionicons name="time-outline" size={12} color="#9ca3af" /> {t('assignedTimeLabel', { time: getRelativeTime(task.assignedAt || task.createdAt) })}
                </Text>

                {/* Secondary Information */}
                <View className="border-t border-slate-100 pt-3">
                    <View className="flex-row items-center justify-between mb-2">
                        <View className="flex-row items-center">
                            <Ionicons name={getCategoryIcon(task.category)} size={14} color="#64748b" />
                            <Text className="text-sm text-slate-600 ml-1">
                                {getTranslatedCategory(task.category)}
                            </Text>
                        </View>
                        {task.images && task.images.length > 0 && (
                            <View className="flex-row items-center">
                                <Ionicons name="images-outline" size={14} color="#64748b" />
                                <Text className="text-xs text-slate-500 ml-1">{t('photosCount', { count: task.images.length })}</Text>
                            </View>
                        )}
                    </View>

                    <Text className="text-sm text-slate-600 leading-relaxed" numberOfLines={2}>
                        {getTruncatedDescription(task.description)}
                    </Text>
                </View>
            </View>

            {/* Image Preview */}
            {task.images && task.images.length > 0 && (
                <View className="px-4 pb-3">
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row gap-2">
                        {task.images.slice(0, 3).map((image, index) => (
                            <Image
                                key={index}
                                source={{ uri: image }}
                                className="w-16 h-16 rounded-lg"
                                resizeMode="cover"
                            />
                        ))}
                        {task.images.length > 3 && (
                            <View className="w-16 h-16 bg-slate-100 rounded-lg items-center justify-center">
                                <Text className="text-xs font-semibold text-slate-600">{t('moreImages', { count: task.images.length - 3 })}</Text>
                            </View>
                        )}
                    </ScrollView>
                </View>
            )}

            {/* Action Buttons */}
            {showActions && (
                <View className="border-t border-slate-100 p-4 pt-3">
                    {/* Primary Action - View Details */}
                    <TouchableOpacity
                        onPress={handleViewDetails}
                        className="bg-teal-600 py-3 px-4 rounded-xl flex-row items-center justify-center"
                    >
                        <Ionicons name="eye-outline" size={18} color="white" />
                        <Text className="text-white font-semibold text-base ml-2">{t('viewDetails')}</Text>
                    </TouchableOpacity>
                </View>
            )}
        </View>
    );
}