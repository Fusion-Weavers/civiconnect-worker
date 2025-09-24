import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Alert, Image, ScrollView, StatusBar, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import TaskCard from '../../components/TaskCard';
import { useAuth } from '../../contexts/AuthContext';
import { TaskService } from '../../lib/services/TaskService';
import { useCameraStore } from '../../stores/cameraStore';
import { Report } from '../../types/worker-integration';
import { processImage } from '../../utils/imageUtils';

export default function TaskCompletionScreen() {
    const { id } = useLocalSearchParams();
    const { t } = useTranslation();
    const { user } = useAuth();
    const [report, setReport] = useState<Report | null>(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [photos, setPhotos] = useState<string[]>([]);

    // Camera store
    const { capturedImage, setCapturedImage } = useCameraStore();

    // Completion form state
    const [completionNotes, setCompletionNotes] = useState('');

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
                setPhotos(prev => [...prev, uploadedUrl]);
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

    const handleTakePhoto = () => {
        console.log('Taking photo - navigating to camera');
        router.push('/report/camera');
    };

    const handleRemovePhoto = (index: number) => {
        setPhotos(prev => prev.filter((_, i) => i !== index));
    };

    const validateForm = () => {
        if (!completionNotes.trim()) {
            Alert.alert(t('validationError'), t('completionNotesRequired'));
            return false;
        }

        if (photos.length === 0) {
            Alert.alert(t('validationError'), t('completionPhotosRequired'));
            return false;
        }

        return true;
    };

    const handleSubmitCompletion = async () => {
        if (!validateForm() || !report || !user) return;

        setSubmitting(true);
        try {
            // Photos are already uploaded to ImgBB, so we use them directly
            const completionData = {
                completionImages: photos, // These are already ImgBB URLs
                completionNotes: completionNotes.trim(),
            };

            // Update the report with completion data in Firestore
            await TaskService.completeTask(report.id, user.employeeId, completionData);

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
                    {t('completeTask')}
                </Text>
                <TouchableOpacity onPress={() => router.back()} className="p-2 bg-slate-100 rounded-full">
                    <Ionicons name="close" size={24} color="#374151" />
                </TouchableOpacity>
            </View>

            <ScrollView className="flex-1">
                <View className="p-6">
                    {/* Task Card */}
                    <TaskCard
                        task={report}
                        showActions={false}
                        compact={false}
                    />

                    {/* Before/After Comparison */}
                    {report.images && report.images.length > 0 && (
                        <View className="bg-white p-5 rounded-2xl shadow-sm mb-6">
                            <Text className="text-lg font-bold text-slate-900 mb-4">{t('beforeAfterComparison')}</Text>

                            {/* Before Section */}
                            <View className="mb-4">
                                <Text className="text-sm font-semibold text-slate-700 mb-2">{t('beforePhotos')}</Text>
                                <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row gap-3">
                                    {report.images.slice(0, 3).map((image, index) => (
                                        <View key={index} className="relative">
                                            <Image
                                                source={{ uri: image }}
                                                className="w-24 h-24 rounded-lg"
                                                resizeMode="cover"
                                            />
                                            <View className="absolute top-1 left-1 bg-red-600 rounded px-2 py-1">
                                                <Text className="text-white text-xs font-bold">{t('before')}</Text>
                                            </View>
                                        </View>
                                    ))}
                                </ScrollView>
                            </View>

                            {/* After Section */}
                            <View>
                                <Text className="text-sm font-semibold text-slate-700 mb-2">{t('afterPhotos')}</Text>
                                <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row gap-3">
                                    {photos.map((uri, index) => (
                                        <View key={index} className="relative">
                                            <Image
                                                source={{ uri }}
                                                className="w-24 h-24 rounded-lg"
                                                resizeMode="cover"
                                            />
                                            <View className="absolute top-1 left-1 bg-green-600 rounded px-2 py-1">
                                                <Text className="text-white text-xs font-bold">{t('after')}</Text>
                                            </View>
                                            <TouchableOpacity
                                                onPress={() => handleRemovePhoto(index)}
                                                className="absolute -top-1 -right-1 bg-red-500 rounded-full p-1"
                                            >
                                                <Ionicons name="close" size={12} color="white" />
                                            </TouchableOpacity>
                                        </View>
                                    ))}
                                    {photos.length < 5 && (
                                        <TouchableOpacity
                                            onPress={handleTakePhoto}
                                            disabled={isUploading}
                                            className={`w-24 h-24 border-2 border-dashed rounded-lg items-center justify-center ${isUploading ? 'border-slate-200 bg-slate-50' : 'border-slate-300'
                                                }`}
                                        >
                                            {isUploading ? (
                                                <>
                                                    <ActivityIndicator size="small" color="#6b7280" />
                                                    <Text className="text-xs text-slate-600 mt-1">{t('uploading')}</Text>
                                                </>
                                            ) : (
                                                <>
                                                    <Ionicons name="camera" size={20} color="#6b7280" />
                                                    <Text className="text-xs text-slate-600 mt-1">{t('addPhoto')}</Text>
                                                </>
                                            )}
                                        </TouchableOpacity>
                                    )}
                                </ScrollView>
                                <Text className="text-xs text-slate-500 mt-2">{t('minimumOnePhotoRequired')}</Text>
                            </View>
                        </View>
                    )}

                    {/* Completion Photos (Fallback for tasks without original images) */}
                    {(!report.images || report.images.length === 0) && (
                        <View className="bg-white p-5 rounded-2xl shadow-sm mb-6">
                            <Text className="text-lg font-bold text-slate-900 mb-4">{t('completionPhotos')} *</Text>
                            <Text className="text-slate-600 text-sm mb-4">{t('completionPhotosDescription')}</Text>

                            <View className="flex-row flex-wrap gap-3 mb-4">
                                {photos.map((uri, index) => (
                                    <View key={index} className="relative">
                                        <Image
                                            source={{ uri }}
                                            className="w-20 h-20 rounded-lg"
                                            resizeMode="cover"
                                        />
                                        <TouchableOpacity
                                            onPress={() => handleRemovePhoto(index)}
                                            className="absolute -top-2 -right-2 bg-red-500 rounded-full p-1"
                                        >
                                            <Ionicons name="close" size={12} color="white" />
                                        </TouchableOpacity>
                                    </View>
                                ))}
                                {photos.length < 5 && (
                                    <TouchableOpacity
                                        onPress={handleTakePhoto}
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
                    )}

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
                    </View>

                    {/* Submit Button */}
                    <TouchableOpacity
                        onPress={handleSubmitCompletion}
                        disabled={submitting || isUploading}
                        className={`p-4 rounded-xl mb-6 ${(submitting || isUploading) ? 'bg-slate-400' : 'bg-green-600'
                            }`}
                    >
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
