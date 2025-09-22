import { Ionicons } from "@expo/vector-icons";
import { ReportMainCategory } from "../types";

type Priority = "Low" | "Medium" | "High" | "Critical";

export const REPORT_CATEGORIES = {
  publicWorks: {
    translationKey: "category_publicWorks",
    icon: "construct-outline" as const,
    subcategories: {
      potholes: "subcategory_potholes",
      road_maintenance: "subcategory_road_maintenance",
      street_cleaning: "subcategory_street_cleaning",
      street_lighting: "subcategory_street_lighting",
      other: "subcategory_publicWorks_other",
    },
  },
  utilities: {
    translationKey: "category_utilities",
    icon: "water-outline" as const,
    subcategories: {
      water_leak: "subcategory_water_leak",
      sewer_backup: "subcategory_sewer_backup",
      power_outage: "subcategory_power_outage",
      gas_leak: "subcategory_gas_leak",
      other: "subcategory_utilities_other",
    },
  },
  parksAndRec: {
    translationKey: "category_parksAndRec",
    icon: "leaf-outline" as const,
    subcategories: {
      playground_issue: "subcategory_playground_issue",
      park_maintenance: "subcategory_park_maintenance",
      tree_issue: "subcategory_tree_issue",
      trail_maintenance: "subcategory_trail_maintenance",
      other: "subcategory_parksAndRec_other",
    },
  },
  publicSafety: {
    translationKey: "category_publicSafety",
    icon: "shield-checkmark-outline" as const,
    subcategories: {
      graffiti: "subcategory_graffiti",
      abandoned_vehicle: "subcategory_abandoned_vehicle",
      noise_complaint: "subcategory_noise_complaint",
      illegal_parking: "subcategory_illegal_parking",
      other: "subcategory_publicSafety_other",
    },
  },
  codeEnforcement: {
    translationKey: "category_codeEnforcement",
    icon: "document-text-outline" as const,
    subcategories: {
      zoning_violation: "subcategory_zoning_violation",
      property_maintenance: "subcategory_property_maintenance",
      unpermitted_construction: "subcategory_unpermitted_construction",
      signage_violation: "subcategory_signage_violation",
      other: "subcategory_codeEnforcement_other",
    },
  },
  other: {
    translationKey: "category_other",
    icon: "help-circle-outline" as const,
    subcategories: {
      general_feedback: "subcategory_general_feedback",
      service_request: "subcategory_service_request",
      information_request: "subcategory_information_request",
      website_issue: "subcategory_website_issue",
      other: "subcategory_other_other",
    },
  },
} as const;

// Worker-specific constants for task management
export const TASK_STATUSES = {
  pending: {
    translationKey: "task_status_pending",
    descriptionKey: "task_status_pending_desc",
    icon: "time-outline" as const,
    color: "#64748b", // slate-500
  },
  active: {
    translationKey: "task_status_active",
    descriptionKey: "task_status_active_desc",
    icon: "play-circle-outline" as const,
    color: "#0d9488", // teal-600
  },
  completed: {
    translationKey: "task_status_completed",
    descriptionKey: "task_status_completed_desc",
    icon: "checkmark-circle-outline" as const,
    color: "#22c55e", // green-500
  },
  rejected: {
    translationKey: "task_status_rejected",
    descriptionKey: "task_status_rejected_desc",
    icon: "close-circle-outline" as const,
    color: "#dc2626", // red-600
  },
} as const;

export type TaskStatus = keyof typeof TASK_STATUSES;

export const TASK_REJECTION_REASONS = {
  insufficient_info: {
    translationKey: "rejection_insufficient_info",
    descriptionKey: "rejection_insufficient_info_desc",
  },
  location_inaccessible: {
    translationKey: "rejection_location_inaccessible",
    descriptionKey: "rejection_location_inaccessible_desc",
  },
  outside_scope: {
    translationKey: "rejection_outside_scope",
    descriptionKey: "rejection_outside_scope_desc",
  },
  duplicate_task: {
    translationKey: "rejection_duplicate_task",
    descriptionKey: "rejection_duplicate_task_desc",
  },
  safety_concern: {
    translationKey: "rejection_safety_concern",
    descriptionKey: "rejection_safety_concern_desc",
  },
  other: {
    translationKey: "rejection_other",
    descriptionKey: "rejection_other_desc",
  },
} as const;

export type TaskRejectionReason = keyof typeof TASK_REJECTION_REASONS;

