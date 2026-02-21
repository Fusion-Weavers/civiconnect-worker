import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Alert, Image, ScrollView, StatusBar, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { TASK_REJECTION_REASONS } from '../../constants';
import { useAuth } from '../../contexts/AuthContext';
import { TaskService } from '../../lib/services/TaskService';
import { useCameraStore } from '../../stores/cameraStore';
import { Report } from '../../types/worker-integration';
import { processImage } from '../../utils/imageUtils';

export default function TaskRejectionScreen() {
    const { id } = useLocalSearchParams();
    const { t } = useTranslation();
    const { user } = useAuth();
    const [report, setReport] = useState<Report | null>(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [isUploading, setIsUploading] = useState(false);

    // Camera store
    const { capturedImage, setCapturedImage } = useCameraStore();

    // Rejection form state
    const [selectedReason, setSelectedReason] = useState<string>('');
    const [rejectionNotes, setRejectionNotes] = useState('');
    const [rejectionPhotos, setRejectionPhotos] = useState<string[]>([]);

    useEffect(() => {
        const fetchReport = async () => {
            try {
                const fetchedReport = await TaskService.getTaskById(id as string);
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

    const handleImageUpload = useCallback(async (uri: string): Promise<string | null> => {
        setIsUploading(true);
        const formDataUpload = new FormData();
        formDataUpload.append('image', {
            uri,
            name: new Date().toISOString() + '_photo.jpg',
            type: 'image/jpeg'
        } as any);

        try {
            const response = await fetch('https://api.imgbb.com/1/upload?key=d717022a6541f7e3b15b41340d185015', {
                method: 'POST',
                body: formDataUpload
            });
            const data = await response.json();

            if (data.success) {
                return data.data.url;
            } else {
                throw new Error('Upload failed');
            }
        } catch (error) {
            console.error('Error uploading image to ImgBB:', error);
            Alert.alert(t('error'), t('imageUploadFailed'));
            return null;
        } finally {
            setIsUploading(false);
        }
    }, [t]);

    const handleProcessCapturedImage = useCallback(async (uri: string) => {
        try {
            // Process the image
            const processedUri = await processImage(uri, {
                maxWidth: 1920,
                maxHeight: 1920,
                quality: 0.8,
            });

            // Upload to ImgBB
            const uploadedUrl = await handleImageUpload(processedUri);
            if (uploadedUrl) {
                setRejectionPhotos(prev => [...prev, uploadedUrl]);
            }
        } catch (error) {
            console.error("Error processing captured photo:", error);
            Alert.alert(
                t("cameraProcessingErrorTitle"),
                t("cameraProcessingErrorMessage"),
                [{ text: t("alertOK") }]
            );
        }
    }, [handleImageUpload, t]);

    // Handle captured image from camera store
    useEffect(() => {
        if (capturedImage) {
            console.log('Processing captured image:', capturedImage);
            handleProcessCapturedImage(capturedImage);
            setCapturedImage(null); // Clear the captured image
        }
    }, [capturedImage, setCapturedImage, handleProcessCapturedImage]);

    const handleTakeRejectionPhoto = () => {
        console.log('Taking rejection photo - navigating to camera');
        router.push('/report/camera');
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
        return true;
    };

    const handleSubmitRejection = async () => {
        if (!validateForm() || !report || !user) return;

        setSubmitting(true);
        try {
            // Photos are already uploaded to ImgBB, so we use them directly
            const rejectionData = {
                rejectionReason: selectedReason,
                rejectionNotes: rejectionNotes.trim(),
                rejectionImages: rejectionPhotos, // These are already ImgBB URLs
            };

            await TaskService.rejectTask(report.id, user.employeeId, rejectionData);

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

    if (loading) {
        return (
            <View className="flex-1 justify-center items-center bg-slate-100">
                <ActivityIndicator size="large" color="#0D9488" />
                <Text className="mt-2 text-slate-600">{t("loading")}</Text>
            </View>
        );
    }

    if (!report) {
        return (
            <View className="flex-1 justify-center items-center bg-slate-100">
                <Text className="text-slate-600">{t("taskNotAccessible")}</Text>
            </View>
        );
    }

    return (
        <SafeAreaView className="flex-1 bg-slate-100" edges={['top', 'bottom']}>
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
                    </View>

                    {/* Rejection Reason */}
                    <View className="bg-white p-5 rounded-2xl shadow-sm mb-6">
                        <Text className="text-lg font-bold text-slate-900 mb-4">{t('rejectionReasonTitle')} *</Text>
                        <View className="space-y-3">
                            {Object.entries(TASK_REJECTION_REASONS).map(([key, reason]) => (
                                <TouchableOpacity
                                    key={key}
                                    onPress={() => setSelectedReason(key)}
                                    className={`p-4 rounded-xl border-2 ${selectedReason === key ? 'border-red-500 bg-red-50' : 'border-slate-200 bg-white'}`}>
                                    <Text className={`font-semibold ${selectedReason === key ? 'text-red-700' : 'text-slate-900'}`}>
                                        {t(reason.translationKey)}
                                    </Text>
                                    <Text className="text-slate-600 text-sm mt-1">
                                        {t(reason.descriptionKey)}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    {/* Evidence Photos */}
                    <View className="bg-white p-5 rounded-2xl shadow-sm mb-6">
                        <Text className="text-lg font-bold text-slate-900 mb-4">{t('evidencePhotosTitle')}</Text>
                        <View className="flex-row flex-wrap gap-3 mb-4">
                            {rejectionPhotos.map((uri, index) => (
                                <View key={index} className="relative">
                                    <Image source={{ uri }} className="w-20 h-20 rounded-lg" resizeMode="cover" />
                                    <TouchableOpacity onPress={() => handleRemoveRejectionPhoto(index)} className="absolute -top-2 -right-2 bg-red-500 rounded-full p-1">
                                        <Ionicons name="close" size={12} color="white" />
                                    </TouchableOpacity>
                                </View>
                            ))}
                            {rejectionPhotos.length < 5 && (
                                <TouchableOpacity
                                    onPress={handleTakeRejectionPhoto}
                                    disabled={isUploading}
                                    className={`w-20 h-20 border-2 border-dashed rounded-lg items-center justify-center ${isUploading ? 'border-slate-200 bg-slate-50' : 'border-slate-300'
                                        }`}
                                >
                                    {isUploading ? (
                                        <>
                                            <ActivityIndicator size="small" color="#6b7280" />
                                            <Text className="text-xs text-slate-600 mt-1">{t('uploading')}</Text>
                                        </>
                                    ) : (
                                        <Ionicons name="camera" size={24} color="#6b7280" />
                                    )}
                                </TouchableOpacity>
                            )}
                        </View>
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
                    </View>

                    {/* Submit Button */}
                    <TouchableOpacity
                        onPress={handleSubmitRejection}
                        disabled={submitting || isUploading}
                        className={`p-4 rounded-xl mb-6 ${(submitting || isUploading) ? 'bg-slate-400' : 'bg-red-600'}`}>
                        {submitting ? (
                            <View className="flex-row items-center justify-center">
                                <ActivityIndicator size="small" color="white" />
                                <Text className="text-white font-bold text-lg ml-2">{t('submitting')}</Text>
                            </View>
                        ) : isUploading ? (
                            <View className="flex-row items-center justify-center">
                                <ActivityIndicator size="small" color="white" />
                                <Text className="text-white font-bold text-lg ml-2">{t('uploadingImages')}</Text>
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
