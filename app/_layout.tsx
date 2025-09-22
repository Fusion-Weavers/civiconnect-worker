import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { View } from "react-native";
import { LoadingScreen } from "../components/LoadingScreen";
import { useAuth } from "../contexts/AuthContext";
import "../lib/firebase";
import '../lib/i18n';
import "../polyfills";
import { AppProviders } from "../providers/AppProviders";
import "./globals.css";

function RootLayoutNav() {
  const { isAuthenticated, isLoading, user } = useAuth();

  // Show loading screen while checking authentication
  if (isLoading) {
    return <LoadingScreen message="Loading..." />;
  }

  // If not authenticated, show auth stack
  if (!isAuthenticated || !user) {
    return (
      <Stack
        screenOptions={{
          headerShown: false,
          animation: "slide_from_right",
          animationDuration: 200,
        }}
      >
        <Stack.Screen
          name="index"
          options={{
            animation: "none",
          }}
        />
        <Stack.Screen
          name="(auth)/login"
          options={{
            animation: "slide_from_bottom",
            presentation: "modal",
          }}
        />
        <Stack.Screen
          name="(auth)/register"
          options={{
            animation: "slide_from_bottom",
            presentation: "modal",
          }}
        />
        <Stack.Screen
          name="(auth)/otp-verify"
          options={{
            animation: "slide_from_bottom",
            presentation: "modal",
          }}
        />
      </Stack>
    );
  }

  // Check if user has worker role
  if (user.role !== 'worker') {
    // If not a worker, show error or redirect to appropriate screen
    // For now, we'll show a simple error screen
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <StatusBar style="auto" />
        {/* TODO: Add proper error screen for non-worker users */}
      </View>
    );
  }

  // Authenticated worker - show main app
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right",
        animationDuration: 200,
      }}
    >
      <Stack.Screen
        name="(tabs)"
        options={{
          animation: "fade",
        }}
      />
      <Stack.Screen
        name="report"
        options={{
          animation: "slide_from_right",
        }}
      />
      <Stack.Screen
        name="settings"
        options={{
          animation: "slide_from_right",
        }}
      />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AppProviders>
      <StatusBar style="auto" />
      <RootLayoutNav />
    </AppProviders>
  );
}
