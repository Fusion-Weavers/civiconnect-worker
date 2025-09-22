import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Alert, Image, SafeAreaView, ScrollView, StatusBar, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { TASK_REJECTION_REASONS } from '../../constants';
import { useAuth } from '../../contexts/AuthContext';
import { reportDB } from '../../lib/database';
import { IssueReport } from '../../types';

interface RejectionPhoto {
    uri: string;
    caption?: string;
}

export default function TaskRejectionScreen() {
    const { id } = useLocalSearchParams();
    const { t } = useTranslation();
    const { user } = useAuth();
    const [report, setReport] = useState<IssueReport | null>(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    // Rejection form state
    const [selectedReason, setSelectedReason] = useState<string>('');
    const [rejectionNotes, setRejectionNotes] = useState('');
    const [rejectionPhotos, setRejectionPhotos] = useState<RejectionPhoto[]>([]);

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

    const handleAddRejectionPhoto = (uri: string) => {
        const newPhoto: RejectionPhoto = {
            uri,
            caption: t('rejectionEvidenceCaption', { count: rejectionPhotos.length + 1 })
        };
        setRejectionPhotos(prev => [...prev, newPhoto]);
    };

    const handleRemoveRejectionPhoto = (index: number) => {
        setRejectionPhotos(prev => prev.filter((_, i) => i !== index));
    };

    const validateForm = () => {
        if (!selectedReason) {
            Alert.alert(t('validationError'), t('rejectionReasonRequired'));
            return false;
        }

        if (!rejectionNotes.trim()) {
            Alert.alert(t('validationError'), t('rejectionNotesRequired'));
            return false;
        }

        if (rejectionPhotos.length === 0) {
            Alert.alert(t('validationError'), t('rejectionPhotosRequired'));
            return false;
        }

        return true;
    };

    const handleSubmitRejection = async () => {
        if (!validateForm() || !report || !user) return;

        setSubmitting(true);
        try {
            // Convert photos to TaskPhoto format
            const taskPhotos = rejectionPhotos.map((photo, index) => ({
                id: `rejection_photo_${Date.now()}_${index}`,
                url: photo.uri, // In a real app, this would be uploaded to storage first
                type: 'evidence' as const,
                uploadedAt: new Date(),
                uploadedBy: user.id,
                caption: photo.caption
            }));

            // Prepare rejection data
            const rejectionData = {
                rejectedBy: {
                    workerId: user.id,
                    rejectedAt: new Date(),
                    reason: selectedReason as keyof typeof TASK_REJECTION_REASONS,
                    rejectionNotes: rejectionNotes.trim(),
                    photos: taskPhotos
                },
                status: 'rejected' as const,
                updatedAt: new Date().toISOString(),
                eventLog: [
                    ...(report.eventLog || []),
                    {
                        id: `rejection_${Date.now()}`,
                        timestamp: new Date().toISOString(),
                        description: t('taskRejectedByWorker', {
                            workerName: user.name,
                            reason: t(TASK_REJECTION_REASONS[selectedReason as keyof typeof TASK_REJECTION_REASONS].translationKey)
                        })
                    }
                ]
            };

            // Update the report with rejection data
            await reportDB.update(report.id, rejectionData);

            Alert.alert(
                t('success'),
                t('taskRejectedSuccessfully'),
                [
                    {
                        text: t('ok'),
                        onPress: () => router.replace('/(tabs)/tasks')
                    }
                ]
            );
        } catch (error) {
            console.error('Error rejecting task:', error);
            Alert.alert(t('error'), t('taskRejectionError'));
        } finally {
            setSubmitting(false);
        }
    };

    const isAssignedToCurrentUser = report?.assignedTo?.workerId === user?.id;
    const canReject = isAssignedToCurrentUser && report?.assignedTo?.status !== 'completed' && report?.assignedTo?.status !== 'rejected';

    if (loading) {
        return (
            <View className="flex-1 justify-center items-center bg-slate-100">
                <ActivityIndicator size="large" color="#0D9488" />
                <Text className="mt-2 text-slate-600">{t("loading")}</Text>
            </View>
        );
    }

    if (!report || !canReject) {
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
                    {t('rejectTask')}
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

                    {/* Rejection Reason */}
                    <View className="bg-white p-5 rounded-2xl shadow-sm mb-6">
                        <Text className="text-lg font-bold text-slate-900 mb-4">{t('rejectionReason')} *</Text>
                        <View className="space-y-3">
                            {Object.entries(TASK_REJECTION_REASONS).map(([key, reason]) => (
                                <TouchableOpacity
                                    key={key}
                                    onPress={() => setSelectedReason(key)}
                                    className={`p-4 rounded-xl border-2 ${selectedReason === key
                                            ? 'border-red-500 bg-red-50'
                                            : 'border-slate-200 bg-white'
                                        }`}
                                >
                                    <Text className={`font-semibold ${selectedReason === key ? 'text-red-700' : 'text-slate-900'
                                        }`}>
                                        {t(reason.translationKey)}
                                    </Text>
                                    <Text className="text-slate-600 text-sm mt-1">
                                        {t(reason.descriptionKey)}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                        {!selectedReason && (
                            <Text className="text-red-500 text-sm mt-2">{t('rejectionReasonRequired')}</Text>
                        )}
                    </View>

                    {/* Evidence Photos */}
                    <View className="bg-white p-5 rounded-2xl shadow-sm mb-6">
                        <Text className="text-lg font-bold text-slate-900 mb-4">{t('evidencePhotos')} *</Text>
                        <Text className="text-slate-600 text-sm mb-4">{t('evidencePhotosDescription')}</Text>

                        {/* Photo Grid */}
                        <View className="flex-row flex-wrap gap-3 mb-4">
                            {rejectionPhotos.map((photo, index) => (
                                <View key={index} className="relative">
                                    <Image
                                        source={{ uri: photo.uri }}
                                        className="w-20 h-20 rounded-lg"
                                        resizeMode="cover"
                                    />
                                    <TouchableOpacity
                                        onPress={() => handleRemoveRejectionPhoto(index)}
                                        className="absolute -top-2 -right-2 bg-red-500 rounded-full p-1"
                                    >
                                        <Ionicons name="close" size={12} color="white" />
                                    </TouchableOpacity>
                                </View>
                            ))}
                            {rejectionPhotos.length < 5 && (
                                <TouchableOpacity
                                    onPress={() => {/* TODO: Implement photo picker */ }}
                                    className="w-20 h-20 border-2 border-dashed border-slate-300 rounded-lg items-center justify-center"
                                >
                                    <Ionicons name="camera" size={24} color="#6b7280" />
                                </TouchableOpacity>
                            )}
                        </View>

                        {rejectionPhotos.length === 0 && (
                            <Text className="text-red-500 text-sm">{t('rejectionPhotosRequired')}</Text>
                        )}
                    </View>

                    {/* Rejection Notes */}
                    <View className="bg-white p-5 rounded-2xl shadow-sm mb-6">
                        <Text className="text-lg font-bold text-slate-900 mb-4">{t('rejectionNotes')} *</Text>
                        <TextInput
                            className="border border-slate-300 rounded-xl p-4 min-h-[120px] text-base"
                            placeholder={t('rejectionNotesPlaceholder')}
                            value={rejectionNotes}
                            onChangeText={setRejectionNotes}
                            multiline
                            textAlignVertical="top"
                        />
                        {rejectionNotes.trim().length === 0 && (
                            <Text className="text-red-500 text-sm mt-2">{t('rejectionNotesRequired')}</Text>
                        )}
                    </View>

                    {/* Submit Button */}
                    <TouchableOpacity
                        onPress={handleSubmitRejection}
                        disabled={submitting}
                        className={`p-4 rounded-xl mb-6 ${submitting ? 'bg-slate-400' : 'bg-red-600'}`}
                    >
                        {submitting ? (
                            <View className="flex-row items-center justify-center">
                                <ActivityIndicator size="small" color="white" />
                                <Text className="text-white font-bold text-lg ml-2">{t('submitting')}</Text>
                            </View>
                        ) : (
                            <View className="flex-row items-center justify-center">
                                <Ionicons name="close-circle" size={24} color="white" />
                                <Text className="text-white font-bold text-lg ml-2">{t('submitRejection')}</Text>
                            </View>
                        )}
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}