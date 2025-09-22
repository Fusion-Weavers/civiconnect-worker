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
import { TaskPhoto } from '../../types';

interface CompletionFormProps {
    onSubmit: (data: {
        completionNotes: string;
        photos: TaskPhoto[];
        qualityRating: number;
    }) => void;
    onCancel: () => void;
    isLoading?: boolean;
}

const CompletionForm: React.FC<CompletionFormProps> = ({
    onSubmit,
    onCancel,
    isLoading = false
}) => {
    const [completionNotes, setCompletionNotes] = useState('');
    const [photos, setPhotos] = useState<TaskPhoto[]>([]);
    const [qualityRating, setQualityRating] = useState(5);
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
                    type: 'after',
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
                    type: 'after',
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

        if (!completionNotes.trim()) {
            newErrors.completionNotes = 'Completion notes are required';
        }

        if (photos.length === 0) {
            newErrors.photos = 'At least one photo is required to complete the task';
        }

        if (qualityRating < 1 || qualityRating > 5) {
            newErrors.qualityRating = 'Quality rating must be between 1 and 5';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = () => {
        if (!validateForm()) return;

        onSubmit({
            completionNotes: completionNotes.trim(),
            photos,
            qualityRating
        });
    };

    const renderStars = () => {
        return (
            <View className="flex-row justify-center mb-4">
                {[1, 2, 3, 4, 5].map((star) => (
                    <TouchableOpacity
                        key={star}
                        onPress={() => setQualityRating(star)}
                        className="mx-1"
                    >
                        <Ionicons
                            name={star <= qualityRating ? "star" : "star-outline"}
                            size={32}
                            color={star <= qualityRating ? "#fbbf24" : "#d1d5db"}
                        />
                    </TouchableOpacity>
                ))}
            </View>
        );
    };

    return (
        <ScrollView className="flex-1 bg-white">
            <View className="p-6">
                <Text className="text-2xl font-bold text-slate-900 mb-6">
                    Complete Task
                </Text>

                {/* Quality Rating */}
                <View className="mb-6">
                    <Text className="text-lg font-semibold text-slate-900 mb-2">
                        Quality Rating
                    </Text>
                    <Text className="text-sm text-slate-600 mb-4">
                        How would you rate the quality of your work?
                    </Text>
                    {renderStars()}
                    {errors.qualityRating && (
                        <Text className="text-red-600 text-sm mt-1">{errors.qualityRating}</Text>
                    )}
                </View>

                {/* Completion Notes */}
                <View className="mb-6">
                    <Text className="text-lg font-semibold text-slate-900 mb-2">
                        Completion Notes *
                    </Text>
                    <TextInput
                        value={completionNotes}
                        onChangeText={setCompletionNotes}
                        placeholder="Describe what you did to complete this task..."
                        className="bg-gray-50 border border-gray-300 rounded-lg p-4 min-h-[100px]"
                        multiline
                        textAlignVertical="top"
                    />
                    {errors.completionNotes && (
                        <Text className="text-red-600 text-sm mt-1">{errors.completionNotes}</Text>
                    )}
                </View>

                {/* Photo Upload */}
                <View className="mb-6">
                    <Text className="text-lg font-semibold text-slate-900 mb-2">
                        Photos *
                    </Text>
                    <Text className="text-sm text-slate-600 mb-4">
                        Upload photos showing the completed work (required)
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
                        className="flex-1 bg-green-600 py-4 rounded-lg items-center"
                        onPress={handleSubmit}
                        disabled={isLoading}
                    >
                        {isLoading ? (
                            <Text className="text-white font-semibold">Completing...</Text>
                        ) : (
                            <Text className="text-white font-semibold">Complete Task</Text>
                        )}
                    </TouchableOpacity>
                </View>
            </View>
        </ScrollView>
    );
};

export default CompletionForm;