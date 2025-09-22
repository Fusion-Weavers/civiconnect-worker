import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { TaskStatus } from "../constants";
import { taskDB } from "../lib/database";
import { IssueReport } from "../types";

interface TaskAssignmentSummary {
    id: string; // assignment ID (same as taskId)
    taskId: string;
    workerId: string;
    assignedAt: Date;
    priority: "Low" | "Medium" | "High" | "Critical";
    status: TaskStatus;
    dueDate?: Date;
    notes?: string;
    // Additional data from the task
    taskTitle: string;
    taskDescription: string;
    location: {
        address: string;
        latitude: number;
        longitude: number;
    };
    category: {
        main: string;
        sub?: string;
    };
}

interface TaskAssignmentState {
    // Current task assignments for the worker
    currentAssignments: TaskAssignmentSummary[];

    // Assignment queue for offline operations
    offlineAssignmentQueue: {
        id: string;
        taskId: string;
        operation: "start" | "complete" | "reject";
        data?: any;
        timestamp: number;
        retryCount: number;
    }[];

    // Real-time sync state
    isListeningToAssignments: boolean;
    lastAssignmentSync: number;
    assignmentListeners: (() => void)[]; // Cleanup functions for listeners

    // Assignment filters and sorting
    assignmentFilters: {
        status?: TaskStatus;
        priority?: "Low" | "Medium" | "High" | "Critical";
        category?: string;
        dateRange?: {
            start: Date;
            end: Date;
        };
    };

    // UI state
    isLoadingAssignments: boolean;
    selectedAssignmentId: string | null;
    assignmentActionInProgress: {
        assignmentId: string;
        action: "starting" | "completing" | "rejecting" | null;
    } | null;

    // Sync conflict resolution
    pendingConflicts: {
        assignmentId: string;
        localData: Partial<TaskAssignmentSummary>;
        serverData: Partial<TaskAssignmentSummary>;
        resolution?: "local" | "server" | "merge";
    }[];

    // Actions
    setCurrentAssignments: (assignments: TaskAssignmentSummary[]) => void;
    addAssignment: (assignment: TaskAssignmentSummary) => void;
    updateAssignment: (assignmentId: string, updates: Partial<TaskAssignmentSummary>) => void;
    removeAssignment: (assignmentId: string) => void;

    // Real-time sync actions
    startAssignmentSync: (workerId: string) => void;
    stopAssignmentSync: () => void;
    syncAssignmentsWithBackend: (workerId: string) => Promise<void>;

    // Offline queue management
    addToOfflineQueue: (operation: TaskAssignmentState["offlineAssignmentQueue"][0]) => void;
    removeFromOfflineQueue: (operationId: string) => void;
    processOfflineQueue: (workerId: string) => Promise<void>;
    clearOfflineQueue: () => void;

    // Filter and sorting actions
    setAssignmentFilters: (filters: Partial<TaskAssignmentState["assignmentFilters"]>) => void;
    clearAssignmentFilters: () => void;

    // UI state actions
    setIsLoadingAssignments: (loading: boolean) => void;
    setSelectedAssignmentId: (assignmentId: string | null) => void;
    setAssignmentActionInProgress: (action: TaskAssignmentState["assignmentActionInProgress"]) => void;

    // Conflict resolution
    addPendingConflict: (conflict: TaskAssignmentState["pendingConflicts"][0]) => void;
    resolveConflict: (assignmentId: string, resolution: "local" | "server" | "merge") => void;
    clearResolvedConflicts: () => void;

    // Computed getters
    getFilteredAssignments: () => TaskAssignmentSummary[];
    getAssignmentById: (assignmentId: string) => TaskAssignmentSummary | undefined;
    getAssignmentsByStatus: (status: TaskStatus) => TaskAssignmentSummary[];
    getPendingAssignmentsCount: () => number;
    getOverdueAssignmentsCount: () => number;
    getOfflineQueueLength: () => number;
    getPendingConflictsCount: () => number;
}

