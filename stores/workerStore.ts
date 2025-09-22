import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { IssueReport, User, WorkerPerformanceMetrics, WorkerProfile } from "../types";

interface WorkerState {
    // Current worker profile
    currentWorker: (User & { workerProfile: WorkerProfile }) | null;

    // Worker statistics and analytics
    workerStats: {
        totalAssignedTasks: number;
        completedTasks: number;
        pendingTasks: number;
        rejectedTasks: number;
        overdueTasks: number;
        averageCompletionTime: number; // in milliseconds
        averageResponseTime: number; // in milliseconds
        currentStreak: number; // consecutive completed tasks
        bestStreak: number;
        lastActivityDate: string | null;
    };

    // Task assignment history
    assignmentHistory: {
        taskId: string;
        assignedAt: string;
        completedAt?: string;
        status: "completed" | "rejected" | "pending" | "active";
        priority: "Low" | "Medium" | "High" | "Critical";
        category: string;
        location: string;
        completionTime?: number; // in milliseconds
    }[];

    // Performance analytics
    performanceData: {
        monthlyStats: WorkerPerformanceMetrics["monthlyStats"];
        weeklyCompletionTrend: number[];
        categoryPerformance: {
            category: string;
            completed: number;
            total: number;
            averageTime: number;
        }[];
    };

    // Offline cached data
    offlineWorkerData: {
        cachedProfile: WorkerProfile | null;
        cachedTasks: IssueReport[];
        lastCacheUpdate: number;
    };

    // UI state
    isLoadingWorkerData: boolean;
    isOfflineMode: boolean;

    // Actions
    setCurrentWorker: (worker: (User & { workerProfile: WorkerProfile }) | null) => void;
    updateWorkerProfile: (updates: Partial<WorkerProfile>) => void;

    updateWorkerStats: (stats: Partial<WorkerState["workerStats"]>) => void;
    incrementCompletedTasks: () => void;
    incrementRejectedTasks: () => void;
    updateStreak: (completed: boolean) => void;

    addAssignmentHistory: (assignment: WorkerState["assignmentHistory"][0]) => void;
    updateAssignmentHistory: (taskId: string, updates: Partial<WorkerState["assignmentHistory"][0]>) => void;

    updatePerformanceData: (data: Partial<WorkerState["performanceData"]>) => void;
    addMonthlyStat: (stat: WorkerPerformanceMetrics["monthlyStats"][0]) => void;

    setOfflineWorkerData: (data: Partial<WorkerState["offlineWorkerData"]>) => void;
    updateCachedTasks: (tasks: IssueReport[]) => void;

    setIsLoadingWorkerData: (loading: boolean) => void;
    setIsOfflineMode: (offline: boolean) => void;

    // Computed getters
    getCompletionRate: () => number;
    getAverageRating: () => number;
    getTasksCompletedThisMonth: () => number;
    getCurrentMonthStats: () => WorkerPerformanceMetrics["monthlyStats"][0] | null;
    getTopPerformingCategories: () => WorkerState["performanceData"]["categoryPerformance"];
}

