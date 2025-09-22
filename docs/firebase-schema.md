# Firebase Collections Structure - Worker App

## Overview

This document outlines the Firestore database schema for the Worker App conversion. The schema extends the existing citizen reporting app structure to support worker task management while maintaining backward compatibility.

## Collection Structure

### 1. Users Collection (`/users/{userId}`)

**Extended User Document Structure:**

```typescript
interface User {
  // Existing fields (backward compatible)
  id: string;
  name: string;
  email?: string;
  phone?: string;
  role: 'worker' | 'citizen' | 'admin';  // Extended enum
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

  // New worker-specific fields
  workerProfile?: WorkerProfile;
}

interface WorkerProfile {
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

interface WorkerPerformanceMetrics {
  totalTasksCompleted: number;
  averageResponseTime: number; // in milliseconds
  averageCompletionTime: number; // in milliseconds
  qualityScore: number; // 1-5 scale
  completionRate: number; // percentage
  monthlyStats: MonthlyPerformanceStats[];
}

interface MonthlyPerformanceStats {
  month: string; // YYYY-MM format
  tasksCompleted: number;
  averageResponseTime: number;
  averageCompletionTime: number;
  qualityScore: number;
}
```

**Migration Notes:**
- Existing citizen users retain `role: 'citizen'`
- Worker users have `role: 'worker'` and `workerProfile` object
- Admin users have `role: 'admin'`
- Backward compatibility maintained for existing user documents

### 2. Reports Collection (`/reports/{reportId}`)

**Extended Report Document Structure:**

```typescript
interface IssueReport {
  // Existing fields (backward compatible)
  id: string;
  title: string;
  description: string;
  category: {
    main: ReportMainCategory;
    sub?: string;
  };
  status: "Reported" | "In Progress" | "Resolved" | "Closed" | TaskStatus;
  priority: "Low" | "Medium" | "High" | "Critical";
  reporter: {
    isAnonymized: boolean;
    name?: string;
    contact?: string;
    userId?: string;
  };
  location: {
    address: string;
    lat: number;
    lng: number;
  };
  images: string[];
  createdAt: string;
  updatedAt: string;
  comments: Comment[];
  internalNotes: Note[];
  eventLog: EventLog[];

  // New worker assignment fields
  assignedTo?: {
    workerId: string;
    departmentId: string;
    assignedAt: Date;
    assignedBy: string;
    priority: "Low" | "Medium" | "High" | "Critical";
    dueDate?: Date;
    status: TaskStatus;
    actualStartTime?: Date;
    actualCompletionTime?: Date;
  };

  // New completion fields
  completedBy?: {
    workerId: string;
    completedAt: Date;
    completionNotes?: string;
    photos?: TaskPhoto[];
    qualityRating?: number;
  };

  // New rejection fields
  rejectedBy?: {
    workerId: string;
    rejectedAt: Date;
    reason: TaskRejectionReason;
    rejectionNotes: string;
    photos?: TaskPhoto[];
  };
}

interface TaskPhoto {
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
```

**Migration Notes:**
- Existing reports without worker fields remain functional
- New reports can include worker assignment data
- Status field extended to include TaskStatus values
- Backward compatibility maintained for existing report documents

### 3. Worker Subcollections

#### 3.1 Assignments Subcollection (`/users/{userId}/assignments/{taskId}`)

**Purpose:** Track all tasks assigned to a specific worker

```typescript
interface WorkerAssignment {
  taskId: string;
  assignedAt: Timestamp;
  status: TaskStatus;
  priority: "Low" | "Medium" | "High" | "Critical";
  dueDate?: Timestamp;
  completedAt?: Timestamp;
  rejectedAt?: Timestamp;
  rejectionReason?: TaskRejectionReason;
  rejectionNotes?: string;
  notes?: string; // Assignment notes from supervisor
  completionNotes?: string; // Worker's completion notes
}
```

**Usage:**
- Quick lookup of all tasks for a worker
- Performance analytics and reporting
- Task history and audit trail

#### 3.2 Analytics Subcollection (`/users/{userId}/analytics/{period}`)

**Purpose:** Store detailed performance analytics for workers