export const WORKER_ROLES = {
  worker: {
    translationKey: "role_worker",
    descriptionKey: "role_worker_desc",
    permissions: ["view_assigned_tasks", "complete_tasks", "reject_tasks"],
  },
  supervisor: {
    translationKey: "role_supervisor",
    descriptionKey: "role_supervisor_desc",
    permissions: ["view_assigned_tasks", "complete_tasks", "reject_tasks", "assign_tasks", "view_reports"],
  },
  admin: {
    translationKey: "role_admin",
    descriptionKey: "role_admin_desc",
    permissions: ["view_assigned_tasks", "complete_tasks", "reject_tasks", "assign_tasks", "view_reports", "manage_workers", "system_config"],
  },
} as const;

export type WorkerRole = keyof typeof WORKER_ROLES;

export const NOTIFICATION_TYPES = {
  task_assigned: {
    translationKey: "notification_task_assigned",
    icon: "briefcase-outline" as const,
    color: "#0d9488", // teal-600
  },
  task_due_soon: {
    translationKey: "notification_task_due_soon",
    icon: "alarm-outline" as const,
    color: "#f97316", // orange-500
  },
  task_overdue: {
    translationKey: "notification_task_overdue",
    icon: "alert-circle-outline" as const,
    color: "#dc2626", // red-600
  },
  task_completed: {
    translationKey: "notification_task_completed",
    icon: "checkmark-circle-outline" as const,
    color: "#22c55e", // green-500
  },
  admin_message: {
    translationKey: "notification_admin_message",
    icon: "mail-outline" as const,
    color: "#6366f1", // indigo-500
  },
  priority_changed: {
    translationKey: "notification_priority_changed",
    icon: "trending-up-outline" as const,
    color: "#eab308", // yellow-500
  },
} as const;

export type NotificationType = keyof typeof NOTIFICATION_TYPES;

// App configuration constants
export const APP_CONFIG = {
  maxPhotosPerTask: 5,
  maxPhotoSize: 10 * 1024 * 1024, // 10MB
  taskCompletionTimeout: 24 * 60 * 60 * 1000, // 24 hours
  offlineSyncInterval: 5 * 60 * 1000, // 5 minutes
  locationAccuracyThreshold: 50, // meters
  otpLength: 6,
  otpExpiryTime: 5 * 60 * 1000, // 5 minutes
  maxRetryAttempts: 3,
  IMAGE_QUALITY: 0.8, // JPEG quality for image compression
} as const;

// Worker performance metrics
export const PERFORMANCE_METRICS = {
  responseTimeTarget: 2 * 60 * 60 * 1000, // 2 hours
  completionRateTarget: 0.95, // 95%
  qualityScoreTarget: 4.5, // out of 5
  monthlyTaskTarget: 50,
} as const;

export const PRIORITY_LEVELS: Record<
  Priority,
  {
    translationKey: string;
    descriptionKey: string;
    icon: keyof typeof Ionicons.glyphMap;
    color: string;
  }
> = {
  Low: {
    translationKey: "priority_Low_label",
    descriptionKey: "priority_Low_desc",
    icon: "chevron-down-circle-outline",
    color: "#22c55e",
  },
  Medium: {
    translationKey: "priority_Medium_label",
    descriptionKey: "priority_Medium_desc",
    icon: "remove-circle-outline",
    color: "#eab308",
  },
  High: {
    translationKey: "priority_High_label",
    descriptionKey: "priority_High_desc",
    icon: "chevron-up-circle-outline",
    color: "#f97316",
  },
  Critical: {
    translationKey: "priority_Critical_label",
    descriptionKey: "priority_Critical_desc",
    icon: "alert-circle-outline",
    color: "#dc2626",
  },
};

type QuickTemplate = {
  translationKey: {
    title: string;
    description: string;
  };
  category: {
    main: ReportMainCategory;
    sub: string;
  };
  priority: Priority;
};

export const QUICK_TEMPLATES: Record<string, QuickTemplate> = {
  pothole: {
    translationKey: {
      title: "template_pothole_title",
      description: "template_pothole_desc",
    },
    category: { main: "publicWorks", sub: "potholes" },
    priority: "Medium",
  },
  streetlight: {
    translationKey: {
      title: "template_streetlight_title",
      description: "template_streetlight_desc",
    },
    category: { main: "publicWorks", sub: "street_lighting" },
    priority: "Low",
  },
  graffiti: {
    translationKey: {
      title: "template_graffiti_title",
      description: "template_graffiti_desc",
    },
    category: { main: "publicSafety", sub: "graffiti" },
    priority: "Medium",
  },
  waterLeak: {
    translationKey: {
      title: "template_waterLeak_title",
      description: "template_waterLeak_desc",
    },
    category: { main: "utilities", sub: "water_leak" },
    priority: "High",
  },
};