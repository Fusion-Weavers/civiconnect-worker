import { router } from "expo-router";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { Alert, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CameraView } from "../../components/CameraView";
import { useCameraStore } from "../../stores/cameraStore";
import { processImage } from "../../utils/imageUtils";

export default function CameraScreen() {
  const { t } = useTranslation();
  const [isProcessing, setIsProcessing] = useState(false);
  const setCapturedImage = useCameraStore((state) => state.setCapturedImage);

  const handlePhotoTaken = async (uri: string) => {
    try {
      console.log("Photo taken with uri:", uri);
      setIsProcessing(true);

      const processedUri = await processImage(uri, {
        maxWidth: 1920,
        maxHeight: 1920,
        quality: 0.8,
      });

      console.log("Setting captured image:", processedUri);
      setCapturedImage(processedUri);
      router.back();
    } catch (error) {
      console.error("Error processing photo:", error);
      Alert.alert(
        t("cameraProcessingErrorTitle"),
        t("cameraProcessingErrorMessage"),
        [{ text: t("alertOK") }]
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleClose = () => {
    router.back();
  };

  if (isProcessing) {
    return (
      <SafeAreaView className="flex-1 bg-black">
        <View className="flex-1 items-center justify-center">
          <View className="bg-white rounded-lg p-6 items-center">
            <View className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mb-4" />
            <Text className="text-gray-900 font-medium">
              {t("cameraProcessing")}
            </Text>
            <Text className="text-gray-600 text-sm mt-1">
              {t("cameraProcessingSubtext")}
            </Text>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-black">
      <CameraView onPhotoTaken={handlePhotoTaken} onClose={handleClose} />
    </SafeAreaView>
  );
}