```typescript
interface WorkerAnalytics {
  period: string; // YYYY-MM for monthly, YYYY-MM-DD for daily
  type: 'monthly' | 'weekly' | 'daily';

  // Task metrics
  tasksAssigned: number;
  tasksCompleted: number;
  tasksRejected: number;
  tasksPending: number;
  tasksOverdue: number;

  // Performance metrics
  averageResponseTime: number; // milliseconds
  averageCompletionTime: number; // milliseconds
  completionRate: number; // percentage
  qualityScore: number; // 1-5 scale

  // Category breakdown
  categoryPerformance: {
    [category: string]: {
      assigned: number;
      completed: number;
      averageTime: number;
    };
  };

  // Time tracking
  totalActiveTime: number; // milliseconds
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

### 4. Comments Subcollection (`/reports/{reportId}/comments/{commentId}`)

**Existing Structure (Enhanced for Workers):**

```typescript
interface Comment {
  id: string;
  userId: string;
  userRole: 'worker' | 'citizen' | 'admin';  // New field
  comment: string;
  createdAt: string;
  isInternal?: boolean;  // New field for worker-only comments
}
```

**Migration Notes:**
- Added `userRole` field to identify comment author type
- Added `isInternal` flag for worker-only discussions
- Backward compatibility maintained

### 5. Notifications Collection (`/users/{userId}/notifications/{notificationId}`)

**Enhanced for Worker Notifications:**

```typescript
interface Notification {
  id: string;
  type: 'task_assigned' | 'task_due_soon' | 'task_overdue' | 'task_completed' | 'task_rejected' | 'admin_message' | 'system_update';
  title: string;
  message: string;
  data?: {
    taskId?: string;
    reportId?: string;
    priority?: string;
    dueDate?: string;
  };
  read: boolean;
  createdAt: Timestamp;
  priority: 'low' | 'medium' | 'high' | 'urgent';
}
```

## Security Rules

### Firestore Security Rules Structure

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Users collection
    match /users/{userId} {
      // Users can read/write their own profile
      allow read, write: if request.auth != null && request.auth.uid == userId;

      // Workers can read other worker profiles (for team coordination)
      allow read: if request.auth != null &&
                     get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'worker' &&
                     get(/databases/$(database)/documents/users/$(userId)).data.role == 'worker';

      // Admins have full access
      allow read, write: if request.auth != null &&
                           get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }

    // Worker assignments subcollection
    match /users/{userId}/assignments/{taskId} {
      // Workers can read/write their own assignments
      allow read, write: if request.auth != null && request.auth.uid == userId;

      // Supervisors can read assignments of workers they supervise
      allow read: if request.auth != null &&
                     get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'worker' &&
                     get(/databases/$(database)/documents/users/$(request.auth.uid)).data.workerProfile.supervisorId == userId;

      // Admins have full access
      allow read, write: if request.auth != null &&
                           get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }

    // Reports collection
    match /reports/{reportId} {
      // Citizens can create reports
      allow create: if request.auth != null &&
                       get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'citizen';

      // Citizens can read their own reports
      allow read: if request.auth != null &&
                     (get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'citizen' &&
                      resource.data.reporter.userId == request.auth.uid);

      // Workers can read/write assigned reports
      allow read, write: if request.auth != null &&
                           get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'worker' &&
                           resource.data.assignedTo.workerId == request.auth.uid;

      // Admins have full access
      allow read, write: if request.auth != null &&
                           get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';

      // Public read access for basic report info (for coordination)
      allow read: if request.auth == null && resource.data.status in ['Reported', 'In Progress'];
    }

    // Comments subcollection
    match /reports/{reportId}/comments/{commentId} {
      // Citizens can read all comments on their reports
      allow read: if request.auth != null &&
                     get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'citizen' &&
                     get(/databases/$(database)/documents/reports/$(reportId)).data.reporter.userId == request.auth.uid;

      // Citizens can create comments on their reports
      allow create: if request.auth != null &&
                       get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'citizen' &&
                       get(/databases/$(database)/documents/reports/$(reportId)).data.reporter.userId == request.auth.uid;

      // Workers can read/write comments on assigned reports
      allow read, write: if request.auth != null &&
                           get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'worker' &&
                           get(/databases/$(database)/documents/reports/$(reportId)).data.assignedTo.workerId == request.auth.uid;

      // Internal comments are worker-only
      allow read, write: if request.auth != null &&
                           get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'worker' &&
                           (!resource.data.isInternal ||
                            get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'worker');

      // Admins have full access
      allow read, write: if request.auth != null &&
                           get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }

    // Notifications subcollection
    match /users/{userId}/notifications/{notificationId} {
      // Users can read/write their own notifications
      allow read, write: if request.auth != null && request.auth.uid == userId;

      // Admins can read all notifications
      allow read: if request.auth != null &&
                     get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
  }
}
```

## Indexes Required

### Composite Indexes for Efficient Queries

1. **Users by Role and Department:**
   ```
   Collection: users
   Fields: role (ASC), workerProfile.department (ASC)
   ```

2. **Reports by Assignment Status:**
   ```
   Collection: reports
   Fields: assignedTo.workerId (ASC), assignedTo.status (ASC), assignedTo.assignedAt (DESC)
   ```

3. **Reports by Location (existing):**
   ```
   Collection: reports
   Fields: location.lat (ASC), location.lng (ASC)
   ```

4. **Worker Assignments by Status:**
   ```
   Collection: users/{userId}/assignments
   Fields: status (ASC), assignedAt (DESC)
   ```

5. **Comments by Report and Date:**
   ```
   Collection: reports/{reportId}/comments
   Fields: createdAt (DESC)
   ```

## Migration Strategy

### Phase 1: Schema Extension (Non-Breaking)
1. Deploy new security rules that maintain existing access patterns
2. Add new fields to existing collections without removing old ones
3. Update application code to use new fields while maintaining backward compatibility

### Phase 2: Data Migration
1. Run migration scripts to populate worker profiles for existing users
2. Update existing reports with default assignment structures
3. Migrate existing comments to include user role information

### Phase 3: Feature Activation
1. Enable worker-specific features in the application
2. Update client applications to use new schema features
3. Monitor performance and adjust indexes as needed

## Backward Compatibility

### Existing Citizen App Compatibility
- Citizen users continue to work with existing schema
- Report creation and viewing remain functional
- Existing security rules maintain citizen access patterns
- No breaking changes to existing API contracts

### Gradual Migration Path
- Worker features can be enabled per user/department
- Mixed environment support during transition
- Rollback capability if issues arise

## Performance Considerations

### Query Optimization
- Use composite indexes for common query patterns
- Implement pagination for large result sets
- Cache frequently accessed data in application layer

### Real-time Updates
- Use Firestore real-time listeners judiciously
- Implement connection pooling for multiple listeners
- Consider offline data synchronization patterns

### Scaling Considerations
- Plan for increased write load from task operations
- Monitor read/write quotas and optimize accordingly
- Consider data archiving strategies for old reports

## Monitoring and Maintenance

### Key Metrics to Monitor
- Query performance and latency
- Index usage and efficiency
- Security rule evaluation time
- Data consistency across collections

### Backup and Recovery
- Implement regular automated backups
- Test restoration procedures
- Document disaster recovery procedures

This schema provides a solid foundation for the worker app while maintaining backward compatibility with the existing citizen reporting system.