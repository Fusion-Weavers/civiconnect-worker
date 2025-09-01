// App configuration constants

export const APP_CONFIG = {
  // API Configuration
  API_BASE_URL:
    process.env.EXPO_PUBLIC_API_URL || "https://api.civicreport.com",
  API_TIMEOUT: 10000, // 10 seconds

  // Database Configuration
  DB_NAME: "civic_app.db",
  DB_VERSION: 1,

  // Cache Configuration
  CACHE_DURATION: 5 * 60 * 1000, // 5 minutes
  MAX_CACHE_SIZE: 50 * 1024 * 1024, // 50MB

  // Image Configuration
  MAX_IMAGE_SIZE: 5 * 1024 * 1024, // 5MB
  MAX_IMAGES_PER_REPORT: 5,
  IMAGE_QUALITY: 0.8,

  // Location Configuration
  LOCATION_TIMEOUT: 15000, // 15 seconds
  LOCATION_ACCURACY: 100, // meters

  // Sync Configuration
  SYNC_INTERVAL: 30000, // 30 seconds
  MAX_RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000, // 1 second
};

// Report categories with hierarchical structure
export const REPORT_CATEGORIES = {
  roads: {
    label: "Roads & Transportation",
    icon: "car" as const,
    subcategories: {
      potholes: "Potholes",
      cracks: "Road Cracks",
      signage: "Traffic Signs",
      signals: "Traffic Lights",
      parking: "Parking Issues",
    },
  },
  streetlights: {
    label: "Street Lighting",
    icon: "bulb" as const,
    subcategories: {
      outage: "Light Not Working",
      dim: "Dim/Flickering Light",
      damaged: "Damaged Fixture",
      missing: "Missing Light",
    },
  },
  sanitation: {
    label: "Sanitation & Waste",
    icon: "trash" as const,
    subcategories: {
      overflow: "Overflowing Bins",
      collection: "Missed Collection",
      illegal: "Illegal Dumping",
      cleanup: "Area Needs Cleaning",
    },
  },
  water: {
    label: "Water & Drainage",
    icon: "water" as const,
    subcategories: {
      leak: "Water Leak",
      drainage: "Poor Drainage",
      flooding: "Flooding",
      quality: "Water Quality",
    },
  },
  parks: {
    label: "Parks & Recreation",
    icon: "leaf" as const,
    subcategories: {
      maintenance: "Needs Maintenance",
      equipment: "Broken Equipment",
      safety: "Safety Concerns",
      landscaping: "Landscaping Issues",
    },
  },
  other: {
    label: "Other Issues",
    icon: "ellipsis-horizontal" as const,
    subcategories: {
      noise: "Noise Complaints",
      safety: "Public Safety",
      accessibility: "Accessibility",
      general: "General Concerns",
    },
  },
};

// Priority levels with descriptions and icons
export const PRIORITY_LEVELS = {
  low: {
    label: "Low Priority",
    description: "Minor issues that can be addressed in routine maintenance",
    color: "#10b981",
    icon: "chevron-down" as const,
  },
  medium: {
    label: "Medium Priority",
    description: "Issues that need attention but are not urgent",
    color: "#f59e0b",
    icon: "remove" as const,
  },
  high: {
    label: "High Priority",
    description: "Important issues that need prompt attention",
    color: "#ef4444",
    icon: "chevron-up" as const,
  },
  emergency: {
    label: "Emergency",
    description: "Immediate safety hazards requiring urgent response",
    color: "#dc2626",
    icon: "warning" as const,
  },
};

// Status types
export const STATUS_TYPES = [
  { value: "submitted", label: "Submitted", color: "#6B7280" },
  { value: "under_review", label: "Under Review", color: "#3B82F6" },
  { value: "assigned", label: "Assigned", color: "#8B5CF6" },
  { value: "in_progress", label: "In Progress", color: "#F59E0B" },
  { value: "resolved", label: "Resolved", color: "#10B981" },
];

// Notification types
export const NOTIFICATION_TYPES = {
  STATUS_UPDATE: "status_update",
  NEARBY_ISSUE: "nearby_issue",
  RESOLUTION: "resolution",
  MESSAGE: "message",
};

// Storage keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: "@civic_app_token",
  USER_DATA: "@civic_app_user",
  USER_PREFERENCES: "@civic_app_preferences",
  DRAFT_REPORT: "@civic_app_draft_report",
  OFFLINE_REPORTS: "@civic_app_offline_reports",
  LAST_SYNC: "@civic_app_last_sync",
  ONBOARDING_COMPLETED: "@civic_app_onboarding",
} as const;

// Map configuration
export const MAP_CONFIG = {
  DEFAULT_REGION: {
    latitude: 28.6139, // New Delhi coordinates as default
    longitude: 77.209,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  },
  MARKER_CLUSTER_RADIUS: 50,
  MAX_ZOOM_LEVEL: 18,
  MIN_ZOOM_LEVEL: 10,
};

// Validation constants
export const VALIDATION_RULES = {
  MIN_NAME_LENGTH: 2,
  MAX_NAME_LENGTH: 50,
  MIN_DESCRIPTION_LENGTH: 10,
  MAX_DESCRIPTION_LENGTH: 1000,
  MIN_TITLE_LENGTH: 5,
  MAX_TITLE_LENGTH: 100,
  MIN_PASSWORD_LENGTH: 8,
  MAX_COMMENT_LENGTH: 500,
};

// Quick templates for common issues
export const QUICK_TEMPLATES = {
  pothole: {
    title: "Pothole Report",
    description:
      "There is a pothole on the road that needs repair. It poses a risk to vehicles and pedestrians.",
    category: { main: "roads", sub: "potholes" },
    priority: "medium" as const,
  },
  streetlight: {
    title: "Street Light Not Working",
    description:
      "The street light is not functioning, creating a safety hazard in the area.",
    category: { main: "streetlights", sub: "outage" },
    priority: "medium" as const,
  },
  trash: {
    title: "Overflowing Trash Bin",
    description: "The public trash bin is overflowing and needs to be emptied.",
    category: { main: "sanitation", sub: "overflow" },
    priority: "low" as const,
  },
  water_leak: {
    title: "Water Leak",
    description:
      "There is a water leak that needs immediate attention to prevent waste and damage.",
    category: { main: "water", sub: "leak" },
    priority: "high" as const,
  },
};

// Error messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR:
    "Network connection failed. Please check your internet connection.",
  LOCATION_ERROR:
    "Unable to get your location. Please enable location services.",
  CAMERA_ERROR: "Unable to access camera. Please check camera permissions.",
  UPLOAD_ERROR: "Failed to upload image. Please try again.",
  VALIDATION_ERROR: "Please check your input and try again.",
  GENERIC_ERROR: "Something went wrong. Please try again.",
  OFFLINE_ERROR:
    "You are offline. Changes will be synced when connection is restored.",
};