export const useWorkerStore = create<WorkerState>()(
    persist(
        (set, get) => ({
            // Initial state
            currentWorker: null,
            workerStats: {
                totalAssignedTasks: 0,
                completedTasks: 0,
                pendingTasks: 0,
                rejectedTasks: 0,
                overdueTasks: 0,
                averageCompletionTime: 0,
                averageResponseTime: 0,
                currentStreak: 0,
                bestStreak: 0,
                lastActivityDate: null,
            },
            assignmentHistory: [],
            performanceData: {
                monthlyStats: [],
                weeklyCompletionTrend: [],
                categoryPerformance: [],
            },
            offlineWorkerData: {
                cachedProfile: null,
                cachedTasks: [],
                lastCacheUpdate: 0,
            },
            isLoadingWorkerData: false,
            isOfflineMode: false,

            // Worker profile actions
            setCurrentWorker: (worker) => set({ currentWorker: worker }),

            updateWorkerProfile: (updates) =>
                set((state) => ({
                    currentWorker: state.currentWorker
                        ? {
                            ...state.currentWorker,
                            workerProfile: {
                                ...state.currentWorker.workerProfile,
                                ...updates,
                            },
                        }
                        : null,
                })),

            // Statistics actions
            updateWorkerStats: (stats) =>
                set((state) => ({
                    workerStats: { ...state.workerStats, ...stats },
                })),

            incrementCompletedTasks: () =>
                set((state) => ({
                    workerStats: {
                        ...state.workerStats,
                        completedTasks: state.workerStats.completedTasks + 1,
                        totalAssignedTasks: state.workerStats.totalAssignedTasks + 1,
                        lastActivityDate: new Date().toISOString().split('T')[0],
                    },
                })),

            incrementRejectedTasks: () =>
                set((state) => ({
                    workerStats: {
                        ...state.workerStats,
                        rejectedTasks: state.workerStats.rejectedTasks + 1,
                        totalAssignedTasks: state.workerStats.totalAssignedTasks + 1,
                        lastActivityDate: new Date().toISOString().split('T')[0],
                    },
                })),

            updateStreak: (completed) =>
                set((state) => {
                    const newStreak = completed
                        ? state.workerStats.currentStreak + 1
                        : 0;
                    const bestStreak = Math.max(state.workerStats.bestStreak, newStreak);

                    return {
                        workerStats: {
                            ...state.workerStats,
                            currentStreak: newStreak,
                            bestStreak,
                        },
                    };
                }),

            // Assignment history actions
            addAssignmentHistory: (assignment) =>
                set((state) => ({
                    assignmentHistory: [assignment, ...state.assignmentHistory],
                })),

            updateAssignmentHistory: (taskId, updates) =>
                set((state) => ({
                    assignmentHistory: state.assignmentHistory.map((assignment) =>
                        assignment.taskId === taskId
                            ? { ...assignment, ...updates }
                            : assignment
                    ),
                })),

            // Performance data actions
            updatePerformanceData: (data) =>
                set((state) => ({
                    performanceData: { ...state.performanceData, ...data },
                })),

            addMonthlyStat: (stat) =>
                set((state) => {
                    const existingIndex = state.performanceData.monthlyStats.findIndex(
                        (s) => s.month === stat.month
                    );

                    if (existingIndex >= 0) {
                        // Update existing month
                        const updatedStats = [...state.performanceData.monthlyStats];
                        updatedStats[existingIndex] = stat;
                        return {
                            performanceData: {
                                ...state.performanceData,
                                monthlyStats: updatedStats,
                            },
                        };
                    } else {
                        // Add new month
                        return {
                            performanceData: {
                                ...state.performanceData,
                                monthlyStats: [...state.performanceData.monthlyStats, stat],
                            },
                        };
                    }
                }),

            // Offline data actions
            setOfflineWorkerData: (data) =>
                set((state) => ({
                    offlineWorkerData: { ...state.offlineWorkerData, ...data },
                })),

            updateCachedTasks: (tasks) =>
                set((state) => ({
                    offlineWorkerData: {
                        ...state.offlineWorkerData,
                        cachedTasks: tasks,
                        lastCacheUpdate: Date.now(),
                    },
                })),

            // UI state actions
            setIsLoadingWorkerData: (loading) => set({ isLoadingWorkerData: loading }),
            setIsOfflineMode: (offline) => set({ isOfflineMode: offline }),

            // Computed getters
            getCompletionRate: () => {
                const stats = get().workerStats;
                return stats.totalAssignedTasks > 0
                    ? (stats.completedTasks / stats.totalAssignedTasks) * 100
                    : 0;
            },

            getAverageRating: () => {
                const currentWorker = get().currentWorker;
                return currentWorker?.workerProfile?.performanceMetrics?.qualityScore || 0;
            },

            getTasksCompletedThisMonth: () => {
                const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM
                const currentMonthStat = get().performanceData.monthlyStats.find(
                    (stat) => stat.month === currentMonth
                );
                return currentMonthStat?.tasksCompleted || 0;
            },

            getCurrentMonthStats: () => {
                const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM
                return (
                    get().performanceData.monthlyStats.find(
                        (stat) => stat.month === currentMonth
                    ) || null
                );
            },

            getTopPerformingCategories: () => {
                return get().performanceData.categoryPerformance
                    .sort((a, b) => {
                        const rateA = a.total > 0 ? a.completed / a.total : 0;
                        const rateB = b.total > 0 ? b.completed / b.total : 0;
                        return rateB - rateA;
                    })
                    .slice(0, 5);
            },
        }),
        {
            name: "worker-store",
            storage: createJSONStorage(() => AsyncStorage),
            // Only persist certain fields
            partialize: (state) => ({
                currentWorker: state.currentWorker,
                workerStats: state.workerStats,
                assignmentHistory: state.assignmentHistory,
                performanceData: state.performanceData,
                offlineWorkerData: state.offlineWorkerData,
            }),
        }
    )
);