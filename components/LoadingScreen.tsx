import React from "react";
import { ActivityIndicator, Text, View } from "react-native";

interface LoadingScreenProps {
  message?: string;
  size?: "small" | "large";
  color?: string;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({
  message = "Loading...",
  size = "large",
  color = "#2563eb",
}) => {
  return (
    <View className="flex-1 justify-center items-center bg-gray-50">
      <ActivityIndicator size={size} color={color} />
      {message && (
        <Text className="text-gray-600 mt-4 text-center">{message}</Text>
      )}
    </View>
  );
};

// Inline loading component for smaller areas
export const InlineLoading: React.FC<LoadingScreenProps> = ({
  message,
  size = "small",
  color = "#2563eb",
}) => {
  return (
    <View className="flex-row items-center justify-center p-4">
      <ActivityIndicator size={size} color={color} />
      {message && <Text className="text-gray-600 ml-2">{message}</Text>}
    </View>
  );
};
