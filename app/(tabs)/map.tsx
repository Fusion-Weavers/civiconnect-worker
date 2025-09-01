import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

export default function MapScreen() {
  return (
    <View className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-white border-b border-gray-200 px-6 py-4 pt-12">
        <Text className="text-xl font-bold text-gray-900">Issue Map</Text>
        <Text className="text-gray-600 text-sm">
          View reported issues in your area
        </Text>
      </View>

      {/* Map Placeholder */}
      <View className="flex-1 justify-center items-center p-6">
        <View className="bg-white p-8 rounded-lg border border-gray-200 items-center">
          <Ionicons name="map-outline" size={64} color="#9ca3af" />
          <Text className="text-xl font-semibold text-gray-900 mt-4 mb-2">
            Interactive Map
          </Text>
          <Text className="text-gray-600 text-center mb-6">
            The interactive map with issue markers will be implemented in a
            future task
          </Text>

          {/* Future Features Preview */}
          <View className="w-full space-y-2">
            <View className="flex-row items-center">
              <Ionicons name="location" size={16} color="#ef4444" />
              <Text className="text-gray-600 ml-2 text-sm">
                Red markers: High priority issues
              </Text>
            </View>
            <View className="flex-row items-center">
              <Ionicons name="location" size={16} color="#f59e0b" />
              <Text className="text-gray-600 ml-2 text-sm">
                Orange markers: Medium priority
              </Text>
            </View>
            <View className="flex-row items-center">
              <Ionicons name="location" size={16} color="#10b981" />
              <Text className="text-gray-600 ml-2 text-sm">
                Green markers: Low priority
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Filter Controls Placeholder */}
      <View className="bg-white border-t border-gray-200 p-4">
        <View className="flex-row justify-between items-center">
          <TouchableOpacity className="flex-row items-center bg-gray-100 px-3 py-2 rounded-lg">
            <Ionicons name="filter" size={16} color="#374151" />
            <Text className="text-gray-700 ml-1 text-sm">Filters</Text>
          </TouchableOpacity>

          <TouchableOpacity className="flex-row items-center bg-gray-100 px-3 py-2 rounded-lg">
            <Ionicons name="layers" size={16} color="#374151" />
            <Text className="text-gray-700 ml-1 text-sm">Layers</Text>
          </TouchableOpacity>

          <TouchableOpacity className="flex-row items-center bg-blue-600 px-3 py-2 rounded-lg">
            <Ionicons name="locate" size={16} color="white" />
            <Text className="text-white ml-1 text-sm">My Location</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}
