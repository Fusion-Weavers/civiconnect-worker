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
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ImageGallery } from "../../components/ImageGallery";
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
  id: string; // Added for offline queue management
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

export default function CreateReportScreen() {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<Omit<ReportFormData, 'id'>>({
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

  // Handle captured image from camera
  useEffect(() => {
    if (capturedImage) {
      setFormData((prev) => ({
        ...prev,
        images: [...prev.images, capturedImage],
      }));
      setCapturedImage(null); // Clear the captured image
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

  // Handle recorded audio from audio store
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
      case 1: // Category and Priority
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
      case 2: // Title, Description, Audio
        const titleError = reportCreationRules.title(formData.title);
        if (titleError) {
          stepErrors.push({ field: "title", message: titleError });
        }
        const descError = reportCreationRules.description(formData.description);
        if (descError) {
          stepErrors.push({ field: "description", message: descError });
        }
        break;
      case 3: // Images
        if (formData.images.length === 0) {
          stepErrors.push({
            field: "images",
            message: "Please add at least one photo",
          });
        }
        break;
      case 4: // Location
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
      setErrors([]); // Clear errors when going back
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
          Alert.alert("Submission Failed", "Could not submit the report. Please try again.");
        }
      } catch (error) {
        console.error("Error submitting report:", error);
        Alert.alert("An Error Occurred", "An unexpected error occurred. Please try again later.");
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

  const handleLocationPress = () => {
    router.push("/report/location");
  };

  const handleAudioPress = () => {
    router.push("/report/audio");
  };

  const renderStepIndicator = () => (
    <View className="flex-row justify-center items-center mb-6">
      {Array.from({ length: totalSteps }, (_, index) => (
        <View key={index} className="flex-row items-center">
          <View
            className={`w-8 h-8 rounded-full items-center justify-center ${
              index + 1 <= currentStep ? "bg-blue-600" : "bg-gray-300"
            }`}
          >
            <Text
              className={`text-sm font-semibold ${
                index + 1 <= currentStep ? "text-white" : "text-gray-600"
              }`}
            >
              {index + 1}
            </Text>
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
    <ScrollView className="flex-1">
      {/* Quick Templates */}
      <View className="mb-6">
        <Text className="text-lg font-semibold text-gray-900 mb-3">
          Quick Templates
        </Text>
        <Text className="text-sm text-gray-600 mb-4">
          Select a template to quickly fill out common issues
        </Text>
        <View className="flex-row flex-wrap gap-2">
          {Object.entries(QUICK_TEMPLATES).map(([key, template]) => (
            <TouchableOpacity
              key={key}
              onPress={() => handleTemplateSelect(key)}
              className="bg-blue-50 border border-blue-200 rounded-lg px-3 py-2"
            >
              <Text className="text-blue-700 text-sm font-medium">
                {template.title}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Category Selection */}
      <View className="mb-6">
        <Text className="text-lg font-semibold text-gray-900 mb-3">
          Issue Category *
        </Text>
        <View className="space-y-2">
          {Object.entries(REPORT_CATEGORIES).map(([key, category]) => (
            <TouchableOpacity
              key={key}
              onPress={() =>
                setFormData({
                  ...formData,
                  category: { main: key, sub: "" },
                })
              }
              className={`flex-row items-center p-4 rounded-lg border ${
                formData.category.main === key
                  ? "border-blue-500 bg-blue-50"
                  : "border-gray-200 bg-white"
              }`}
            >
              <Ionicons
                name={category.icon}
                size={24}
                color={formData.category.main === key ? "#3b82f6" : "#6b7280"}
              />
              <Text
                className={`ml-3 text-base font-medium ${
                  formData.category.main === key
                    ? "text-blue-700"
                    : "text-gray-900"
                }`}
              >
                {category.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        {getFieldError("category") && (
          <Text className="text-red-500 text-sm mt-1">
            {getFieldError("category")}
          </Text>
        )}
      </View>

      {/* Subcategory Selection */}
      {formData.category.main && (
        <View className="mb-6">
          <Text className="text-lg font-semibold text-gray-900 mb-3">
            Specific Issue *
          </Text>
          <View className="space-y-2">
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
                className={`p-3 rounded-lg border ${
                  formData.category.sub === key
                    ? "border-blue-500 bg-blue-50"
                    : "border-gray-200 bg-white"
                }`}
              >
                <Text
                  className={`text-base ${
                    formData.category.sub === key
                      ? "text-blue-700 font-medium"
                      : "text-gray-900"
                  }`}
                >
                  {label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          {getFieldError("subcategory") && (
            <Text className="text-red-500 text-sm mt-1">
              {getFieldError("subcategory")}
            </Text>
          )}
        </View>
      )}

      {/* Priority Selection */}
      <View className="mb-6">
        <Text className="text-lg font-semibold text-gray-900 mb-3">
          Priority Level
        </Text>
        <View className="space-y-3">
          {Object.entries(PRIORITY_LEVELS).map(([key, priority]) => (
            <TouchableOpacity
              key={key}
              onPress={() => handlePrioritySelect(key as any)}
              className={`p-4 rounded-lg border ${
                formData.priority === key
                  ? "border-blue-500 bg-blue-50"
                  : "border-gray-200 bg-white"
              }`}
            >
              <View className="flex-row items-center">
                <Ionicons
                  name={priority.icon}
                  size={20}
                  color={priority.color}
                />
                <View className="ml-3 flex-1">
                  <Text
                    className={`text-base font-medium ${
                      formData.priority === key
                        ? "text-blue-700"
                        : "text-gray-900"
                    }`}
                  >
                    {priority.label}
                  </Text>
                  <Text className="text-sm text-gray-600 mt-1">
                    {priority.description}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </ScrollView>
  );

  const renderStep2 = () => (
    <ScrollView className="flex-1">
      {/* Title Input */}
      <View className="mb-6">
        <Text className="text-lg font-semibold text-gray-900 mb-3">
          Issue Title *
        </Text>
        <TextInput
          value={formData.title}
          onChangeText={(text) => setFormData({ ...formData, title: text })}
          placeholder="Brief title describing the issue"
          className={`border rounded-lg p-4 text-base ${
            getFieldError("title") ? "border-red-500" : "border-gray-300"
          }`}
          maxLength={100}
        />
        <View className="flex-row justify-between items-center mt-1">
          {getFieldError("title") ? (
            <Text className="text-red-500 text-sm">
              {getFieldError("title")}
            </Text>
          ) : (
            <Text className="text-gray-500 text-sm">
              Minimum 5 characters required
            </Text>
          )}
          <Text className="text-gray-500 text-sm">
            {formData.title.length}/100
          </Text>
        </View>
      </View>

      {/* Description Input */}
      <View className="mb-6">
        <Text className="text-lg font-semibold text-gray-900 mb-3">
          Detailed Description *
        </Text>
        <TextInput
          value={formData.description}
          onChangeText={(text) =>
            setFormData({ ...formData, description: text })
          }
          placeholder="Provide detailed information about the issue, including when you noticed it and any relevant details..."
          multiline
          numberOfLines={6}
          textAlignVertical="top"
          className={`border rounded-lg p-4 text-base ${
            getFieldError("description") ? "border-red-500" : "border-gray-300"
          }`}
          maxLength={1000}
        />
        <View className="flex-row justify-between items-center mt-1">
          {getFieldError("description") ? (
            <Text className="text-red-500 text-sm">
              {getFieldError("description")}
            </Text>
          ) : (
            <Text className="text-gray-500 text-sm">
              Minimum 10 characters required
            </Text>
          )}
          <Text className="text-gray-500 text-sm">
            {formData.description.length}/1000
          </Text>
        </View>
      </View>

      {/* Audio Button */}
      <View className="w-full space-y-4 mt-8">
          <TouchableOpacity
            onPress={handleAudioPress}
            className="bg-purple-600 rounded-lg p-4 flex-row items-center justify-center"
          >
            <Ionicons name="mic" size={24} color="white" />
            <Text className="text-white font-semibold ml-2 text-lg">
              {formData.audio ? "Update Voice Note" : "Add Voice Note"}
            </Text>
          </TouchableOpacity>
        </View>

        {formData.audio && (
            <View className="bg-green-50 border border-green-200 rounded-lg p-4 mt-4">
              <View className="flex-row items-center mb-2">
                <Ionicons name="checkmark-circle" size={20} color="#10b981" />
                <Text className="ml-2 text-green-800 font-medium">
                  Voice Note Added
                </Text>
              </View>
            </View>
          )}
    </ScrollView>
  );

  const renderStep3 = () => (
    <ScrollView className="flex-1">
      <ImageGallery
        images={formData.images}
        onImagesChange={handleImagesChange}
        onCameraPress={handleCameraPress}
      />
      {getFieldError("images") && (
        <Text className="text-red-500 text-sm mt-2">
          {getFieldError("images")}
        </Text>
      )}
    </ScrollView>
  );

  const renderStep4 = () => (
    <ScrollView className="flex-1">
      <View className="flex-1 justify-center items-center px-4">
        <Ionicons name="location" size={80} color="#3b82f6" />
        <Text className="text-2xl font-bold text-gray-900 mt-4 mb-2 text-center">
          Add Location
        </Text>
        <Text className="text-gray-600 text-center mb-8">
          Help us locate the issue by adding location information
        </Text>

        {/* Location Options */}
        <View className="w-full space-y-4">
          <TouchableOpacity
            onPress={handleLocationPress}
            className="bg-blue-600 rounded-lg p-4 flex-row items-center justify-center"
          >
            <Ionicons name="map" size={24} color="white" />
            <Text className="text-white font-semibold ml-2 text-lg">
              {formData.location ? "Update Location" : "Select Location on Map"}
            </Text>
          </TouchableOpacity>

          {formData.location && (
            <View className="bg-green-50 border border-green-200 rounded-lg p-4 mt-4">
              <View className="flex-row items-center mb-2">
                <Ionicons name="checkmark-circle" size={20} color="#10b981" />
                <Text className="ml-2 text-green-800 font-medium">
                  Location Selected
                </Text>
              </View>
              <Text className="text-green-700 text-sm">
                {formData.location.address}
              </Text>
            </View>
          )}

          {getFieldError("location") && (
            <View className="bg-red-50 border border-red-200 rounded-lg p-3 mt-4">
              <Text className="text-red-700 text-sm">
                {getFieldError("location")}
              </Text>
            </View>
          )}
        </View>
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
              <Text className="text-base text-gray-900">{formData.title}</Text>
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
              <Text className="text-sm font-medium text-gray-600">Photos</Text>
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
              <Text className="text-sm font-medium text-gray-600">Voice Note</Text>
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
        <View style={{...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', zIndex: 10}}>
          <ActivityIndicator size="large" color="#fff" />
          <Text style={{color: '#fff', marginTop: 10}}>Submitting Report...</Text>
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
      <View className="bg-white border-t border-gray-200 px-4 py-4">
        <View className="flex-row space-x-3">
          <TouchableOpacity
            onPress={handleBack}
            className="flex-1 bg-gray-100 rounded-lg py-3 items-center"
          >
            <Text className="text-gray-700 font-semibold">
              {currentStep === 1 ? "Cancel" : "Back"}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleNext}
            className="flex-1 bg-blue-600 rounded-lg py-3 items-center"
            disabled={isSubmitting}
          >
            <Text className="text-white font-semibold">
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