export const useTaskAssignmentStore = create<TaskAssignmentState>()(
    persist(
        (set, get) => ({
            // Initial state
            currentAssignments: [],
            offlineAssignmentQueue: [],
            isListeningToAssignments: false,
            lastAssignmentSync: 0,
            assignmentListeners: [],
            assignmentFilters: {},
            isLoadingAssignments: false,
            selectedAssignmentId: null,
            assignmentActionInProgress: null,
            pendingConflicts: [],

            // Assignment management actions
            setCurrentAssignments: (assignments) => set({ currentAssignments: assignments }),

            addAssignment: (assignment) =>
                set((state) => ({
                    currentAssignments: [...state.currentAssignments, assignment],
                })),

            updateAssignment: (assignmentId, updates) =>
                set((state) => ({
                    currentAssignments: state.currentAssignments.map((assignment) =>
                        assignment.id === assignmentId ? { ...assignment, ...updates } : assignment
                    ),
                })),

            removeAssignment: (assignmentId) =>
                set((state) => ({
                    currentAssignments: state.currentAssignments.filter(
                        (assignment) => assignment.id !== assignmentId
                    ),
                })),

            // Real-time sync actions
            startAssignmentSync: (workerId) => {
                const state = get();
                if (state.isListeningToAssignments) return;

                set({ isLoadingAssignments: true });

                // Subscribe to worker task assignments
                const unsubscribeTasks = taskDB.subscribeToWorkerTasks(
                    workerId,
                    (tasks: IssueReport[]) => {
                        // Convert IssueReport[] to TaskAssignmentSummary[]
                        const assignments: TaskAssignmentSummary[] = tasks
                            .filter(task => task.assignedTo)
                            .map(task => ({
                                id: task.id, // Use task ID as assignment ID
                                taskId: task.id,
                                workerId: task.assignedTo!.workerId,
                                assignedAt: task.assignedTo!.assignedAt,
                                priority: task.priority,
                                status: task.assignedTo!.status,
                                dueDate: task.assignedTo!.dueDate,
                                notes: undefined, // Notes are stored in worker's assignment subcollection
                                taskTitle: task.title,
                                taskDescription: task.description,
                                location: {
                                    address: task.location.address,
                                    latitude: task.location.lat,
                                    longitude: task.location.lng,
                                },
                                category: task.category,
                            }));

                        set({
                            currentAssignments: assignments,
                            lastAssignmentSync: Date.now(),
                            isLoadingAssignments: false
                        });
                    }
                );

                set({
                    isListeningToAssignments: true,
                    assignmentListeners: [unsubscribeTasks],
                });
            },

            stopAssignmentSync: () => {
                const state = get();
                state.assignmentListeners.forEach(unsubscribe => unsubscribe());
                set({
                    isListeningToAssignments: false,
                    assignmentListeners: [],
                });
            },

            syncAssignmentsWithBackend: async (workerId) => {
                try {
                    set({ isLoadingAssignments: true });

                    // Get latest assignments from backend
                    const tasks = await taskDB.getAssignedTasks(workerId);
                    const assignments: TaskAssignmentSummary[] = tasks
                        .filter(task => task.assignedTo)
                        .map(task => ({
                            id: task.id,
                            taskId: task.id,
                            workerId: task.assignedTo!.workerId,
                            assignedAt: task.assignedTo!.assignedAt,
                            priority: task.priority,
                            status: task.assignedTo!.status,
                            dueDate: task.assignedTo!.dueDate,
                            notes: undefined, // Notes are stored in worker's assignment subcollection
                            taskTitle: task.title,
                            taskDescription: task.description,
                            location: {
                                address: task.location.address,
                                latitude: task.location.lat,
                                longitude: task.location.lng,
                            },
                            category: task.category,
                        }));

                    set({
                        currentAssignments: assignments,
                        lastAssignmentSync: Date.now(),
                        isLoadingAssignments: false
                    });

                    // Process offline queue after sync
                    await get().processOfflineQueue(workerId);
                } catch (error) {
                    console.error("Failed to sync assignments:", error);
                    set({ isLoadingAssignments: false });
                    throw error;
                }
            },

            // Offline queue management
            addToOfflineQueue: (operation) =>
                set((state) => ({
                    offlineAssignmentQueue: [...state.offlineAssignmentQueue, operation],
                })),

            removeFromOfflineQueue: (operationId) =>
                set((state) => ({
                    offlineAssignmentQueue: state.offlineAssignmentQueue.filter(
                        (op) => op.id !== operationId
                    ),
                })),

            processOfflineQueue: async (workerId) => {
                const state = get();
                const queue = [...state.offlineAssignmentQueue];

                for (const operation of queue) {
                    try {
                        switch (operation.operation) {
                            case "start":
                                await taskDB.updateTaskStatus(operation.taskId, "active", {
                                    actualStartTime: new Date()
                                });
                                break;
                            case "complete":
                                await taskDB.completeTask(operation.taskId, operation.data);
                                break;
                            case "reject":
                                await taskDB.rejectTask(operation.taskId, operation.data);
                                break;
                        }

                        // Remove successful operation from queue
                        get().removeFromOfflineQueue(operation.id);
                    } catch (error) {
                        console.error(`Failed to process offline operation ${operation.id}:`, error);

                        // Increment retry count
                        const updatedOperation = {
                            ...operation,
                            retryCount: operation.retryCount + 1
                        };

                        // Remove failed operation if max retries exceeded
                        if (updatedOperation.retryCount >= 3) {
                            get().removeFromOfflineQueue(operation.id);
                        } else {
                            // Update retry count in queue
                            set((state) => ({
                                offlineAssignmentQueue: state.offlineAssignmentQueue.map(op =>
                                    op.id === operation.id ? updatedOperation : op
                                ),
                            }));
                        }
                    }
                }
            },

            clearOfflineQueue: () => set({ offlineAssignmentQueue: [] }),

            // Filter actions
            setAssignmentFilters: (filters) =>
                set((state) => ({
                    assignmentFilters: { ...state.assignmentFilters, ...filters },
                })),

            clearAssignmentFilters: () => set({ assignmentFilters: {} }),

            // UI state actions
            setIsLoadingAssignments: (loading) => set({ isLoadingAssignments: loading }),
            setSelectedAssignmentId: (assignmentId) => set({ selectedAssignmentId: assignmentId }),
            setAssignmentActionInProgress: (action) => set({ assignmentActionInProgress: action }),

            // Conflict resolution
            addPendingConflict: (conflict) =>
                set((state) => ({
                    pendingConflicts: [...state.pendingConflicts, conflict],
                })),

            resolveConflict: (assignmentId, resolution) =>
                set((state) => ({
                    pendingConflicts: state.pendingConflicts.map((conflict) =>
                        conflict.assignmentId === assignmentId
                            ? { ...conflict, resolution }
                            : conflict
                    ),
                })),

            clearResolvedConflicts: () =>
                set((state) => ({
                    pendingConflicts: state.pendingConflicts.filter(
                        (conflict) => !conflict.resolution
                    ),
                })),

            // Computed getters
            getFilteredAssignments: () => {
                const state = get();
                let filteredAssignments = state.currentAssignments;

                // Apply status filter
                if (state.assignmentFilters.status) {
                    filteredAssignments = filteredAssignments.filter(
                        (assignment) => assignment.status === state.assignmentFilters.status
                    );
                }

                // Apply priority filter
                if (state.assignmentFilters.priority) {
                    filteredAssignments = filteredAssignments.filter(
                        (assignment) => assignment.priority === state.assignmentFilters.priority
                    );
                }

                // Apply category filter
                if (state.assignmentFilters.category) {
                    filteredAssignments = filteredAssignments.filter(
                        (assignment) => assignment.category.main === state.assignmentFilters.category
                    );
                }

                // Apply date range filter
                if (state.assignmentFilters.dateRange) {
                    const { start, end } = state.assignmentFilters.dateRange;
                    filteredAssignments = filteredAssignments.filter((assignment) => {
                        const assignedDate = new Date(assignment.assignedAt);
                        return assignedDate >= start && assignedDate <= end;
                    });
                }

                return filteredAssignments;
            },

            getAssignmentById: (assignmentId) => {
                return get().currentAssignments.find(
                    (assignment) => assignment.id === assignmentId
                );
            },

            getAssignmentsByStatus: (status) => {
                return get().currentAssignments.filter(
                    (assignment) => assignment.status === status
                );
            },

            getPendingAssignmentsCount: () => {
                return get().currentAssignments.filter(
                    (assignment) => assignment.status === "pending"
                ).length;
            },

            getOverdueAssignmentsCount: () => {
                const now = new Date();
                return get().currentAssignments.filter((assignment) => {
                    if (!assignment.dueDate) return false;
                    const dueDate = new Date(assignment.dueDate);
                    return dueDate < now && assignment.status !== "completed";
                }).length;
            },

            getOfflineQueueLength: () => {
                return get().offlineAssignmentQueue.length;
            },

            getPendingConflictsCount: () => {
                return get().pendingConflicts.filter(
                    (conflict) => !conflict.resolution
                ).length;
            },
        }),
        {
            name: "task-assignment-store",
            storage: createJSONStorage(() => AsyncStorage),
            // Only persist certain fields to avoid storing functions
            partialize: (state) => ({
                currentAssignments: state.currentAssignments,
                offlineAssignmentQueue: state.offlineAssignmentQueue,
                lastAssignmentSync: state.lastAssignmentSync,
                assignmentFilters: state.assignmentFilters,
                pendingConflicts: state.pendingConflicts,
            }),
        }
    )
);