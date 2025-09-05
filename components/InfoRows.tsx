import React, { FC } from "react";
import { View, Text, Switch, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";

// Type Definitions
type RowProps = {
  icon: React.ComponentProps<typeof Ionicons>["name"];
  label: string;
  // 'isLast' prop is no longer needed
};

type SettingRowProps = RowProps & {
  value: boolean;
  onValueChange: (value: boolean) => void;
};

type ActionRowProps = RowProps & {
  onPress: () => void;
};

/**
 * A reusable row component for toggleable settings.
 */
export const SettingRow: FC<SettingRowProps> = ({ icon, label, value, onValueChange }) => (
  // I've removed the conditional border class from here
  <View className="flex-row items-center py-3 px-4">
    <Ionicons name={icon} size={22} color="#D2812F" />
    <Text className="text-slate-700 ml-4 text-base flex-1">{label}</Text>
    <Switch
      trackColor={{ false: "#e2e8f0", true: "#D2812F" }}
      thumbColor={"#ffffff"}
      ios_backgroundColor="#e2e8f0"
      onValueChange={onValueChange}
      value={value}
    />
  </View>
);

/**
 * A reusable row component for navigation actions.
 */
export const ActionRow: FC<ActionRowProps> = ({ icon, label, onPress }) => (
  // I've also removed the conditional border class from here
  <TouchableOpacity onPress={onPress} className="flex-row items-center py-3 px-4">
    <Ionicons name={icon} size={22} color="#D2812F" />
    <Text className="text-slate-700 ml-4 text-base flex-1">{label}</Text>
    <Ionicons name="chevron-forward-outline" size={20} color="#94a3b8" />
  </TouchableOpacity>
);