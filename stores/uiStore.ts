import { create } from "zustand";

interface UIState {
  // Loading states
  isLoading: boolean;
  loadingMessage?: string;

  // Modal states
  activeModal: string | null;
  modalData: any;

  // Toast/notification states
  toast: {
    visible: boolean;
    message: string;
    type: "success" | "error" | "warning" | "info";
  } | null;

  // Map state
  mapRegion: {
    latitude: number;
    longitude: number;
    latitudeDelta: number;
    longitudeDelta: number;
  } | null;

  // Filter states
  reportFilters: {
    category?: string;
    status?: string;
    priority?: string;
    dateRange?: {
      start: Date;
      end: Date;
    };
  };

  // Actions
  setLoading: (isLoading: boolean, message?: string) => void;
  showModal: (modalId: string, data?: any) => void;
  hideModal: () => void;
  showToast: (
    message: string,
    type?: "success" | "error" | "warning" | "info"
  ) => void;
  hideToast: () => void;
  setMapRegion: (region: any) => void;
  setReportFilters: (filters: any) => void;
  clearReportFilters: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  // Initial state
  isLoading: false,
  loadingMessage: undefined,
  activeModal: null,
  modalData: null,
  toast: null,
  mapRegion: null,
  reportFilters: {},

  // Actions
  setLoading: (isLoading, message) =>
    set({
      isLoading,
      loadingMessage: message,
    }),

  showModal: (modalId, data) =>
    set({
      activeModal: modalId,
      modalData: data,
    }),

  hideModal: () =>
    set({
      activeModal: null,
      modalData: null,
    }),

  showToast: (message, type = "info") =>
    set({
      toast: { visible: true, message, type },
    }),

  hideToast: () => set({ toast: null }),

  setMapRegion: (region) => set({ mapRegion: region }),

  setReportFilters: (filters) =>
    set((state) => ({
      reportFilters: { ...state.reportFilters, ...filters },
    })),

  clearReportFilters: () => set({ reportFilters: {} }),
}));
