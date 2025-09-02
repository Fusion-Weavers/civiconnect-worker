import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import { Text, View, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import MapView, { Callout, Marker, PROVIDER_GOOGLE } from "react-native-maps";
import { reportDB } from "../../lib/database";
import { Report } from "../../types";

const getMarkerColor = (priority: Report["priority"]) => {
  switch (priority) {
    case "high":
      return "red";
    case "emergency":
      return "red";
    case "medium":
      return "orange";
    case "low":
      return "green";
    default:
      return "blue";
  }
};

export default function MapScreen() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const allReports = await reportDB.getAll();
        setReports(allReports);
      } catch (error) {
        console.error("Error fetching reports:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, []);

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" />
        <Text>Loading map...</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-50">
      <View className="bg-white border-b border-gray-200 px-6 py-4 pt-12">
        <Text className="text-xl font-bold text-gray-900">Issue Map</Text>
        <Text className="text-gray-600 text-sm">
          View reported issues in your area
        </Text>
      </View>
      <MapView
        provider={PROVIDER_GOOGLE}
        style={{ flex: 1 }}
        initialRegion={{
          latitude: 37.78825,
          longitude: -122.4324,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        }}
        showsUserLocation
        showsMyLocationButton
      >
        {reports.map((report) => (
          <Marker
            key={report.id}
            coordinate={{
              latitude: report.location.latitude,
              longitude: report.location.longitude,
            }}
            pinColor={getMarkerColor(report.priority)}
            title={report.title}
            description={report.description}
          />
        ))}
      </MapView>
    </View>
  );
}