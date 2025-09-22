import { TaskStatus } from "../constants";
import { IssueReport } from "../types";

// Task-specific helper functions

/**
 * Calculates task priority score for sorting and display
 */
export const getTaskPriorityScore = (priority: "Low" | "Medium" | "High" | "Critical"): number => {
    const scores = { "Low": 1, "Medium": 2, "High": 3, "Critical": 4 };
    return scores[priority] || 1;
};

/**
 * Calculates task urgency based on priority and due date
 */
export const getTaskUrgency = (
    priority: "Low" | "Medium" | "High" | "Critical",
    dueDate?: Date
): "low" | "medium" | "high" | "critical" => {
    const now = new Date();
    const timeUntilDue = dueDate ? (dueDate.getTime() - now.getTime()) / (1000 * 60 * 60) : Infinity; // hours

    // Critical if high priority and due within 2 hours, or any priority due within 1 hour
    if ((priority === "Critical") ||
        (priority === "High" && timeUntilDue <= 2) ||
        timeUntilDue <= 1) {
        return "critical";
    }

    // High if high priority or medium priority due within 4 hours
    if (priority === "High" || (priority === "Medium" && timeUntilDue <= 4)) {
        return "high";
    }

    // Medium if medium priority or low priority due within 24 hours
    if (priority === "Medium" || (priority === "Low" && timeUntilDue <= 24)) {
        return "medium";
    }

    return "low";
};

/**
 * Formats task status for display
 */
export const formatTaskStatus = (status: TaskStatus): string => {
    const statusMap: Record<TaskStatus, string> = {
        pending: "Pending Assignment",
        active: "In Progress",
        completed: "Completed",
        rejected: "Rejected"
    };
    return statusMap[status] || status;
};

/**
 * Calculates task completion percentage based on status
 */
export const getTaskCompletionPercentage = (task: IssueReport): number => {
    if (!task.assignedTo) return 0;

    switch (task.assignedTo.status) {
        case "pending":
            return 0;
        case "active":
            return 50; // Assume 50% complete when active
        case "completed":
            return 100;
        case "rejected":
            return 0;
        default:
            return 0;
    }
};

/**
 * Gets time remaining until task due date
 */
export const getTimeRemaining = (dueDate?: Date): {
    hours: number;
    minutes: number;
    isOverdue: boolean;
    formatted: string;
} => {
    if (!dueDate) {
        return {
            hours: Infinity,
            minutes: Infinity,
            isOverdue: false,
            formatted: "No due date"
        };
    }

    const now = new Date();
    const diffMs = dueDate.getTime() - now.getTime();
    const diffHours = Math.floor(Math.abs(diffMs) / (1000 * 60 * 60));
    const diffMinutes = Math.floor((Math.abs(diffMs) % (1000 * 60 * 60)) / (1000 * 60));
    const isOverdue = diffMs < 0;

    let formatted: string;
    if (isOverdue) {
        if (diffHours > 24) {
            const days = Math.floor(diffHours / 24);
            formatted = `${days} day${days !== 1 ? 's' : ''} overdue`;
        } else if (diffHours > 0) {
            formatted = `${diffHours}h ${diffMinutes}m overdue`;
        } else {
            formatted = `${diffMinutes}m overdue`;
        }
    } else {
        if (diffHours > 24) {
            const days = Math.floor(diffHours / 24);
            formatted = `${days} day${days !== 1 ? 's' : ''} remaining`;
        } else if (diffHours > 0) {
            formatted = `${diffHours}h ${diffMinutes}m remaining`;
        } else {
            formatted = `${diffMinutes}m remaining`;
        }
    }

    return {
        hours: diffHours,
        minutes: diffMinutes,
        isOverdue,
        formatted
    };
};

/**
 * Groups tasks by status for dashboard display
 */
