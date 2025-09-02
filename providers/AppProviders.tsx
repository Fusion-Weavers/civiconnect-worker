import { QueryClientProvider } from "@tanstack/react-query";
import React, { ReactNode, useEffect } from "react";
import { AppProvider } from "../contexts/AppContext";
import { AuthProvider } from "../contexts/AuthContext";
import { queryClient, restoreQueryClient } from "../lib/queryClient";

interface AppProvidersProps {
  children: ReactNode;
}

export const AppProviders: React.FC<AppProvidersProps> = ({ children }) => {
  useEffect(() => {
    // Initialize app infrastructure
    const initializeApp = async () => {
      try {
        // Restore query client cache
        await restoreQueryClient();

        console.log("App infrastructure initialized successfully");
      } catch (error) {
        console.error("Failed to initialize app infrastructure:", error);
      }
    };

    initializeApp();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <AppProvider>
        <AuthProvider>{children}</AuthProvider>
      </AppProvider>
    </QueryClientProvider>
  );
};
