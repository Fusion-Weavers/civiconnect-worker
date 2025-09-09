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

import { REPORT_CATEGORIES } from "../constants";

export type ReportMainCategory = keyof typeof REPORT_CATEGORIES;

export interface IssueReport {
  id: string;  // Firestore docId or generated
  title: string;
  description: string;

  category: {
    main: ReportMainCategory;   // e.g., "publicWorks", "utilities"
    sub?: string;   // e.g., "potholes", "water_leak"
  };

  status: "Reported" | "In Progress" | "Resolved" | "Closed";
  priority: "Low" | "Medium" | "High" | "Critical";

  reporter: {
    isAnonymized: boolean;
    name?: string;     // optional if anonymized
    contact?: string;  // email/phone
    userId?: string;   // Firebase Auth UID if available
  };

  location: {
    address: string;
    lat: number;
    lng: number;
  };

  images: string[]; // URLs or storage paths

  assignedTo?: {
    departmentId: string;
    officerId?: string;
  };

  createdAt: string; // ISO string (UTC)
  updatedAt: string; // ISO string (UTC)

  comments: Comment[];
  internalNotes: Note[];
  eventLog: EventLog[];
}

export interface Comment {
  id: string;
  userId: string;
  comment: string;
  createdAt: string; // ISO string
}

export interface Note {
  id: string;
  userId: string;
  note: string;
  createdAt: string;
}

export interface EventLog {
  id: string;
  timestamp: string; // ISO string
  description: string;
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
