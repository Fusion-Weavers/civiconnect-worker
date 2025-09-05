import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator,
  StyleSheet,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as ImagePicker from 'expo-image-picker';

import {
  PRIORITY_LEVELS,
  QUICK_TEMPLATES,
  REPORT_CATEGORIES,
} from "../../constants";
import { useCameraStore } from "../../stores/cameraStore";
import { useLocationStore } from "../../stores/locationStore";
import { useAudioStore } from "../../stores/audioStore";
import { createReport } from "../../lib/apiClient";
import { syncService } from "../../lib/syncService";
import { ValidationError } from "../../types";
import { reportCreationRules } from "../../utils/validation";

interface ReportFormData {
  id: string; 
  title: string;
  description: string;
  category: {
    main: string;
    sub: string;
  };
  priority: "low" | "medium" | "high" | "emergency";
  images: string[];
  location?: {
    latitude: number;
    longitude: number;
    address: string;
    isAnonymized: boolean;
  };
  audio?: string;
}

// Dynamic Image Gallery component with a masonry layout
const DynamicImageGallery = ({ images, onImagesChange, onCameraPress, onUploadPress }: {
  images: string[];
  onImagesChange: (images: string[]) => void;
  onCameraPress: () => void;
  onUploadPress: () => void;
}) => {
  const handleDeleteImage = (indexToDelete: number) => {
    onImagesChange(images.filter((_, index) => index !== indexToDelete));
  };

  const columns = [[], []] as string[][];
  images.forEach((image, index) => {
    columns[index % 2].push(image);
  });

  return (
    <View>
       <View className="flex-row space-x-3 mb-4">
           <TouchableOpacity
            onPress={onCameraPress}
            className="flex-1 bg-blue-600 rounded-xl p-4 flex-row items-center justify-center"
          >
            <Ionicons name="camera-outline" size={22} color="white" />
            <Text className="text-white font-semibold ml-2 text-base">Take Photo</Text>
          </TouchableOpacity>
           <TouchableOpacity
            onPress={onUploadPress}
            className="flex-1 bg-gray-100 rounded-xl p-4 flex-row items-center justify-center"
          >
            <Ionicons name="image-outline" size={22} color="#374151" />
            <Text className="text-gray-800 font-semibold ml-2 text-base">Upload</Text>
          </TouchableOpacity>
        </View>

      <View className="flex-row justify-between">
        {columns.map((column, colIndex) => (
          <View key={colIndex} className="w-[48%]">
            {column.map((uri, index) => (
              <View key={index} className="mb-3 rounded-lg overflow-hidden">
                <Image
                  source={{ uri }}
                  className="w-full"
                  style={{ aspectRatio: Math.random() * 0.5 + 0.8 }} // Dynamic height
                />
                <TouchableOpacity
                  onPress={() => handleDeleteImage(images.indexOf(uri))}
                  className="absolute top-1 right-1 bg-black/50 rounded-full p-1"
                >
                  <Ionicons name="close" size={18} color="white" />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        ))}
      </View>
    </View>
  );
};


export default function CreateReportScreen() {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<Omit<ReportFormData, "id">>({
    title: "",
    description: "",
    category: { main: "", sub: "" },
    priority: "medium",
    images: [],
  });
  const [errors, setErrors] = useState<ValidationError[]>([]);
  const [showEmergencyConfirm, setShowEmergencyConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { capturedImage, setCapturedImage } = useCameraStore();
  const { location, address, anonymized } = useLocationStore();
  const { recordingUri, reset: resetAudio } = useAudioStore();

  useEffect(() => {
    if (capturedImage) {
      setFormData((prev) => ({
        ...prev,
        images: [...prev.images, capturedImage],
      }));
      setCapturedImage(null); 
      setErrors((prev) => prev.filter((error) => error.field !== "images"));
    }
  }, [capturedImage, setCapturedImage]);

  useEffect(() => {
    if (location) {
      setFormData((prev) => ({
        ...prev,
        location: {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          address: address || "",
          isAnonymized: anonymized || false,
        },
      }));
      setErrors((prev) => prev.filter((error) => error.field !== "location"));
    }
  }, [location, address, anonymized]);

  useEffect(() => {
    if (recordingUri) {
      setFormData((prev) => ({
        ...prev,
        audio: recordingUri,
      }));
    }
  }, [recordingUri]);

  const totalSteps = 5;

  const getFieldError = (field: string): string | undefined => {
    return errors.find((error) => error.field === field)?.message;
  };

  const validateCurrentStep = (): boolean => {
    let stepErrors: ValidationError[] = [];

    switch (currentStep) {
      case 1: 
        if (!formData.category.main) {
          stepErrors.push({
            field: "category",
            message: "Please select a category",
          });
        }
        if (!formData.category.sub) {
          stepErrors.push({
            field: "subcategory",
            message: "Please select a subcategory",
          });
        }
        break;
      case 2: 
        const titleError = reportCreationRules.title(formData.title);
        if (titleError) {
          stepErrors.push({ field: "title", message: titleError });
        }
        const descError = reportCreationRules.description(formData.description);
        if (descError) {
          stepErrors.push({ field: "description", message: descError });
        }
        break;
      case 3: 
        if (formData.images.length === 0) {
          stepErrors.push({
            field: "images",
            message: "Please add at least one photo",
          });
        }
        break;
      case 4:
        if (!formData.location) {
          stepErrors.push({
            field: "location",
            message: "Please select a location",
          });
        }
        break;
    }

    setErrors(stepErrors);
    return stepErrors.length === 0;
  };

  const handleNext = () => {
    if (validateCurrentStep()) {
      if (currentStep < totalSteps) {
        setCurrentStep(currentStep + 1);
      } else {
        handleSubmit();
      }
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      setErrors([]); 
    } else {
      router.back();
    }
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    const reportData: ReportFormData = {
      ...formData,
      id: `report_${Date.now()}`,
    };

    if (syncService.isOnlineNow()) {
      try {
        const response: any = await createReport(reportData);
        if (response.success) {
          Alert.alert(
            "Report Created",
            "Your report has been submitted successfully!",
            [{ text: "OK", onPress: () => router.back() }]
          );
          resetAudio();
        } else {
          Alert.alert(
            "Submission Failed",
            "Could not submit the report. Please try again."
          );
        }
      } catch (error) {
        console.error("Error submitting report:", error);
        Alert.alert(
          "An Error Occurred",
          "An unexpected error occurred. Please try again later."
        );
      } finally {
        setIsSubmitting(false);
      }
    } else {
      await syncService.addToQueue(reportData);
      Alert.alert(
        "Offline Mode",
        "You are currently offline. Your report has been saved and will be submitted automatically when you reconnect.",
        [{ text: "OK", onPress: () => router.back() }]
      );
      resetAudio();
      setIsSubmitting(false);
    }
  };

  const handleTemplateSelect = (templateKey: string) => {
    const template =
      QUICK_TEMPLATES[templateKey as keyof typeof QUICK_TEMPLATES];
    if (template) {
      setFormData({
        ...formData,
        title: template.title,
        description: template.description,
        category: template.category,
        priority: template.priority,
      });
      setErrors([]);
    }
  };

  const handlePrioritySelect = (
    priority: "low" | "medium" | "high" | "emergency"
  ) => {
    if (priority === "emergency") {
      setShowEmergencyConfirm(true);
    } else {
      setFormData({ ...formData, priority });
    }
  };

  const confirmEmergencyPriority = () => {
    setFormData({ ...formData, priority: "emergency" });
    setShowEmergencyConfirm(false);
  };

  const handleImagesChange = (images: string[]) => {
    setFormData({ ...formData, images });
    setErrors(errors.filter((error) => error.field !== "images"));
  };

  const handleCameraPress = () => {
    router.push("/report/camera");
  };

  const handleImagePicker = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Sorry, we need camera roll permissions to make this work!');
      return;
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.8,
    });

    if (!result.canceled) {
        const uris = result.assets.map(asset => asset.uri);
        setFormData(prev => ({ ...prev, images: [...prev.images, ...uris] }));
    }
  };

  const handleLocationPress = () => {
    router.push("/report/location");
  };

  const handleAudioPress = () => {
    router.push("/report/audio");
  };

  const handleDeleteAudio = () => {
    setFormData(prev => ({...prev, audio: undefined}));
    resetAudio();
  }

  const renderStepIndicator = () => (
    <View className="flex-row justify-center items-center mb-6">
      {Array.from({ length: totalSteps }, (_, index) => (
        <View key={index} className="flex-row items-center">
          <View
            className={`w-8 h-8 rounded-full items-center justify-center ${
              index + 1 <= currentStep ? "bg-blue-600" : "bg-gray-300"
            }`}
          >
            {index + 1 < currentStep ? (
              <Ionicons name="checkmark" size={18} color="white" />
            ) : (
              <Text
                className={`text-sm font-semibold ${
                  index + 1 <= currentStep ? "text-white" : "text-gray-600"
                }`}
              >
                {index + 1}
              </Text>
            )}
          </View>
          {index < totalSteps - 1 && (
            <View
              className={`w-8 h-0.5 mx-2 ${
                index + 1 < currentStep ? "bg-blue-600" : "bg-gray-300"
              }`}
            />
          )}
        </View>
      ))}
    </View>
  );

  const renderStep1 = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      {/* Quick Templates */}
      <View className="mb-6">
        <Text className="text-lg font-semibold text-gray-800 mb-3 px-1">
          Quick Templates
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View className="flex-row gap-2 px-1">
            {Object.entries(QUICK_TEMPLATES).map(([key, template]) => (
              <TouchableOpacity
                key={key}
                onPress={() => handleTemplateSelect(key)}
                className="bg-white border border-gray-200 rounded-full px-4 py-2"
              >
                <Text className="text-gray-700 text-sm font-medium">
                  {template.title}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </View>

      {/* Category Selection */}
      <View className="bg-white rounded-2xl shadow-sm p-5 mb-6">
        <Text className="text-lg font-semibold text-gray-900 mb-4">
          What is the issue about? *
        </Text>
        <View className="flex-row flex-wrap justify-between">
          {Object.entries(REPORT_CATEGORIES).map(([key, category]) => (
            <TouchableOpacity
              key={key}
              onPress={() =>
                setFormData({
                  ...formData,
                  category: { main: key, sub: "" },
                })
              }
              className={`w-[48%] p-4 rounded-xl items-center justify-center mb-3 ${
                formData.category.main === key
                  ? "bg-blue-100 border border-blue-400"
                  : "bg-gray-50 border border-gray-200"
              }`}
            >
              <Ionicons
                name={category.icon}
                size={28}
                color={
                  formData.category.main === key ? "#3b82f6" : "#4b5563"
                }
              />
              <Text
                className={`mt-2 text-center text-sm font-semibold ${
                  formData.category.main === key
                    ? "text-blue-800"
                    : "text-gray-800"
                }`}
              >
                {category.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        {getFieldError("category") && !formData.category.main && (
          <Text className="text-red-500 text-sm mt-2">
            {getFieldError("category")}
          </Text>
        )}

        {/* Subcategory Selection */}
        {formData.category.main && (
          <View className="mt-5 pt-5 border-t border-gray-200">
            <Text className="text-md font-semibold text-gray-800 mb-3">
              Can you be more specific? *
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {Object.entries(
                REPORT_CATEGORIES[
                  formData.category.main as keyof typeof REPORT_CATEGORIES
                ].subcategories
              ).map(([key, label]) => (
                <TouchableOpacity
                  key={key}
                  onPress={() =>
                    setFormData({
                      ...formData,
                      category: { ...formData.category, sub: key },
                    })
                  }
                  className={`px-4 py-2 rounded-full ${
                    formData.category.sub === key
                      ? "bg-blue-600"
                      : "bg-gray-100"
                  }`}
                >
                  <Text
                    className={`text-sm font-semibold ${
                      formData.category.sub === key
                        ? "text-white"
                        : "text-gray-700"
                    }`}
                  >
                    {label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            {getFieldError("subcategory") && (
              <Text className="text-red-500 text-sm mt-2">
                {getFieldError("subcategory")}
              </Text>
            )}
          </View>
        )}
      </View>

      {/* Priority Selection */}
      <View className="bg-white rounded-2xl shadow-sm p-5 mb-6">
        <Text className="text-lg font-semibold text-gray-900 mb-3">
          How urgent is this?
        </Text>
        <View className="space-y-3">
          {Object.entries(PRIORITY_LEVELS).map(([key, priority]) => (
            <TouchableOpacity
              key={key}
              onPress={() => handlePrioritySelect(key as any)}
              className={`p-4 rounded-xl flex-row items-center ${
                formData.priority === key ? "bg-blue-100" : "bg-gray-50"
              }`}
            >
              <Ionicons
                name={priority.icon}
                size={22}
                color={priority.color}
              />
              <View className="ml-4 flex-1">
                <Text
                  className={`text-base font-semibold ${
                    formData.priority === key
                      ? "text-blue-800"
                      : "text-gray-800"
                  }`}
                >
                  {priority.label}
                </Text>
              </View>
              {formData.priority === key && (
                <Ionicons
                  name="checkmark-circle"
                  size={22}
                  color="#3b82f6"
                />
              )}
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </ScrollView>
  );

  const renderStep2 = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      {/* Details Card */}
      <View className="bg-white rounded-2xl shadow-sm p-5 mb-6">
        {/* Title Input */}
        <View className="mb-6">
          <Text className="text-lg font-semibold text-gray-900 mb-3">
            Issue Title *
          </Text>
          <TextInput
            value={formData.title}
            onChangeText={(text) => setFormData({ ...formData, title: text })}
            placeholder="e.g., Large Pothole on Main Street"
            className={`bg-gray-50 border border-gray-200 rounded-xl p-4 text-base ${
              getFieldError("title") ? "border-red-500" : "border-gray-200"
            }`}
            maxLength={100}
          />
          <View className="flex-row justify-between items-center mt-1 px-1">
            {getFieldError("title") ? (
              <Text className="text-red-500 text-sm">
                {getFieldError("title")}
              </Text>
            ) : (
              <Text className="text-gray-500 text-sm">Min 5 characters</Text>
            )}
            <Text className="text-gray-500 text-sm">
              {formData.title.length}/100
            </Text>
          </View>
        </View>

        {/* Description Input */}
        <View>
          <Text className="text-lg font-semibold text-gray-900 mb-3">
            Detailed Description *
          </Text>
          <TextInput
            value={formData.description}
            onChangeText={(text) =>
              setFormData({ ...formData, description: text })
            }
            placeholder="Provide all relevant details about the issue..."
            multiline
            numberOfLines={6}
            textAlignVertical="top"
            className={`bg-gray-50 border border-gray-200 rounded-xl p-4 text-base ${
              getFieldError("description")
                ? "border-red-500"
                : "border-gray-200"
            }`}
            maxLength={1000}
          />
          <View className="flex-row justify-between items-center mt-1 px-1">
            {getFieldError("description") ? (
              <Text className="text-red-500 text-sm">
                {getFieldError("description")}
              </Text>
            ) : (
              <Text className="text-gray-500 text-sm">Min 10 characters</Text>
            )}
            <Text className="text-gray-500 text-sm">
              {formData.description.length}/1000
            </Text>
          </View>
        </View>
      </View>

      {/* Audio Card */}
      <View className="bg-white rounded-2xl shadow-sm p-5 mb-6">
        <Text className="text-lg font-semibold text-gray-900 mb-4">
          Add a Voice Note (Optional)
        </Text>
        {!formData.audio ? (
           <TouchableOpacity
            onPress={handleAudioPress}
            className="bg-gray-50 border border-dashed border-gray-300 rounded-xl p-6 flex-col items-center justify-center"
          >
            <Ionicons name="mic-outline" size={32} color="#6b7280" />
            <Text className="text-gray-600 font-semibold mt-2">Tap to Record</Text>
          </TouchableOpacity>
        ) : (
          <View>
            <View className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex-row items-center">
                <Ionicons name="mic" size={24} color="#2563eb" />
                <View className="flex-1 h-1 bg-blue-200 mx-4 rounded-full" />
                <Text className="text-blue-700 font-semibold">Attached</Text>
            </View>
             <View className="flex-row space-x-3 mt-3">
                <TouchableOpacity
                    onPress={handleAudioPress}
                    className="flex-1 bg-gray-100 rounded-xl py-3 items-center justify-center"
                >
                    <Text className="text-gray-800 font-semibold">Record New</Text>
                </TouchableOpacity>
                 <TouchableOpacity
                    onPress={handleDeleteAudio}
                    className="flex-1 bg-red-50 border border-red-200 rounded-xl py-3 items-center justify-center"
                >
                    <Text className="text-red-700 font-semibold">Delete</Text>
                </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    </ScrollView>
  );

  const renderStep3 = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      <View className="bg-white rounded-2xl shadow-sm p-5 mb-6">
        <Text className="text-lg font-semibold text-gray-900 mb-2">
          Add Photos *
        </Text>
        <Text className="text-gray-600 mb-4">
          A picture is worth a thousand words. Add photos to help us understand
          the issue.
        </Text>

        <DynamicImageGallery
          images={formData.images}
          onImagesChange={handleImagesChange}
          onCameraPress={handleCameraPress}
          onUploadPress={handleImagePicker}
        />

        {getFieldError("images") && (
          <Text className="text-red-500 text-sm mt-2">
            {getFieldError("images")}
          </Text>
        )}
      </View>
    </ScrollView>
  );

  const renderStep4 = () => (
    <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}>
      <View className="bg-white rounded-2xl shadow-sm p-5 mb-6 items-center">
        <View className="bg-blue-100 p-4 rounded-full mb-4">
          <Ionicons name="location-outline" size={40} color="#2563eb" />
        </View>
        <Text className="text-xl font-bold text-gray-900 mb-2 text-center">
          Confirm Issue Location
        </Text>
        <Text className="text-gray-600 text-center mb-6">
          Pinpoint the location on a map to ensure we can find it.
        </Text>

        <TouchableOpacity
          onPress={handleLocationPress}
          className="bg-blue-600 w-full rounded-xl p-4 flex-row items-center justify-center"
        >
          <Ionicons name="map-outline" size={22} color="white" />
          <Text className="text-white font-semibold ml-2 text-base">
            {formData.location ? "Update Location" : "Select on Map"}
          </Text>
        </TouchableOpacity>

        {formData.location && (
          <View className="bg-green-100 w-full rounded-xl p-3 mt-4">
            <View className="flex-row items-center mb-1">
              <Ionicons name="checkmark-circle" size={20} color="#166534" />
              <Text className="ml-2 text-green-800 font-bold">
                Location Added
              </Text>
            </View>
            <Text className="text-green-800 text-sm ml-1">
              {formData.location.address}
            </Text>
          </View>
        )}

        {getFieldError("location") && (
          <Text className="text-red-500 text-sm mt-2">
            {getFieldError("location")}
          </Text>
        )}
      </View>
    </ScrollView>
  );

  const renderStep5 = () => (
    <ScrollView className="flex-1">
      <View className="items-center justify-center py-8">
        <Ionicons name="checkmark-circle" size={80} color="#10b981" />
        <Text className="text-2xl font-bold text-gray-900 mt-4 mb-2">
          Ready to Submit
        </Text>
        <Text className="text-gray-600 text-center mb-8">
          Review your report details below and submit when ready
        </Text>

        {/* Final Review */}
        <View className="w-full bg-white rounded-lg border border-gray-200 p-4">
          <Text className="text-lg font-semibold text-gray-900 mb-4">
            Report Details
          </Text>

          <View className="space-y-3">
            <View>
              <Text className="text-sm font-medium text-gray-600">Title</Text>
              <Text className="text-base text-gray-900">
                {formData.title}
              </Text>
            </View>

            <View>
              <Text className="text-sm font-medium text-gray-600">
                Category
              </Text>
              <Text className="text-base text-gray-900">
                {
                  REPORT_CATEGORIES[
                    formData.category.main as keyof typeof REPORT_CATEGORIES
                  ]?.label
                }{" "}
                →{" "}
                {
                  REPORT_CATEGORIES[
                    formData.category.main as keyof typeof REPORT_CATEGORIES
                  ]?.subcategories[
                    formData.category
                      .sub as keyof (typeof REPORT_CATEGORIES)[keyof typeof REPORT_CATEGORIES]["subcategories"]
                  ]
                }
              </Text>
            </View>

            <View>
              <Text className="text-sm font-medium text-gray-600">
                Priority
              </Text>
              <View className="flex-row items-center">
                <Ionicons
                  name={PRIORITY_LEVELS[formData.priority].icon}
                  size={16}
                  color={PRIORITY_LEVELS[formData.priority].color}
                />
                <Text
                  className="ml-2 font-medium"
                  style={{ color: PRIORITY_LEVELS[formData.priority].color }}
                >
                  {PRIORITY_LEVELS[formData.priority].label}
                </Text>
              </View>
            </View>

            <View>
              <Text className="text-sm font-medium text-gray-600">
                Description
              </Text>
              <Text className="text-base text-gray-900">
                {formData.description}
              </Text>
            </View>

            <View>
              <Text className="text-sm font-medium text-gray-600">
                Photos
              </Text>
              <Text className="text-base text-gray-900">
                {formData.images.length} photo
                {formData.images.length !== 1 ? "s" : ""} attached
              </Text>
            </View>

            <View>
              <Text className="text-sm font-medium text-gray-600">
                Location
              </Text>
              {formData.location ? (
                <View>
                  <Text className="text-base text-gray-900">
                    {formData.location.address}
                  </Text>
                  <Text className="text-sm text-gray-500">
                    {formData.location.latitude.toFixed(6)},{" "}
                    {formData.location.longitude.toFixed(6)}
                    {formData.location.isAnonymized ? " (Anonymized)" : ""}
                  </Text>
                </View>
              ) : (
                <Text className="text-base text-gray-500">
                  No location selected
                </Text>
              )}
            </View>

            <View>
              <Text className="text-sm font-medium text-gray-600">
                Voice Note
              </Text>
              <Text className="text-base text-gray-900">
                {formData.audio ? "Voice note attached" : "No voice note"}
              </Text>
            </View>
          </View>
        </View>

        <Text className="text-sm text-gray-500 text-center mt-6">
          Ready to submit your report
        </Text>
      </View>
    </ScrollView>
  );

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      {isSubmitting && (
        <View
          style={{
            ...StyleSheet.absoluteFillObject,
            backgroundColor: "rgba(0,0,0,0.5)",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 10,
          }}
        >
          <ActivityIndicator size="large" color="#fff" />
          <Text style={{ color: "#fff", marginTop: 10 }}>
            Submitting Report...
          </Text>
        </View>
      )}
      {/* Header */}
      <View className="bg-white border-b border-gray-200 px-4 py-3">
        <View className="flex-row items-center justify-between">
          <TouchableOpacity onPress={handleBack} className="p-2">
            <Ionicons name="arrow-back" size={24} color="#374151" />
          </TouchableOpacity>
          <Text className="text-lg font-semibold text-gray-900">
            Create Report - Step {currentStep}
          </Text>
          <View className="w-10" />
        </View>
      </View>

      {/* Step Indicator */}
      <View className="bg-white px-4 py-4">{renderStepIndicator()}</View>

      {/* Content */}
      <View className="flex-1 px-4 py-4">
        {currentStep === 1 && renderStep1()}
        {currentStep === 2 && renderStep2()}
        {currentStep === 3 && renderStep3()}
        {currentStep === 4 && renderStep4()}
        {currentStep === 5 && renderStep5()}
      </View>

      {/* Navigation Buttons */}
      <View className="bg-white border-t border-gray-200 px-6 py-4">
        <View className="flex-row space-x-4">
          <TouchableOpacity
            onPress={handleBack}
            className="flex-1 bg-gray-100 rounded-xl py-4 items-center"
          >
            <Text className="text-gray-800 font-semibold text-base">
              {currentStep === 1 ? "Cancel" : "Back"}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleNext}
            className="flex-1 bg-blue-600 rounded-xl py-4 items-center"
            disabled={isSubmitting}
          >
            <Text className="text-white font-semibold text-base">
              {currentStep === totalSteps ? "Submit Report" : "Next"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Emergency Confirmation Modal */}
      {showEmergencyConfirm && (
        <View className="absolute inset-0 bg-black bg-opacity-50 items-center justify-center px-4">
          <View className="bg-white rounded-lg p-6 w-full max-w-sm">
            <View className="items-center mb-4">
              <Ionicons name="warning" size={48} color="#dc2626" />
              <Text className="text-lg font-bold text-gray-900 mt-2">
                Emergency Priority
              </Text>
            </View>
            <Text className="text-gray-600 text-center mb-6">
              Emergency reports are for immediate safety hazards that require
              urgent response. Are you sure this issue requires emergency
              attention?
            </Text>
            <View className="flex-row space-x-3">
              <TouchableOpacity
                onPress={() => setShowEmergencyConfirm(false)}
                className="flex-1 bg-gray-100 rounded-lg py-3 items-center"
              >
                <Text className="text-gray-700 font-semibold">Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={confirmEmergencyPriority}
                className="flex-1 bg-red-600 rounded-lg py-3 items-center"
              >
                <Text className="text-white font-semibold">Confirm</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}