import React from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import "../polyfills";
import { AppProviders } from "../providers/AppProviders";
import "./globals.css";
import "../firebase";

export default function RootLayout() {
  return (
    <AppProviders>
      <StatusBar style="auto" />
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
          name="(auth)"
          options={{
            animation: "slide_from_bottom",
            presentation: "modal",
          }}
        />
        <Stack.Screen
          name="(tabs)"
          options={{
            animation: "fade",
          }}
        />
      </Stack>
    </AppProviders>
  );
}
