import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { Report } from "../types";

interface ReportState {
  // Draft report for creation wizard
  draftReport: Partial<Report> | null;

  // UI state
  isCreatingReport: boolean;
  currentStep: number;

  // Offline reports queue
  offlineReports: Report[];

  // Actions
  setDraftReport: (report: Partial<Report> | null) => void;
  updateDraftReport: (updates: Partial<Report>) => void;
  setIsCreatingReport: (isCreating: boolean) => void;
  setCurrentStep: (step: number) => void;
  addOfflineReport: (report: Report) => void;
  removeOfflineReport: (reportId: string) => void;
  clearOfflineReports: () => void;
  resetReportCreation: () => void;
}

export const useReportStore = create<ReportState>()(
  persist(
    (set, get) => ({
      // Initial state
      draftReport: null,
      isCreatingReport: false,
      currentStep: 0,
      offlineReports: [],

      // Actions
      setDraftReport: (report) => set({ draftReport: report }),

      updateDraftReport: (updates) =>
        set((state) => ({
          draftReport: state.draftReport
            ? { ...state.draftReport, ...updates }
            : updates,
        })),

      setIsCreatingReport: (isCreating) =>
        set({ isCreatingReport: isCreating }),

      setCurrentStep: (step) => set({ currentStep: step }),

      addOfflineReport: (report) =>
        set((state) => ({
          offlineReports: [...state.offlineReports, report],
        })),

      removeOfflineReport: (reportId) =>
        set((state) => ({
          offlineReports: state.offlineReports.filter((r) => r.id !== reportId),
        })),

      clearOfflineReports: () => set({ offlineReports: [] }),

      resetReportCreation: () =>
        set({
          draftReport: null,
          isCreatingReport: false,
          currentStep: 0,
        }),
    }),
    {
      name: "report-store",
      storage: createJSONStorage(() => AsyncStorage),
      // Only persist certain fields
      partialize: (state) => ({
        draftReport: state.draftReport,
        offlineReports: state.offlineReports,
      }),
    }
  )
);
