import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { View } from "react-native";
import { ErrorBoundary } from "../components/ErrorBoundary";
import { LoadingScreen } from "../components/LoadingScreen";
import { useAuth } from "../contexts/AuthContext";
import "../lib/firebase";
import '../lib/i18n';
import "../polyfills";
import { AppProviders } from "../providers/AppProviders";
import "./globals.css";

function RootLayoutNav() {
  const { isAuthenticated, isLoading, user } = useAuth();

  console.log('RootLayoutNav render:', { isAuthenticated, isLoading, user: user ? 'user exists' : 'no user' });

  // Show loading screen while checking authentication
  if (isLoading) {
    console.log('Showing loading screen');
    return <LoadingScreen message="Loading..." />;
  }

  // If not authenticated, show auth stack
  if (!isAuthenticated || !user) {
    console.log('Showing auth stack - not authenticated or no user');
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
          name="(auth)/otp-verify"
          options={{
            animation: "slide_from_bottom",
            presentation: "modal",
          }}
        />
      </Stack>
    );
  }

  // Check if user is verified worker
  if (!user.isVerified) {
    console.log('User not verified, showing error screen');
    // If not verified, show error screen
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <StatusBar style="auto" />
        {/* TODO: Add proper error screen for unverified users */}
      </View>
    );
  }

  // Authenticated worker - show main app
  console.log('Showing main app for verified user');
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
    <ErrorBoundary>
      <AppProviders>
        <StatusBar style="auto" />
        <RootLayoutNav />
      </AppProviders>
    </ErrorBoundary>
  );
}
