// Core data models for the Civic Issue Reporting App

export interface User {
  id: string;
  email?: string;
  phone?: string;
  name: string;
  avatar?: string;
  role: 'worker' | 'citizen' | 'admin';
  workerProfile?: WorkerProfile;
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

export interface WorkerProfile {
  employeeId: string;
  department: string;
  position: string;
  isVerified: boolean;
  verificationDate?: Date;
  assignedArea?: string;
  phone: string; // Required for workers
  supervisorId?: string;
  performanceMetrics?: WorkerPerformanceMetrics;
  skills?: string[];
  certifications?: WorkerCertification[];
  emergencyContact?: {
    name: string;
    phone: string;
    relationship: string;
  };
}

export interface WorkerPerformanceMetrics {
  totalTasksCompleted: number;
  averageResponseTime: number; // in milliseconds
  averageCompletionTime: number; // in milliseconds
  qualityScore: number; // 1-5 scale
  completionRate: number; // percentage
  monthlyStats: MonthlyPerformanceStats[];
}

export interface MonthlyPerformanceStats {
  month: string; // YYYY-MM format
  tasksCompleted: number;
  averageResponseTime: number;
  averageCompletionTime: number;
  qualityScore: number;
}

export interface WorkerCertification {
  id: string;
  name: string;
  issuer: string;
  issueDate: Date;
  expiryDate?: Date;
  isActive: boolean;
}

export interface TaskAssignment {
  id: string;
  taskId: string;
  workerId: string;
  assignedBy: string; // admin/supervisor ID
  assignedAt: Date;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  status: TaskStatus;
  dueDate?: Date;
  notes?: string;
  location?: {
    latitude: number;
    longitude: number;
    address: string;
  };
  estimatedDuration?: number; // in minutes
  actualStartTime?: Date;
  actualCompletionTime?: Date;
  rejectionReason?: TaskRejectionReason;
  rejectionNotes?: string;
  photos?: TaskPhoto[];
  completionNotes?: string;
  qualityRating?: number; // 1-5 scale from supervisor
  qualityFeedback?: string;
}

export interface TaskPhoto {
  id: string;
  url: string;
  type: 'before' | 'during' | 'after' | 'evidence';
  uploadedAt: Date;
  uploadedBy: string;
  caption?: string;
  location?: {
    latitude: number;
    longitude: number;
  };
}

// Core data models for the Civic Issue Reporting App

import { REPORT_CATEGORIES, TaskRejectionReason, TaskStatus } from "../constants";

export type ReportMainCategory = keyof typeof REPORT_CATEGORIES;

export interface IssueReport {
  id: string;  // Firestore docId or generated
  title: string;
  description: string;

  category: {
    main: ReportMainCategory;   // e.g., "publicWorks", "utilities"
    sub?: string;   // e.g., "potholes", "water_leak"
  };

  status: "Reported" | "In Progress" | "Resolved" | "Closed" | TaskStatus; // Include worker task statuses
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

  // Worker assignment fields
  assignedTo?: {
    workerId: string;
    departmentId: string;
    assignedAt: Date;
    assignedBy: string;
    priority: "Low" | "Medium" | "High" | "Critical";
    dueDate?: Date;
    status: TaskStatus;
  };

  // Worker completion fields
  completedBy?: {
    workerId: string;
    completedAt: Date;
    completionNotes?: string;
    photos?: TaskPhoto[];
    qualityRating?: number;
  };

  // Worker rejection fields
  rejectedBy?: {
    workerId: string;
    rejectedAt: Date;
    reason: TaskRejectionReason;
    rejectionNotes: string;
    photos?: TaskPhoto[];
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
  type: "status_update" | "nearby_issue" | "resolution" | "message" | "task_assigned" | "task_due_soon" | "task_overdue" | "admin_message";
  title: string;
  body: string;
  data: Record<string, any>;
  read: boolean;
  createdAt: Date;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
}

// Worker-specific types
export interface WorkerDashboardStats {
  totalAssignedTasks: number;
  pendingTasks: number;
  activeTasks: number;
  completedTasks: number;
  rejectedTasks: number;
  overdueTasks: number;
  averageResponseTime: number;
  averageCompletionTime: number;
  completionRate: number;
  qualityScore: number;
}

export interface TaskCompletionForm {
  taskId: string;
  completionNotes: string;
  photos: TaskPhoto[];
  qualityRating?: number;
  additionalNotes?: string;
}

export interface TaskRejectionForm {
  taskId: string;
  reason: TaskRejectionReason;
  rejectionNotes: string;
  photos: TaskPhoto[];
}

export interface WorkerProfileUpdate {
  name?: string;
  phone?: string;
  avatar?: string;
  emergencyContact?: {
    name: string;
    phone: string;
    relationship: string;
  };
  skills?: string[];
  preferences?: {
    notifications: boolean;
    locationSharing: boolean;
  };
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
  isGuestMode?: boolean;
  token?: string;
  otpVerification?: {
    phoneNumber: string;
    verificationId: string;
    isVerifying: boolean;
  };
  workerVerification?: {
    isVerified: boolean;
    verificationStatus: 'pending' | 'approved' | 'rejected';
    rejectionReason?: string;
  };
}

export interface WorkerAuthState extends AuthState {
  user: User & { role: 'worker'; workerProfile: WorkerProfile };
  currentTask?: TaskAssignment;
  assignedTasks: TaskAssignment[];
  notifications: WorkerNotification[];
}

export interface WorkerNotification {
  id: string;
  type: 'task_assigned' | 'task_due_soon' | 'task_overdue' | 'task_completed' | 'admin_message' | 'priority_changed';
  title: string;
  body: string;
  data: Record<string, any>;
  read: boolean;
  createdAt: Date;
  priority: 'low' | 'medium' | 'high' | 'urgent';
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

export interface WorkerApiResponse<T> extends ApiResponse<T> {
  requiresOtpVerification?: boolean;
  verificationId?: string;
  workerStatus?: 'active' | 'suspended' | 'pending_verification';
}

export interface TaskApiResponse extends ApiResponse<TaskAssignment> {
  taskStatus: TaskStatus;
  canModify: boolean;
  assignedWorker?: string;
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
  code?: string;
}

export interface WorkerFormState<T> extends FormState<T> {
  requiresPhotoUpload?: boolean;
  photoValidationErrors?: ValidationError[];
  otpRequired?: boolean;
  otpVerified?: boolean;
}

export interface TaskCompletionValidation {
  hasRequiredPhotos: boolean;
  hasCompletionNotes: boolean;
  isWithinLocationThreshold: boolean;
  isWithinTimeLimit: boolean;
}

export interface FormState<T> {
  data: T;
  errors: ValidationError[];
  isValid: boolean;
  isSubmitting: boolean;
  validationState?: 'idle' | 'validating' | 'validated';
}
