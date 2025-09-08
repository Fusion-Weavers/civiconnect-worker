import { useEffect, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import MapView, { Marker, PROVIDER_GOOGLE } from "react-native-maps";
import { reportDB } from "../../lib/database";
import { IssueReport } from "../../types";

const getMarkerColor = (priority: IssueReport["priority"]) => {
  switch (priority) {
    case "High":
    case "Critical":
      return "#EF4444"; // danger
    case "Medium":
      return "#D97706"; // warning
    case "Low":
      return "#059669"; // success
    default:
      return "#2F58D2"; // accent
  }
};

export default function MapScreen() {
  const [reports, setReports] = useState<IssueReport[]>([]);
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
      <View className="flex-1 justify-center items-center bg-secondary">
        <ActivityIndicator size="large" />
        <Text className="text-neutral">Loading map...</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-secondary">
      <View className="bg-white border-b border-neutral px-6 py-4 pt-12">
        <Text className="text-xl font-bold text-neutral">Issue Map</Text>
        <Text className="text-neutral text-sm">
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
        {reports.map((report, index) => (
          <Marker
            key={report.id || `report-${index}`} // Ensure unique key; fallback to index if id is missing
            coordinate={{
              latitude: report.location.lat,
              longitude: report.location.lng,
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