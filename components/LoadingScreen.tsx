import React from "react";
import { ActivityIndicator, Text, View } from "react-native";

interface LoadingScreenProps {
  message: string;
}

interface InlineLoadingProps {
  message?: string;
  size?: "small" | "large";
  color?: string;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ message }) => (
  <View className="flex-1 justify-center items-center bg-slate-100">
    <ActivityIndicator size="large" color="#0D9488" />
        {/* <Text className="text-lg text-slate-700 mt-4">{message}</Text> */}
  </View>
);

// Inline loading component for smaller areas
export const InlineLoading: React.FC<InlineLoadingProps> = ({
  message,
  size = "small",
  color = "#2563eb",
}) => {
  return (
    <View className="flex-row items-center justify-center p-4">
      <ActivityIndicator size={size} color={color} />
      {message ? <Text className="text-gray-600 ml-2">{message}</Text> : null}
    </View>
  );
};
