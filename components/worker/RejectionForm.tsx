import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import React, { useState } from 'react';
import {
    Alert,
    Image,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { TASK_REJECTION_REASONS, TaskRejectionReason } from '../../constants';
import { TaskPhoto } from '../../types';

interface RejectionFormProps {
    onSubmit: (data: {
        reason: TaskRejectionReason;
        rejectionNotes: string;
        photos: TaskPhoto[];
    }) => void;
    onCancel: () => void;
    isLoading?: boolean;
}

const RejectionForm: React.FC<RejectionFormProps> = ({
    onSubmit,
    onCancel,
    isLoading = false
}) => {
    const [selectedReason, setSelectedReason] = useState<TaskRejectionReason | null>(null);
    const [rejectionNotes, setRejectionNotes] = useState('');
    const [photos, setPhotos] = useState<TaskPhoto[]>([]);
    const [errors, setErrors] = useState<{ [key: string]: string }>({});

    const requestPermissions = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert(
                'Permission Required',
                'Camera roll permissions are required to upload photos.',
                [{ text: 'OK' }]
            );
            return false;
        }
        return true;
    };

    const pickImage = async () => {
        const hasPermission = await requestPermissions();
        if (!hasPermission) return;

        try {
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [4, 3],
                quality: 0.8,
            });

            if (!result.canceled && result.assets[0]) {
                const newPhoto: TaskPhoto = {
                    id: Date.now().toString(),
                    url: result.assets[0].uri,
                    type: 'evidence',
                    uploadedAt: new Date(),
                    uploadedBy: 'current-worker', // This should come from auth context
                    caption: '',
                    location: undefined // Could be added with geolocation
                };
                setPhotos(prev => [...prev, newPhoto]);
            }
        } catch (error) {
            Alert.alert('Error', 'Failed to pick image. Please try again.');
        }
    };

    const takePhoto = async () => {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert(
                'Permission Required',
                'Camera permissions are required to take photos.',
                [{ text: 'OK' }]
            );
            return;
        }

        try {
            const result = await ImagePicker.launchCameraAsync({
                allowsEditing: true,
                aspect: [4, 3],
                quality: 0.8,
            });

            if (!result.canceled && result.assets[0]) {
                const newPhoto: TaskPhoto = {
                    id: Date.now().toString(),
                    url: result.assets[0].uri,
                    type: 'evidence',
                    uploadedAt: new Date(),
                    uploadedBy: 'current-worker', // This should come from auth context
                    caption: '',
                    location: undefined // Could be added with geolocation
                };
                setPhotos(prev => [...prev, newPhoto]);
            }
        } catch (error) {
            Alert.alert('Error', 'Failed to take photo. Please try again.');
        }
    };

    const removePhoto = (photoId: string) => {
        setPhotos(prev => prev.filter(photo => photo.id !== photoId));
    };

    const validateForm = () => {
        const newErrors: { [key: string]: string } = {};

        if (!selectedReason) {
            newErrors.reason = 'Please select a rejection reason';
        }

        if (!rejectionNotes.trim()) {
            newErrors.rejectionNotes = 'Rejection explanation is required';
        }

        if (photos.length === 0) {
            newErrors.photos = 'At least one photo is required to reject the task';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = () => {
        if (!validateForm() || !selectedReason) return;

        onSubmit({
            reason: selectedReason,
            rejectionNotes: rejectionNotes.trim(),
            photos
        });
    };

    const renderReasonOption = (reason: TaskRejectionReason) => {
        const reasonConfig = TASK_REJECTION_REASONS[reason];
        const isSelected = selectedReason === reason;

        return (
            <TouchableOpacity
                key={reason}
                className={`p-4 rounded-lg border mb-2 ${isSelected
                        ? 'border-red-300 bg-red-50'
                        : 'border-gray-200 bg-white'
                    }`}
                onPress={() => setSelectedReason(reason)}
            >
                <Text className={`font-semibold capitalize ${isSelected ? 'text-red-700' : 'text-slate-900'
                    }`}>
                    {reason.replace(/_/g, ' ')}
                </Text>
                <Text className="text-sm text-slate-600 mt-1">
                    {reasonConfig.descriptionKey}
                </Text>
            </TouchableOpacity>
        );
    };

    return (
        <ScrollView className="flex-1 bg-white">
            <View className="p-6">
                <Text className="text-2xl font-bold text-slate-900 mb-2">
                    Reject Task
                </Text>
                <Text className="text-sm text-slate-600 mb-6">
                    Please provide a reason and evidence for rejecting this task.
                </Text>

                {/* Rejection Reason */}
                <View className="mb-6">
                    <Text className="text-lg font-semibold text-slate-900 mb-3">
                        Reason for Rejection *
                    </Text>
                    {Object.keys(TASK_REJECTION_REASONS).map((reason) =>
                        renderReasonOption(reason as TaskRejectionReason)
                    )}
                    {errors.reason && (
                        <Text className="text-red-600 text-sm mt-2">{errors.reason}</Text>
                    )}
                </View>

                {/* Rejection Notes */}
                <View className="mb-6">
                    <Text className="text-lg font-semibold text-slate-900 mb-2">
                        Explanation *
                    </Text>
                    <Text className="text-sm text-slate-600 mb-3">
                        Provide detailed explanation for rejecting this task
                    </Text>
                    <TextInput
                        value={rejectionNotes}
                        onChangeText={setRejectionNotes}
                        placeholder="Explain why this task cannot be completed..."
                        className="bg-gray-50 border border-gray-300 rounded-lg p-4 min-h-[100px]"
                        multiline
                        textAlignVertical="top"
                    />
                    {errors.rejectionNotes && (
                        <Text className="text-red-600 text-sm mt-1">{errors.rejectionNotes}</Text>
                    )}
                </View>

                {/* Photo Upload */}
                <View className="mb-6">
                    <Text className="text-lg font-semibold text-slate-900 mb-2">
                        Evidence Photos *
                    </Text>
                    <Text className="text-sm text-slate-600 mb-4">
                        Upload photos showing why this task cannot be completed (required)
                    </Text>

                    {/* Photo Grid */}
                    {photos.length > 0 && (
                        <View className="flex-row flex-wrap mb-4">
                            {photos.map((photo) => (
                                <View key={photo.id} className="relative mr-2 mb-2">
                                    <Image
                                        source={{ uri: photo.url }}
                                        className="w-20 h-20 rounded-lg"
                                    />
                                    <TouchableOpacity
                                        className="absolute -top-2 -right-2 bg-red-600 rounded-full p-1"
                                        onPress={() => removePhoto(photo.id)}
                                    >
                                        <Ionicons name="close" size={12} color="white" />
                                    </TouchableOpacity>
                                </View>
                            ))}
                        </View>
                    )}

                    {/* Upload Buttons */}
                    <View className="flex-row space-x-3">
                        <TouchableOpacity
                            className="flex-1 bg-teal-600 py-3 rounded-lg flex-row items-center justify-center"
                            onPress={takePhoto}
                        >
                            <Ionicons name="camera" size={20} color="white" />
                            <Text className="text-white font-semibold ml-2">Take Photo</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            className="flex-1 bg-slate-600 py-3 rounded-lg flex-row items-center justify-center"
                            onPress={pickImage}
                        >
                            <Ionicons name="images" size={20} color="white" />
                            <Text className="text-white font-semibold ml-2">Gallery</Text>
                        </TouchableOpacity>
                    </View>

                    {errors.photos && (
                        <Text className="text-red-600 text-sm mt-2">{errors.photos}</Text>
                    )}
                </View>

                {/* Warning Message */}
                <View className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                    <View className="flex-row items-center mb-2">
                        <Ionicons name="warning-outline" size={20} color="#d97706" />
                        <Text className="text-yellow-800 font-semibold ml-2">Important</Text>
                    </View>
                    <Text className="text-yellow-700 text-sm">
                        Task rejection will notify supervisors and may require approval.
                        Please ensure your reason and evidence are accurate.
                    </Text>
                </View>

                {/* Action Buttons */}
                <View className="flex-row space-x-4">
                    <TouchableOpacity
                        className="flex-1 bg-gray-200 py-4 rounded-lg items-center"
                        onPress={onCancel}
                        disabled={isLoading}
                    >
                        <Text className="text-gray-700 font-semibold">Cancel</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        className="flex-1 bg-red-600 py-4 rounded-lg items-center"
                        onPress={handleSubmit}
                        disabled={isLoading}
                    >
                        {isLoading ? (
                            <Text className="text-white font-semibold">Rejecting...</Text>
                        ) : (
                            <Text className="text-white font-semibold">Reject Task</Text>
                        )}
                    </TouchableOpacity>
                </View>
            </View>
        </ScrollView>
    );
};

export default RejectionForm;