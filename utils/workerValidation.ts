
// Worker-specific validation functions

/**
 * Validates worker role permissions for specific actions
 */
export const validateWorkerPermission = (
    workerRole: 'worker' | 'supervisor' | 'admin',
    requiredRole: 'worker' | 'supervisor' | 'admin'
): boolean => {
    const roleHierarchy = { worker: 1, supervisor: 2, admin: 3 };
    return roleHierarchy[workerRole] >= roleHierarchy[requiredRole];
};

/**
 * Validates if a worker can be assigned to a task based on department and skills
 */
export const validateWorkerTaskAssignment = (
    workerDepartment: string,
    workerSkills: string[],
    taskCategory: string,
    taskRequirements?: string[]
): { isValid: boolean; reason?: string } => {
    // Check if worker's department matches task category
    const departmentMapping: Record<string, string[]> = {
        "Public Works": ["publicWorks"],
        "Utilities": ["utilities"],
        "Parks and Recreation": ["parksAndRec"],
        "Public Safety": ["publicSafety"],
        "Transportation": ["publicWorks"], // Transportation tasks often fall under Public Works
        "Environmental Services": ["parksAndRec", "utilities"],
        "Building Maintenance": ["publicWorks"]
    };

    const allowedCategories = departmentMapping[workerDepartment] || [];
    const departmentMatch = allowedCategories.includes(taskCategory);

    // Check skill requirements if specified
    let skillMatch = true;
    if (taskRequirements && taskRequirements.length > 0) {
        skillMatch = taskRequirements.some(req =>
            workerSkills.some(skill =>
                skill.toLowerCase().includes(req.toLowerCase())
            )
        );
    }

    if (!departmentMatch) {
        return {
            isValid: false,
            reason: `Worker department (${workerDepartment}) does not match task category (${taskCategory})`
        };
    }

    if (!skillMatch) {
        return {
            isValid: false,
            reason: "Worker does not have required skills for this task"
        };
    }

    return { isValid: true };
};

/**
 * Validates task completion time against estimated duration
 */
export const validateTaskCompletionTime = (
    estimatedDuration: number, // in minutes
    actualDuration: number, // in minutes
    tolerance: number = 2.0 // 200% tolerance
): { isValid: boolean; warning?: string } => {
    const maxAllowed = estimatedDuration * tolerance;

    if (actualDuration > maxAllowed) {
        return {
            isValid: false,
            warning: `Task took ${actualDuration} minutes, which exceeds the estimated ${estimatedDuration} minutes by more than ${tolerance * 100}%`
        };
    }

    return { isValid: true };
};

/**
 * Validates worker performance metrics
 */
export const validateWorkerPerformance = (
    completionRate: number,
    averageResponseTime: number, // in minutes
    averageCompletionTime: number, // in minutes
    qualityScore: number
): { isValid: boolean; issues: string[] } => {
    const issues: string[] = [];

    if (completionRate < 0.7) { // Less than 70% completion rate
        issues.push("Completion rate is below acceptable threshold (70%)");
    }

    if (averageResponseTime > 60) { // More than 1 hour average response
        issues.push("Average response time is too high (> 1 hour)");
    }

    if (averageCompletionTime > 480) { // More than 8 hours average completion
        issues.push("Average completion time is excessively high (> 8 hours)");
    }

    if (qualityScore < 3.0) { // Quality score below 3.0/5.0
        issues.push("Quality score is below acceptable threshold (3.0/5.0)");
    }

    return {
        isValid: issues.length === 0,
        issues
    };
};

/**
 * Validates task priority escalation rules
 */
export const validateTaskPriorityEscalation = (
    currentPriority: "Low" | "Medium" | "High" | "Critical",
    newPriority: "Low" | "Medium" | "High" | "Critical",
    reason: string,
    escalatedBy: 'worker' | 'supervisor' | 'admin'
): { isValid: boolean; reason?: string } => {
    const priorityLevels = { "Low": 1, "Medium": 2, "High": 3, "Critical": 4 };
    const escalation = priorityLevels[newPriority] - priorityLevels[currentPriority];

    // Workers can only escalate by 1 level
    if (escalatedBy === 'worker' && escalation > 1) {
        return {
            isValid: false,
            reason: "Workers can only escalate task priority by one level"
        };
    }

    // Supervisors can escalate by up to 2 levels
    if (escalatedBy === 'supervisor' && escalation > 2) {
        return {
            isValid: false,
            reason: "Supervisors can only escalate task priority by up to two levels"
        };
    }

    // Must provide reason for escalation
    if (!reason || reason.trim().length < 10) {
        return {
            isValid: false,
            reason: "A detailed reason must be provided for priority escalation (minimum 10 characters)"
        };
    }

    return { isValid: true };
};

/**
 * Validates bulk task operations
 */
export const validateBulkTaskOperation = (
    taskIds: string[],
    operation: 'assign' | 'reassign' | 'complete' | 'cancel',
    workerCapacity: number = 10 // Max tasks per worker
): { isValid: boolean; errors: string[] } => {
    const errors: string[] = [];

    if (taskIds.length === 0) {
        errors.push("No tasks selected for bulk operation");
    }

    if (taskIds.length > 50) {
        errors.push("Cannot perform bulk operation on more than 50 tasks at once");
    }

    if (operation === 'assign' && taskIds.length > workerCapacity) {
        errors.push(`Cannot assign more than ${workerCapacity} tasks to a worker at once`);
    }

    // Check for duplicate task IDs
    const uniqueIds = new Set(taskIds);
    if (uniqueIds.size !== taskIds.length) {
        errors.push("Duplicate task IDs found in selection");
    }

    return {
        isValid: errors.length === 0,
        errors
    };
};