import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import React, { useState } from "react";
import {
  Alert,
  Dimensions,
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { APP_CONFIG } from "../constants";

interface ImageGalleryProps {
  images: string[];
  onImagesChange: (images: string[]) => void;
  onCameraPress: () => void;
  maxImages?: number;
}

const { width } = Dimensions.get("window");
const imageSize = (width - 60) / 3; // 3 images per row with padding

export const ImageGallery: React.FC<ImageGalleryProps> = ({
  images,
  onImagesChange,
  onCameraPress,
  maxImages = APP_CONFIG.MAX_IMAGES_PER_REPORT,
}) => {
  const [isReordering, setIsReordering] = useState(false);

  const requestGalleryPermission = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission Required",
        "We need access to your photo library to select images.",
        [{ text: "OK" }]
      );
      return false;
    }
    return true;
  };

  const pickFromGallery = async () => {
    const hasPermission = await requestGalleryPermission();
    if (!hasPermission) return;

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: true,
        quality: APP_CONFIG.IMAGE_QUALITY,
        exif: false, // Don't include EXIF data for privacy
        selectionLimit: maxImages - images.length,
      });

      if (!result.canceled && result.assets) {
        const newImages = result.assets.map((asset) => asset.uri);
        onImagesChange([...images, ...newImages]);
      }
    } catch (error) {
      console.error("Error picking images:", error);
      Alert.alert("Error", "Failed to select images. Please try again.");
    }
  };

  const removeImage = (index: number) => {
    Alert.alert("Remove Image", "Are you sure you want to remove this image?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: () => {
          const newImages = images.filter((_, i) => i !== index);
          onImagesChange(newImages);
        },
      },
    ]);
  };

  const moveImage = (fromIndex: number, toIndex: number) => {
    if (toIndex < 0 || toIndex >= images.length) return;

    const newImages = [...images];
    const [movedImage] = newImages.splice(fromIndex, 1);
    newImages.splice(toIndex, 0, movedImage);
    onImagesChange(newImages);
  };

  const renderImageItem = (uri: string, index: number) => (
    <View key={`${uri}-${index}`} style={{ marginBottom: 12 }}>
      <View
        style={{
          width: imageSize,
          height: imageSize,
          borderRadius: 12,
          overflow: "hidden",
          backgroundColor: "#f3f4f6",
        }}
      >
        <Image
          source={{ uri }}
          style={{ width: "100%", height: "100%" }}
          resizeMode="cover"
        />

        {/* Image overlay controls */}
        <View
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0, 0, 0, 0.3)",
            opacity: isReordering ? 1 : 0,
          }}
        />

        {/* Remove button */}
        <TouchableOpacity
          onPress={() => removeImage(index)}
          style={{
            position: "absolute",
            top: 8,
            right: 8,
            backgroundColor: "rgba(239, 68, 68, 0.9)",
            borderRadius: 12,
            width: 24,
            height: 24,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Ionicons name="close" size={16} color="white" />
        </TouchableOpacity>

        {/* Reorder controls */}
        {isReordering && (
          <View
            style={{
              position: "absolute",
              bottom: 8,
              left: 8,
              right: 8,
              flexDirection: "row",
              justifyContent: "space-between",
            }}
          >
            <TouchableOpacity
              onPress={() => moveImage(index, index - 1)}
              disabled={index === 0}
              style={{
                backgroundColor:
                  index === 0
                    ? "rgba(107, 114, 128, 0.5)"
                    : "rgba(59, 130, 246, 0.9)",
                borderRadius: 12,
                width: 24,
                height: 24,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Ionicons name="chevron-back" size={16} color="white" />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => moveImage(index, index + 1)}
              disabled={index === images.length - 1}
              style={{
                backgroundColor:
                  index === images.length - 1
                    ? "rgba(107, 114, 128, 0.5)"
                    : "rgba(59, 130, 246, 0.9)",
                borderRadius: 12,
                width: 24,
                height: 24,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Ionicons name="chevron-forward" size={16} color="white" />
            </TouchableOpacity>
          </View>
        )}

        {/* Image number indicator */}
        <View
          style={{
            position: "absolute",
            bottom: 8,
            left: 8,
            backgroundColor: "rgba(0, 0, 0, 0.7)",
            borderRadius: 10,
            paddingHorizontal: 6,
            paddingVertical: 2,
          }}
        >
          <Text style={{ color: "white", fontSize: 12, fontWeight: "600" }}>
            {index + 1}
          </Text>
        </View>
      </View>
    </View>
  );

  const renderAddButton = () => (
    <View style={{ marginBottom: 12 }}>
      <View
        style={{
          width: imageSize,
          height: imageSize,
          borderRadius: 12,
          borderWidth: 2,
          borderColor: "#d1d5db",
          borderStyle: "dashed",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#f9fafb",
        }}
      >
        <View style={{ alignItems: "center" }}>
          <Ionicons name="add" size={32} color="#6b7280" />
          <Text style={{ color: "#6b7280", fontSize: 12, marginTop: 4 }}>
            Add Photo
          </Text>
        </View>
      </View>
    </View>
  );

  return (
    <View>
      {/* Header */}
      <View className="flex-row items-center justify-between mb-4">
        <View>
          <Text className="text-lg font-semibold text-gray-900">
            Photos ({images.length}/{maxImages})
          </Text>
          <Text className="text-sm text-gray-600">
            Add photos to help identify the issue
          </Text>
        </View>

        {images.length > 1 && (
          <TouchableOpacity
            onPress={() => setIsReordering(!isReordering)}
            className={`px-3 py-1 rounded-lg ${
              isReordering ? "bg-blue-600" : "bg-gray-100"
            }`}
          >
            <Text
              className={`text-sm font-medium ${
                isReordering ? "text-white" : "text-gray-700"
              }`}
            >
              {isReordering ? "Done" : "Reorder"}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Image grid */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 4 }}
      >
        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            width:
              Math.ceil(
                (images.length + (images.length < maxImages ? 1 : 0)) / 3
              ) *
              (imageSize + 12),
          }}
        >
          {images.map((uri, index) => renderImageItem(uri, index))}

          {images.length < maxImages && (
            <TouchableOpacity onPress={onCameraPress}>
              {renderAddButton()}
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>

      {/* Action buttons */}
      {images.length < maxImages && (
        <View className="flex-row mt-4 space-x-3">
          <TouchableOpacity
            onPress={onCameraPress}
            className="flex-1 bg-blue-600 rounded-lg py-3 flex-row items-center justify-center"
          >
            <Ionicons name="camera" size={20} color="white" />
            <Text className="text-white font-semibold ml-2">Take Photo</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={pickFromGallery}
            className="flex-1 bg-gray-100 rounded-lg py-3 flex-row items-center justify-center"
          >
            <Ionicons name="images" size={20} color="#374151" />
            <Text className="text-gray-700 font-semibold ml-2">Gallery</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Instructions */}
      {images.length === 0 && (
        <View className="bg-blue-50 rounded-lg p-4 mt-4">
          <View className="flex-row items-start">
            <Ionicons name="information-circle" size={20} color="#3b82f6" />
            <View className="ml-3 flex-1">
              <Text className="text-blue-900 font-medium mb-1">Photo Tips</Text>
              <Text className="text-blue-800 text-sm">
                • Take clear, well-lit photos{"\n"}• Show the issue from
                multiple angles{"\n"}• Include surrounding context{"\n"}• Avoid
                including people's faces
              </Text>
            </View>
          </View>
        </View>
      )}

      {/* Reordering instructions */}
      {isReordering && (
        <View className="bg-yellow-50 rounded-lg p-4 mt-4">
          <View className="flex-row items-start">
            <Ionicons name="swap-horizontal" size={20} color="#f59e0b" />
            <View className="ml-3 flex-1">
              <Text className="text-yellow-900 font-medium mb-1">
                Reordering Mode
              </Text>
              <Text className="text-yellow-800 text-sm">
                Use the arrow buttons to change the order of your photos. The
                first photo will be the main image for your report.
              </Text>
            </View>
          </View>
        </View>
      )}
    </View>
  );
};
