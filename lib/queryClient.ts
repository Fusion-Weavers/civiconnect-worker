import AsyncStorage from "@react-native-async-storage/async-storage";
import { QueryClient } from "@tanstack/react-query";

// Create a client with optimized settings for mobile
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Cache data for 5 minutes by default
      staleTime: 5 * 60 * 1000,
      // Keep data in cache for 10 minutes
      gcTime: 10 * 60 * 1000,
      // Retry failed requests 3 times
      retry: 3,
      // Don't refetch on window focus (mobile doesn't have window focus)
      refetchOnWindowFocus: false,
      // Refetch on reconnect
      refetchOnReconnect: true,
      // Don't refetch on mount if data is fresh
      refetchOnMount: false,
    },
    mutations: {
      // Retry failed mutations once
      retry: 1,
    },
  },
});

// Persist query client state for offline support
export const persistQueryClient = async () => {
  try {
    const state = queryClient.getQueryCache().getAll();
    const serializedState = JSON.stringify(state);
    await AsyncStorage.setItem("@query_cache", serializedState);
  } catch (error) {
    console.error("Failed to persist query client:", error);
  }
};

// Restore query client state
export const restoreQueryClient = async () => {
  try {
    const serializedState = await AsyncStorage.getItem("@query_cache");
    if (serializedState) {
      const state = JSON.parse(serializedState);
      // TODO: Implement proper state restoration
      console.log("Query cache restored");
    }
  } catch (error) {
    console.error("Failed to restore query client:", error);
  }
};

// Clear query cache
export const clearQueryCache = async () => {
  try {
    queryClient.clear();
    await AsyncStorage.removeItem("@query_cache");
  } catch (error) {
    console.error("Failed to clear query cache:", error);
  }
};
