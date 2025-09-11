import { Ionicons } from "@expo/vector-icons";
import React, { FC } from "react";
import { Switch, Text, TouchableOpacity, View } from "react-native";

// Type Definitions
type RowProps = {
  icon: React.ComponentProps<typeof Ionicons>["name"];
  label: string;
  isLast?: boolean; // Prop to identify the last item in a list
};

type SettingRowProps = RowProps & {
  value: boolean;
  onValueChange: (value: boolean) => void;
};

type ActionRowProps = RowProps & {
  onPress: () => void;
  value?: string | number;
};

/**
 * A reusable row component for toggleable settings.
 */
export const SettingRow: FC<SettingRowProps> = ({ icon, label, value, onValueChange, isLast }) => {
  return (
    <View className={`flex-row items-center justify-between p-3 h-16 ${!isLast ? 'border-b border-slate-200' : ''}`}>
      <View className="flex-row items-center">
        <Ionicons name={icon} size={24} color="#0D9488" />
        <Text className="text-slate-800 font-medium ml-3">{label}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: "#767577", true: "#2DD4BF" }}
        thumbColor={value ? "#FFFFFF" : "#F4F3F4"}
      />
    </View>
  );
};

/**
 * A reusable row component for navigation actions.
 */
export const ActionRow: FC<ActionRowProps> = ({ icon, label, onPress, value, isLast }) => {
  return (
    <TouchableOpacity className={`flex-row items-center justify-between p-3 h-16 ${!isLast ? 'border-b border-slate-200' : ''}`} onPress={onPress}>
      <View className="flex-row items-center">
        <Ionicons name={icon} size={24} color="#0D9488" />
        <Text className="text-slate-800 font-medium ml-3">{label}</Text>
      </View>
      <View className="flex-row items-center">
        {value !== undefined && (
          <Text className="text-slate-600 mr-2">{value}</Text>
        )}
        <Ionicons name="chevron-forward" size={20} color="#64748B" />
      </View>
    </TouchableOpacity>
  );
};