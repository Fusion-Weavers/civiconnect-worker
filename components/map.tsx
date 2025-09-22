import { useEffect, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import MapView, { Marker, PROVIDER_GOOGLE } from "react-native-maps";
import { useAuth } from "../contexts/AuthContext";
import { taskDB } from "../lib/database";
import { IssueReport } from "../types";

const getMarkerColor = (priority: "Low" | "Medium" | "High" | "Critical") => {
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
  const { user } = useAuth();
  const [tasks, setTasks] = useState<IssueReport[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTasks = async () => {
      if (!user?.id) return;

      try {
        const assignedTasks = await taskDB.getAssignedTasks(user.id);
        setTasks(assignedTasks);
      } catch (error) {
        console.error("Error fetching tasks:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, [user?.id]);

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
        <Text className="text-xl font-bold text-neutral">Task Map</Text>
        <Text className="text-neutral text-sm">
          View assigned tasks in your area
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
        {tasks.map((task, index) => (
          <Marker
            key={task.id || `task-${index}`} // Ensure unique key; fallback to index if id is missing
            coordinate={{
              latitude: task.location.lat,
              longitude: task.location.lng,
            }}
            pinColor={getMarkerColor(task.assignedTo?.priority || "Low")}
            title={task.title}
            description={task.description}
          />
        ))}
      </MapView>
    </View>
  );
}