export const groupTasksByStatus = (tasks: IssueReport[]): Record<TaskStatus, IssueReport[]> => {
    const grouped: Record<TaskStatus, IssueReport[]> = {
        pending: [],
        active: [],
        completed: [],
        rejected: []
    };

    tasks.forEach(task => {
        if (task.assignedTo?.status) {
            grouped[task.assignedTo.status].push(task);
        }
    });

    return grouped;
};

/**
 * Sorts tasks by priority and due date
 */
export const sortTasksByPriority = (tasks: IssueReport[]): IssueReport[] => {
    return [...tasks].sort((a, b) => {
        // First sort by priority (higher priority first)
        const priorityA = getTaskPriorityScore(a.priority);
        const priorityB = getTaskPriorityScore(b.priority);

        if (priorityA !== priorityB) {
            return priorityB - priorityA; // Higher priority first
        }

        // Then sort by due date (sooner due date first)
        const dueA = a.assignedTo?.dueDate?.getTime() || Infinity;
        const dueB = b.assignedTo?.dueDate?.getTime() || Infinity;

        if (dueA !== dueB) {
            return dueA - dueB; // Sooner due date first
        }

        // Finally sort by creation date (newer first)
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
};

/**
 * Filters tasks based on various criteria
 */
export const filterTasks = (
    tasks: IssueReport[],
    filters: {
        status?: TaskStatus;
        priority?: "Low" | "Medium" | "High" | "Critical";
        category?: string;
        searchQuery?: string;
        showOverdueOnly?: boolean;
    }
): IssueReport[] => {
    return tasks.filter(task => {
        // Status filter
        if (filters.status && task.assignedTo?.status !== filters.status) {
            return false;
        }

        // Priority filter
        if (filters.priority && task.priority !== filters.priority) {
            return false;
        }

        // Category filter
        if (filters.category && task.category.main !== filters.category) {
            return false;
        }

        // Search query filter
        if (filters.searchQuery) {
            const query = filters.searchQuery.toLowerCase();
            const searchableText = [
                task.title,
                task.description,
                task.location.address,
                task.category.main,
                task.category.sub
            ].join(' ').toLowerCase();

            if (!searchableText.includes(query)) {
                return false;
            }
        }

        // Overdue filter
        if (filters.showOverdueOnly) {
            const timeRemaining = getTimeRemaining(task.assignedTo?.dueDate);
            if (!timeRemaining.isOverdue) {
                return false;
            }
        }

        return true;
    });
};

/**
 * Calculates task statistics for dashboard
 */
export const calculateTaskStats = (tasks: IssueReport[]) => {
    const now = new Date();
    const stats = {
        total: tasks.length,
        pending: 0,
        active: 0,
        completed: 0,
        rejected: 0,
        overdue: 0,
        dueToday: 0,
        dueThisWeek: 0,
        highPriority: 0,
        criticalPriority: 0
    };

    tasks.forEach(task => {
        if (task.assignedTo) {
            stats[task.assignedTo.status]++;

            // Check overdue
            if (task.assignedTo.dueDate && task.assignedTo.dueDate < now && task.assignedTo.status !== 'completed') {
                stats.overdue++;
            }

            // Check due dates
            if (task.assignedTo.dueDate) {
                const dueDate = task.assignedTo.dueDate;
                const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                const weekFromNow = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);

                if (dueDate >= today && dueDate < new Date(today.getTime() + 24 * 60 * 60 * 1000)) {
                    stats.dueToday++;
                } else if (dueDate >= today && dueDate < weekFromNow) {
                    stats.dueThisWeek++;
                }
            }
        }

        // Count priorities
        if (task.priority === 'High') stats.highPriority++;
        if (task.priority === 'Critical') stats.criticalPriority++;
    });

    return stats;
};

/**
 * Generates task summary for notifications
 */
export const generateTaskSummary = (task: IssueReport): string => {
    const status = task.assignedTo ? formatTaskStatus(task.assignedTo.status) : 'Unassigned';
    const priority = task.priority;
    const timeRemaining = getTimeRemaining(task.assignedTo?.dueDate);

    return `${task.title} - ${status} (${priority} priority) - ${timeRemaining.formatted}`;
};