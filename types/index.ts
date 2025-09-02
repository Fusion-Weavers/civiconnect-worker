// Core data models for the Civic Issue Reporting App

export interface User {
  id: string;
  email?: string;
  phone?: string;
  name: string;
  avatar?: string;
  location?: {
    latitude: number;
    longitude: number;
    address: string;
  };
  preferences: {
    notifications: boolean;
    locationSharing: boolean;
    anonymousReporting: boolean;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface Report {
  id: string;
  userId?: string; // Optional for guest reports
  title: string;
  description: string;
  category: {
    main: string;
    sub: string;
  };
  priority: "low" | "medium" | "high" | "emergency";
  status:
    | "submitted"
    | "under_review"
    | "assigned"
    | "in_progress"
    | "resolved";
  location: {
    latitude: number;
    longitude: number;
    address: string;
    isAnonymized: boolean;
  };
  images: string[];
  voiceNote?: string;
  assignedDepartment?: string;
  supportCount: number;
  supportedBy: string[];
  createdAt: Date;
  updatedAt: Date;
  resolvedAt?: Date;
}

export interface Comment {
  id: string;
  reportId: string;
  userId: string;
  content: string;
  isOfficial: boolean; // From municipal authority
  createdAt: Date;
}

export interface Notification {
  id: string;
  userId: string;
  type: "status_update" | "nearby_issue" | "resolution" | "message";
  title: string;
  body: string;
  data: Record<string, any>;
  read: boolean;
  createdAt: Date;
}

// Additional utility types
export interface Location {
  latitude: number;
  longitude: number;
  address?: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  token?: string;
}

export interface AppState {
  isOnline: boolean;
  syncStatus: "idle" | "syncing" | "error";
  lastSyncTime?: Date;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

// Form validation types
export interface ValidationError {
  field: string;
  message: string;
}

export interface FormState<T> {
  data: T;
  errors: ValidationError[];
  isValid: boolean;
  isSubmitting: boolean;
}
