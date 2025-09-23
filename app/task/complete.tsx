import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Alert, Image, SafeAreaView, ScrollView, StatusBar, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { useAuth } from '../../contexts/AuthContext';
import { reportDB } from '../../lib/database';
import { IssueReport } from '../../types';

interface CompletionPhoto {
    uri: string;
    type: 'before' | 'after';
    caption?: string;
}

export default function TaskCompletionScreen() {
    const { id } = useLocalSearchParams();
    const { t } = useTranslation();
    const { user } = useAuth();
    const [report, setReport] = useState<IssueReport | null>(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    // Completion form state
    const [completionNotes, setCompletionNotes] = useState('');
    const [beforePhotos, setBeforePhotos] = useState<CompletionPhoto[]>([]);
    const [afterPhotos, setAfterPhotos] = useState<CompletionPhoto[]>([]);

    useEffect(() => {
        const fetchReport = async () => {
            try {
                const fetchedReport = await reportDB.getById(id as string);
                setReport(fetchedReport);
            } catch (error) {
                console.error('Error fetching report:', error);
                Alert.alert(t('error'), t('taskDetailsFetchError'));
                router.back();
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            fetchReport();
        }
    }, [id, t]);

    const handleAddBeforePhoto = (uri: string) => {
        const newPhoto: CompletionPhoto = {
            uri,
            type: 'before',
            caption: t('beforePhotoCaption', { count: beforePhotos.length + 1 })
        };
        setBeforePhotos(prev => [...prev, newPhoto]);
    };

    const handleAddAfterPhoto = (uri: string) => {
        const newPhoto: CompletionPhoto = {
            uri,
            type: 'after',
            caption: t('afterPhotoCaption', { count: afterPhotos.length + 1 })
        };
        setAfterPhotos(prev => [...prev, newPhoto]);
    };

    const handleRemoveBeforePhoto = (index: number) => {
        setBeforePhotos(prev => prev.filter((_, i) => i !== index));
    };

    const handleRemoveAfterPhoto = (index: number) => {
        setAfterPhotos(prev => prev.filter((_, i) => i !== index));
    };

    const validateForm = () => {
        if (!completionNotes.trim()) {
            Alert.alert(t('validationError'), t('completionNotesRequired'));
            return false;
        }

        if (beforePhotos.length === 0) {
            Alert.alert(t('validationError'), t('beforePhotosRequired'));
            return false;
        }

        if (afterPhotos.length === 0) {
            Alert.alert(t('validationError'), t('afterPhotosRequired'));
            return false;
        }

        return true;
    };

    const handleSubmitCompletion = async () => {
        if (!validateForm() || !report || !user) return;

        setSubmitting(true);
        try {
            // Prepare completion photos
            const allPhotos: CompletionPhoto[] = [
                ...beforePhotos.map(photo => ({ ...photo, type: 'before' as const })),
                ...afterPhotos.map(photo => ({ ...photo, type: 'after' as const }))
            ];

            // Convert to TaskPhoto format
            const taskPhotos = allPhotos.map((photo, index) => ({
                id: `photo_${Date.now()}_${index}`,
                url: photo.uri, // In a real app, this would be uploaded to storage first
                type: photo.type,
                uploadedAt: new Date(),
                uploadedBy: user.id,
                caption: photo.caption
            }));

            // Prepare completion data
            const completionData = {
                completedBy: {
                    workerId: user.id,
                    completedAt: new Date(),
                    completionNotes: completionNotes.trim(),
                    photos: taskPhotos
                },
                status: 'completed' as const,
                updatedAt: new Date().toISOString(),
                eventLog: [
                    ...(report.eventLog || []),
                    {
                        id: `completion_${Date.now()}`,
                        timestamp: new Date().toISOString(),
                        description: t('taskCompletedByWorker', { workerName: user.name })
                    }
                ]
            };

            // Update the report with completion data
            await reportDB.update(report.id, completionData);

            Alert.alert(
                t('success'),
                t('taskCompletedSuccessfully'),
                [
                    {
                        text: t('ok'),
                        onPress: () => router.replace('/(tabs)/tasks')
                    }
                ]
            );
        } catch (error) {
            console.error('Error completing task:', error);
            Alert.alert(t('error'), t('taskCompletionError'));
        } finally {
            setSubmitting(false);
        }
    };

    const isAssignedToCurrentUser = report?.assignedTo?.workerId === user?.id;
    const canComplete = isAssignedToCurrentUser && report?.assignedTo?.status !== 'completed';

    if (loading) {
        return (
            <View className="flex-1 justify-center items-center bg-slate-100">
                <ActivityIndicator size="large" color="#0D9488" />
                <Text className="mt-2 text-slate-600">{t("loading")}</Text>
            </View>
        );
    }

    if (!report || !canComplete) {
        return (
            <View className="flex-1 justify-center items-center bg-slate-100">
                <Text className="text-slate-600">{t("taskNotAccessible")}</Text>
            </View>
        );
    }

    return (
        <SafeAreaView className="flex-1 bg-slate-100">
            <StatusBar barStyle="dark-content" />

            {/* Header */}
            <View className="flex-row justify-between items-center bg-white p-4 border-b border-slate-200">
                <Text className="text-xl font-bold text-slate-900 flex-1 mr-4" numberOfLines={1}>
                    {t('completeTask')}
                </Text>
                <TouchableOpacity onPress={() => router.back()} className="p-2 bg-slate-100 rounded-full">
                    <Ionicons name="close" size={24} color="#374151" />
                </TouchableOpacity>
            </View>

            <ScrollView className="flex-1">
                <View className="p-6">
                    {/* Task Summary */}
                    <View className="bg-white p-5 rounded-2xl shadow-sm mb-6">
                        <Text className="text-lg font-bold text-slate-900 mb-2">{report.title}</Text>
                        <Text className="text-slate-600 text-sm">{report.location.address}</Text>
                        <Text className="text-slate-800 mt-3">{report.description}</Text>
                    </View>

                    {/* Before Photos Section */}
                    <View className="bg-white p-5 rounded-2xl shadow-sm mb-6">
                        <Text className="text-lg font-bold text-slate-900 mb-4">{t('beforePhotos')} *</Text>
                        <Text className="text-slate-600 text-sm mb-4">{t('beforePhotosDescription')}</Text>

                        {/* Photo Grid for Before Photos */}
                        <View className="flex-row flex-wrap gap-3 mb-4">
                            {beforePhotos.map((photo, index) => (
                                <View key={index} className="relative">
                                    <Image
                                        source={{ uri: photo.uri }}
                                        className="w-20 h-20 rounded-lg"
                                        resizeMode="cover"
                                    />
                                    <TouchableOpacity
                                        onPress={() => handleRemoveBeforePhoto(index)}
                                        className="absolute -top-2 -right-2 bg-red-500 rounded-full p-1"
                                    >
                                        <Ionicons name="close" size={12} color="white" />
                                    </TouchableOpacity>
                                </View>
                            ))}
                            {beforePhotos.length < 5 && (
                                <TouchableOpacity
                                    onPress={() => {/* TODO: Implement photo picker */ }}
                                    className="w-20 h-20 border-2 border-dashed border-slate-300 rounded-lg items-center justify-center"
                                >
                                    <Ionicons name="camera" size={24} color="#6b7280" />
                                </TouchableOpacity>
                            )}
                        </View>

                        {beforePhotos.length === 0 && (
                            <Text className="text-red-500 text-sm">{t('beforePhotosRequired')}</Text>
                        )}
                    </View>

                    {/* After Photos Section */}
                    <View className="bg-white p-5 rounded-2xl shadow-sm mb-6">
                        <Text className="text-lg font-bold text-slate-900 mb-4">{t('afterPhotos')} *</Text>
                        <Text className="text-slate-600 text-sm mb-4">{t('afterPhotosDescription')}</Text>

                        {/* Photo Grid for After Photos */}
                        <View className="flex-row flex-wrap gap-3 mb-4">
                            {afterPhotos.map((photo, index) => (
                                <View key={index} className="relative">
                                    <Image
                                        source={{ uri: photo.uri }}
                                        className="w-20 h-20 rounded-lg"
                                        resizeMode="cover"
                                    />
                                    <TouchableOpacity
                                        onPress={() => handleRemoveAfterPhoto(index)}
                                        className="absolute -top-2 -right-2 bg-red-500 rounded-full p-1"
                                    >
                                        <Ionicons name="close" size={12} color="white" />
                                    </TouchableOpacity>
                                </View>
                            ))}
                            {afterPhotos.length < 5 && (
                                <TouchableOpacity
                                    onPress={() => {/* TODO: Implement photo picker */ }}
                                    className="w-20 h-20 border-2 border-dashed border-slate-300 rounded-lg items-center justify-center"
                                >
                                    <Ionicons name="camera" size={24} color="#6b7280" />
                                </TouchableOpacity>
                            )}
                        </View>

                        {afterPhotos.length === 0 && (
                            <Text className="text-red-500 text-sm">{t('afterPhotosRequired')}</Text>
                        )}
                    </View>

                    {/* Completion Notes */}
                    <View className="bg-white p-5 rounded-2xl shadow-sm mb-6">
                        <Text className="text-lg font-bold text-slate-900 mb-4">{t('completionNotes')} *</Text>
                        <TextInput
                            className="border border-slate-300 rounded-xl p-4 min-h-[120px] text-base"
                            placeholder={t('completionNotesPlaceholder')}
                            value={completionNotes}
                            onChangeText={setCompletionNotes}
                            multiline
                            textAlignVertical="top"
                        />
                        {completionNotes.trim().length === 0 && (
                            <Text className="text-red-500 text-sm mt-2">{t('completionNotesRequired')}</Text>
                        )}
                    </View>

                    {/* Submit Button */}
                    <TouchableOpacity
                        onPress={handleSubmitCompletion}
                        disabled={submitting}
                        className={`p-4 rounded-xl mb-6 ${submitting ? 'bg-slate-400' : 'bg-green-600'}`}
                    >
                        {submitting ? (
                            <View className="flex-row items-center justify-center">
                                <ActivityIndicator size="small" color="white" />
                                <Text className="text-white font-bold text-lg ml-2">{t('submitting')}</Text>
                            </View>
                        ) : (
                            <View className="flex-row items-center justify-center">
                                <Ionicons name="checkmark-circle" size={24} color="white" />
                                <Text className="text-white font-bold text-lg ml-2">{t('submitCompletion')}</Text>
                            </View>
                        )}
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}