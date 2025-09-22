import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { TaskStatus } from "../constants";
import { IssueReport } from "../types";

interface TaskState {
    // Assigned tasks for the current worker
    assignedTasks: IssueReport[];

    // Task filters and sorting
    taskFilters: {
        status?: TaskStatus;
        priority?: "Low" | "Medium" | "High" | "Critical";
        category?: string;
        searchQuery?: string;
    };

    // UI state for task management
    isLoadingTasks: boolean;
    selectedTaskId: string | null;

    // Task completion/rejection state
    taskActionInProgress: {
        taskId: string;
        action: "starting" | "completing" | "rejecting" | null;
    } | null;

    // Offline task operations queue
    offlineTaskOperations: {
        id: string;
        taskId: string;
        operation: "start" | "complete" | "reject";
        data?: any;
        timestamp: number;
    }[];

    // Real-time sync state
    lastSyncTimestamp: number;
    isOnline: boolean;

    // Actions
    setAssignedTasks: (tasks: IssueReport[]) => void;
    addAssignedTask: (task: IssueReport) => void;
    updateAssignedTask: (taskId: string, updates: Partial<IssueReport>) => void;
    removeAssignedTask: (taskId: string) => void;

    setTaskFilters: (filters: Partial<TaskState["taskFilters"]>) => void;
    clearTaskFilters: () => void;

    setIsLoadingTasks: (loading: boolean) => void;
    setSelectedTaskId: (taskId: string | null) => void;

    setTaskActionInProgress: (action: TaskState["taskActionInProgress"]) => void;

    addOfflineTaskOperation: (operation: TaskState["offlineTaskOperations"][0]) => void;
    removeOfflineTaskOperation: (operationId: string) => void;
    clearOfflineTaskOperations: () => void;

    setLastSyncTimestamp: (timestamp: number) => void;
    setIsOnline: (online: boolean) => void;

    // Computed getters
    getFilteredTasks: () => IssueReport[];
    getTaskById: (taskId: string) => IssueReport | undefined;
    getTasksByStatus: (status: TaskStatus) => IssueReport[];
    getPendingTasksCount: () => number;
    getOverdueTasksCount: () => number;
}

export const useTaskStore = create<TaskState>()(
    persist(
        (set, get) => ({
            // Initial state
            assignedTasks: [],
            taskFilters: {},
            isLoadingTasks: false,
            selectedTaskId: null,
            taskActionInProgress: null,
            offlineTaskOperations: [],
            lastSyncTimestamp: 0,
            isOnline: true,

            // Task management actions
            setAssignedTasks: (tasks) => set({ assignedTasks: tasks }),

            addAssignedTask: (task) =>
                set((state) => ({
                    assignedTasks: [...state.assignedTasks, task],
                })),

            updateAssignedTask: (taskId, updates) =>
                set((state) => ({
                    assignedTasks: state.assignedTasks.map((task) =>
                        task.id === taskId ? { ...task, ...updates } : task
                    ),
                })),

            removeAssignedTask: (taskId) =>
                set((state) => ({
                    assignedTasks: state.assignedTasks.filter((task) => task.id !== taskId),
                })),

            // Filter actions
            setTaskFilters: (filters) =>
                set((state) => ({
                    taskFilters: { ...state.taskFilters, ...filters },
                })),

            clearTaskFilters: () => set({ taskFilters: {} }),

            // UI state actions
            setIsLoadingTasks: (loading) => set({ isLoadingTasks: loading }),
            setSelectedTaskId: (taskId) => set({ selectedTaskId: taskId }),
            setTaskActionInProgress: (action) => set({ taskActionInProgress: action }),

            // Offline operations
            addOfflineTaskOperation: (operation) =>
                set((state) => ({
                    offlineTaskOperations: [...state.offlineTaskOperations, operation],
                })),

            removeOfflineTaskOperation: (operationId) =>
                set((state) => ({
                    offlineTaskOperations: state.offlineTaskOperations.filter(
                        (op) => op.id !== operationId
                    ),
                })),

            clearOfflineTaskOperations: () => set({ offlineTaskOperations: [] }),

            // Sync state
            setLastSyncTimestamp: (timestamp) => set({ lastSyncTimestamp: timestamp }),
            setIsOnline: (online) => set({ isOnline: online }),

            // Computed getters
            getFilteredTasks: () => {
                const state = get();
                let filteredTasks = state.assignedTasks;

                // Apply status filter
                if (state.taskFilters.status) {
                    filteredTasks = filteredTasks.filter(
                        (task) => task.assignedTo?.status === state.taskFilters.status
                    );
                }

                // Apply priority filter
                if (state.taskFilters.priority) {
                    filteredTasks = filteredTasks.filter(
                        (task) => task.priority === state.taskFilters.priority
                    );
                }

                // Apply category filter
                if (state.taskFilters.category) {
                    filteredTasks = filteredTasks.filter(
                        (task) => task.category.main === state.taskFilters.category
                    );
                }

                // Apply search query
                if (state.taskFilters.searchQuery) {
                    const query = state.taskFilters.searchQuery.toLowerCase();
                    filteredTasks = filteredTasks.filter(
                        (task) =>
                            task.title.toLowerCase().includes(query) ||
                            task.description.toLowerCase().includes(query) ||
                            task.location.address.toLowerCase().includes(query)
                    );
                }

                return filteredTasks;
            },

            getTaskById: (taskId) => {
                return get().assignedTasks.find((task) => task.id === taskId);
            },

            getTasksByStatus: (status) => {
                return get().assignedTasks.filter(
                    (task) => task.assignedTo?.status === status
                );
            },

            getPendingTasksCount: () => {
                return get().assignedTasks.filter(
                    (task) => task.assignedTo?.status === "pending"
                ).length;
            },

            getOverdueTasksCount: () => {
                const now = new Date();
                return get().assignedTasks.filter((task) => {
                    if (!task.assignedTo?.dueDate) return false;
                    const dueDate = new Date(task.assignedTo.dueDate);
                    return dueDate < now && task.assignedTo.status !== "completed";
                }).length;
            },
        }),
        {
            name: "task-store",
            storage: createJSONStorage(() => AsyncStorage),
            // Only persist certain fields
            partialize: (state) => ({
                assignedTasks: state.assignedTasks,
                taskFilters: state.taskFilters,
                offlineTaskOperations: state.offlineTaskOperations,
                lastSyncTimestamp: state.lastSyncTimestamp,
            }),
        }
    )
);