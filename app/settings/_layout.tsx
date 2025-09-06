import { Stack } from "expo-router";

export default function SettingsLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: "#f8fafc" },
        headerTitleStyle: { fontWeight: "bold", color: "#1e293b" },
        headerShadowVisible: false,
      }}
    />
  );
}
