# CiviConnect Admin Platform - Development Prompt

## Project Overview

Create a comprehensive multi-level web-based administrative platform for managing civic operations across state and district levels. This platform complements the existing **CiviConnect Worker** mobile app and provides complete administrative capabilities for State Admins and District Officers to manage the entire civic workforce hierarchy.

### **Administrative Hierarchy**
1. **State Admin** (one per state) - Oversees all district officers and state-wide operations
2. **District Officer** (one per district) - Manages workers and issues within their district
3. **Workers** (managed via mobile app) - Field workers who complete assigned tasks

## System Architecture

### **Integration with Existing Mobile App**
The platform must integrate seamlessly with the existing CiviConnect Worker mobile app Firebase schema and extend it for multi-level administration:

```typescript
// Extended User Types for Administrative Hierarchy
interface User {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  role: 'worker' | 'citizen' | 'district_officer' | 'state_admin';
  workerProfile?: WorkerProfile;
  adminProfile?: AdminProfile;
  location?: Location;
  preferences: UserPreferences;
  createdAt: Date;
  updatedAt: Date;
}

// New Administrative Profile Interface
interface AdminProfile {
  employeeId: string;
  department: string;
  position: string;
  level: 'state' | 'district';
  stateId?: string;  // For state admins
  districtId?: string;  // For district officers
  managedDistricts?: string[];  // For state admins
  managedDepartments?: string[];
  supervisorId?: string;
  permissions: AdminPermission[];
  isVerified: boolean;
  verificationDate?: Date;
  accessLevel: 'view' | 'manage' | 'admin' | 'super_admin';
}

// State and District Management
interface State {
  id: string;
  name: string;
  code: string;  // State code (e.g., 'CA', 'TX')
  adminId: string;  // State admin user ID
  districts: District[];
  totalWorkers: number;
  totalIssues: number;
  performanceMetrics: StatePerformanceMetrics;
  createdAt: Date;
  updatedAt: Date;
}

interface District {
  id: string;
  name: string;
  code: string;  // District code
  stateId: string;
  officerId: string;  // District officer user ID
  boundaries: GeoLocation[];
  departments: Department[];
  workers: string[];  // Worker IDs
  totalWorkers: number;
  totalIssues: number;
  performanceMetrics: DistrictPerformanceMetrics;
  createdAt: Date;
  updatedAt: Date;
}

interface Department {
  id: string;
  name: string;
  type: 'publicWorks' | 'utilities' | 'parksAndRec' | 'publicSafety' | 'codeEnforcement';
  districtId: string;
  headId?: string;  // Department head user ID
  workers: string[];  // Worker IDs
  capabilities: string[];
}

// Extended existing interfaces
interface WorkerProfile {
  employeeId: string;
  department: string;
  position: string;
  isVerified: boolean;
  verificationDate?: Date;
  assignedArea?: string;
  phone: string;
  supervisorId?: string;
  districtId: string;  // Added district association
  stateId: string;     // Added state association
  performanceMetrics?: WorkerPerformanceMetrics;
  skills?: string[];
  certifications?: WorkerCertification[];
  emergencyContact?: EmergencyContact;
}

interface IssueReport {
  id: string;
  title: string;
  description: string;
  category: { main: string; sub?: string };
  status: "Reported" | "Assigned" | "In Progress" | "Completed" | "Verified" | "Closed" | "Rejected";
  priority: "Low" | "Medium" | "High" | "Critical";
  reporter: ReporterInfo;
  location: Location;
  images: string[];
  
  // Administrative tracking
  districtId: string;
  stateId: string;
  assignedTo?: TaskAssignment;
  completedBy?: TaskCompletion;
  verifiedBy?: TaskVerification;  // New verification step
  rejectedBy?: TaskRejection;
  escalatedTo?: EscalationInfo;   // State-level escalation
  
  createdAt: string;
  updatedAt: string;
  comments: Comment[];
  internalNotes: Note[];
  eventLog: EventLog[];
}

interface TaskVerification {
  verifiedBy: string;  // District officer or state admin ID
  verifiedAt: Date;
  verificationStatus: 'approved' | 'rejected' | 'needs_rework';
  qualityRating: number;  // 1-5 scale
  verificationNotes: string;
  verificationPhotos?: string[];
}

interface EscalationInfo {
  escalatedBy: string;  // District officer ID
  escalatedTo: string;  // State admin ID
  escalatedAt: Date;
  reason: string;
  priority: "High" | "Critical";
  status: 'pending' | 'acknowledged' | 'resolved';
}
```

## Core Features & Pages

### **Role-Based Access & Authentication**

#### **Multi-Level Authentication System** (`/login`)
```typescript
interface LoginCredentials {
  email: string;
  password: string;
  role: 'state_admin' | 'district_officer';
}

interface AuthResponse {
  user: User;
  token: string;
  permissions: Permission[];
  accessLevel: 'state' | 'district';
  managedAreas: string[];  // State IDs or District IDs
}
```

- **State Admin Login**: Access to entire state operations
- **District Officer Login**: Access to specific district operations
- **Role-based dashboard redirection**
- **Multi-factor authentication for admins**

---

## **STATE ADMIN FEATURES**

### 1. **State Admin Dashboard** (`/state/dashboard`)

#### **State-Level Overview**
- **Key State Metrics**:
  - Total Districts in State
  - Total District Officers
  - Total Workers Across State
  - Active Issues State-wide
  - Resolution Rate by District
  - Average Response Time by District
  - Top Performing Districts
  - Districts Needing Attention

- **Visual Components**:
  - State map with district boundaries and performance heat map
  - District performance comparison charts
  - State-wide issue resolution trends
  - Resource allocation visualization
  - Emergency/critical issue alerts across state

- **District Monitoring Panel**:
  - Real-time district officer activity
  - Issues escalated to state level
  - Cross-district resource sharing opportunities
  - Performance ranking leaderboard

### 2. **District Officer Management** (`/state/officers`)

#### 2.1 **District Officers Directory** (`/state/officers`)
- **Officer Overview Cards**:
  ```typescript
  interface DistrictOfficerCard {
    name: string;
    districtId: string;
    districtName: string;
    employeeId: string;
    email: string;
    phone: string;
    status: 'active' | 'offline' | 'on_leave' | 'suspended';
    totalWorkers: number;
    activeIssues: number;
    completedToday: number;
    performanceScore: number;
    lastLogin: Date;
    joinDate: Date;
  }
  ```

- **Management Actions**:
  - Add new district officers
  - Edit officer profiles and permissions
  - Suspend/activate officers
  - Transfer officers between districts
  - Generate officer performance reports

#### 2.2 **District Officer Performance** (`/state/officers/[id]`)
- **Detailed Officer Profile**:
  - Personal and professional information
  - District assignment history
  - Performance metrics over time
  - Managed workers and their performance
  - Issue resolution statistics
  - Citizens feedback scores

- **Performance Analytics**:
  - Monthly performance trends
  - Comparison with other officers
  - Task completion rates
  - Response time analysis
  - Worker management effectiveness

### 3. **State-Wide Issue Monitoring** (`/state/issues`)

#### 3.1 **Issues Overview** (`/state/issues`)
- **State Issue Dashboard**:
  - Real-time feed of all issues across state
  - Filter by district, priority, category, status
  - Issues escalated to state level
  - Cross-district trending problems
  - Resource allocation recommendations

- **Issue Categories Analysis**:
  - Most common issue types by district
  - Seasonal pattern analysis
  - Resource requirement forecasting
  - Success rate by category and district

#### 3.2 **Escalated Issues** (`/state/issues/escalated`)
- **State-Level Intervention Required**:
  - Issues escalated by district officers
  - Cross-district coordination needed
  - High-priority unresolved issues
  - Resource shortage reports
  - Emergency response coordination

### 4. **State-Wide Analytics** (`/state/analytics`)

#### 4.1 **Performance Analytics** (`/state/analytics/performance`)
- **State Performance Metrics**:
  - Overall state performance scorecard
  - District-wise performance comparison
  - Officer effectiveness rankings
  - Worker productivity analysis across state
  - Citizen satisfaction by district

- **Trend Analysis**:
  - Year-over-year improvement metrics
  - Seasonal performance patterns
  - Resource utilization efficiency
  - Cost per issue resolution by district

#### 4.2 **Resource Management** (`/state/analytics/resources`)
- **Resource Allocation Dashboard**:
  - Worker distribution across districts
  - Equipment and resource tracking
  - Budget allocation and utilization
  - Inter-district resource sharing
  - Capacity planning recommendations

### 5. **State Configuration** (`/state/settings`)

#### 5.1 **District Management** (`/state/settings/districts`)
- **District Configuration**:
  - Add/edit/merge districts
  - Boundary management and updates
  - Officer assignment and transfers
  - Resource allocation per district
  - Performance targets setting

#### 5.2 **State Policies** (`/state/settings/policies`)
- **Policy Management**:
  - SLA definitions for different issue types
  - Escalation rules and timelines
  - Quality standards and verification criteria
  - Performance targets and KPIs
  - Compliance and audit requirements

---

## **DISTRICT OFFICER FEATURES**

### 1. **District Officer Dashboard** (`/district/dashboard`)
- **District-Level Metrics**:
  - Total Workers in District
  - Active Tasks in District
  - Pending Tasks
  - Completed Today
  - Average Response Time
  - Worker Utilization Rate
  - Citizens Satisfaction Score
  - Issue Resolution Rate

- **Visual Components**:
  - District map showing worker locations and active tasks
  - Task completion trends (daily/weekly/monthly charts)
  - Priority distribution pie chart
  - Department performance comparison within district
  - Real-time worker status indicators

- **Quick Actions**:
  - Assign New Task
  - View Urgent Issues
  - Worker Check-in Status
  - Emergency Alerts
  - Escalate to State Admin
  - Generate Daily Report

### 2. **Worker Management** (`/district/workers`)

#### 2.1 **Worker Directory** (`/district/workers`)
- **Data Table Features**:
  - Search and filter by department, skills, availability
  - Sort by performance metrics, completion rate
  - Bulk actions (assign tasks, send notifications)
  - Export worker reports to share with state admin

- **Worker Card Display**:
  ```typescript
  interface WorkerCard {
    name: string;
    employeeId: string;
    department: string;
    position: string;
    avatar?: string;
    status: 'active' | 'offline' | 'on-task' | 'break';
    currentLocation?: Location;
    activeTasks: number;
    completionRate: number;
    qualityScore: number;
    lastActive: Date;
    districtRanking: number;  // Ranking within district
  }
  ```

#### 2.2 **Worker Profile** (`/district/workers/[id]`)
- **Personal Information**:
  - Basic details and contact info
  - Emergency contact
  - Skills and certifications
  - Assigned area/zone within district

- **Performance Dashboard**:
  - Task completion statistics
  - Response time analytics
  - Quality ratings over time
  - Monthly performance trends
  - Comparison with district average

- **Task History**:
  - Completed tasks with ratings
  - Rejected tasks with reasons
  - Current assignments
  - Time tracking details

- **Actions**:
  - Edit worker profile
  - Assign specific tasks
  - Send direct messages
  - Update verification status
  - Generate performance report
  - Recommend for state recognition

#### 2.3 **Add/Edit Worker** (`/district/workers/add`, `/district/workers/[id]/edit`)
- **Form Fields**:
  - Personal information
  - Department and role assignment within district
  - Skills and certifications
  - Emergency contacts
  - Initial area assignment within district

### 3. **Task Management** (`/district/tasks`)

#### 3.1 **Task Overview** (`/district/tasks`)
- **Task Board (Kanban Style)**:
  - Columns: Reported → Assigned → In Progress → Completed → Verified → Closed
  - Drag-and-drop task assignment
  - Color-coded by priority
  - Real-time updates
  - Escalation indicators for state-level issues

- **Filtering & Search**:
  - By status, priority, category, assigned worker
  - Date range selection
  - Location-based filtering within district
  - Advanced search with multiple criteria

#### 3.2 **Task Assignment** (`/district/tasks/assign`)
- **Intelligent Assignment System**:
  - Worker availability checker within district
  - Skill-based matching
  - Location proximity analysis within district
  - Workload balancing suggestions
  - Bulk assignment capabilities

- **Assignment Form**:
  ```typescript
  interface TaskAssignmentForm {
    taskIds: string[];
    workerId: string;
    priority: Priority;
    dueDate?: Date;
    estimatedDuration?: number;
    requiredSkills?: string[];
    notes?: string;
    notifyWorker: boolean;
    escalateIfNeeded: boolean;  // Auto-escalate to state if complex
  }
  ```

#### 3.3 **Task Details** (`/district/tasks/[id]`)
- **Comprehensive Task View**:
  - Issue details and images
  - Reporter information (if not anonymous)
  - Location with street view integration
  - Assignment history and timeline
  - Worker updates and photos
  - Internal notes and comments

- **Task Actions**:
  - Reassign to different worker within district
  - Change priority level
  - Add internal notes
  - Communicate with reporter
  - Verify completion (approve/reject)
  - Mark as resolved/closed
  - Escalate to state admin if needed
  - Generate task report

#### 3.4 **Task Verification** (`/district/tasks/verification`)
- **Completion Verification Interface**:
  - Before/after photo comparison
  - Worker completion notes review
  - Quality assessment tools (1-5 rating)
  - Verification decision (approve/reject/needs rework)
  - Verification notes and feedback
  - Citizen notification upon verification

### 4. **Issue Reports Management** (`/district/reports`)

#### 4.1 **Incoming Reports** (`/district/reports/incoming`)
- **District-Specific Issues Dashboard**:
  - Real-time feed of new citizen reports in district
  - Quick preview with images
  - Category-based sorting
  - Urgency indicators
  - Batch processing tools

- **Quick Assignment Panel**:
  - Suggested worker matches within district
  - One-click assignment
  - Priority setting
  - Due date estimation
  - Option to escalate complex issues to state

#### 4.2 **Report Verification** (`/district/reports/verification`)
- **Completed Task Review**:
  - Before/after photo comparison
  - Worker completion notes
  - Quality assessment tools
  - Citizen feedback integration
  - Verification workflow (approve/reject/rework)
  - Final closure and citizen notification

### 5. **Analytics & Reporting** (`/district/analytics`)

#### 5.1 **District Performance Analytics** (`/district/analytics/performance`)
- **District Performance Metrics**:
  - Individual and team statistics within district
  - Completion rate trends
  - Response time analysis
  - Quality score distributions
  - Productivity comparisons
  - Comparison with state averages

- **Performance Reports for State Admin**:
  - Monthly district performance summary
  - Worker performance highlights
  - Resource needs and recommendations
  - Success stories and challenges

#### 5.2 **Reports Generation** (`/district/analytics/reports`)
- **Custom Report Builder**:
  - Date range selection
  - Multi-parameter filtering
  - Export formats (PDF, Excel, CSV)
  - Scheduled report delivery to state admin
  - Template management
  - District-specific KPI tracking

### 6. **Communication Hub** (`/district/communication`)

#### 6.1 **Notifications Center** (`/district/communication/notifications`)
- **District Notification Management**:
  - Send announcements to district workers
  - Emergency alerts within district
  - Policy updates distribution
  - Task assignment notifications
  - Performance feedback delivery
  - Communication with state admin

#### 6.2 **Messaging System** (`/district/communication/messages`)
- **Communication Tools**:
  - Chat with individual workers in district
  - Group messaging by department
  - Broadcast messaging within district
  - Communication thread with state admin
  - File sharing capabilities
  - Message history and search

### 7. **Escalation Management** (`/district/escalation`)

#### 7.1 **Escalation Center** (`/district/escalation/center`)
- **State-Level Escalation Interface**:
  - Issues requiring state intervention
  - Complex cross-district problems
  - Resource shortage requests
  - Emergency response coordination
  - Policy clarification requests

- **Escalation Form**:
  ```typescript
  interface EscalationForm {
    issueId: string;
    escalationType: 'resource_shortage' | 'complex_issue' | 'emergency' | 'policy_clarification';
    priority: 'High' | 'Critical';
    description: string;
    supportingDocuments: string[];
    requestedAction: string;
    timeline: string;
    impactAssessment: string;
  }
  ```

### 8. **Settings & Configuration** (`/district/settings`)
#### 8.1 **District Settings** (`/district/settings/district`)
- **District Configuration**:
  - District boundary management
  - Department structure within district
  - Priority level definitions
  - SLA configurations for district
  - Local workflow rules

#### 8.2 **User Management** (`/district/settings/users`)
- **District User Management**:
  - Add/remove workers within district
  - Worker permission management
  - Department assignments
  - Access control settings for district workers
  - Worker verification and approval

---

## **SHARED PLATFORM FEATURES**

### **Cross-Level Communication System**
- **State ↔ District Communication**:
  - Direct messaging between state admin and district officers
  - Policy announcements from state level
  - Performance feedback and guidance
  - Resource allocation discussions
  - Emergency coordination protocols

### **Unified Notification System**
```typescript
interface PlatformNotification {
  id: string;
  type: 'task_assignment' | 'escalation' | 'performance_alert' | 'policy_update' | 'emergency';
  level: 'state' | 'district' | 'worker';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  title: string;
  body: string;
  actionRequired: boolean;
  actionUrl?: string;
  sender: {
    id: string;
    name: string;
    role: 'state_admin' | 'district_officer';
  };
  recipients: string[];  // User IDs
  readBy: string[];      // User IDs who have read
  createdAt: Date;
  expiresAt?: Date;
}
```
  - Multi-parameter filtering
  - Export formats (PDF, Excel, CSV)
  - Scheduled report delivery
  - Template management

### 7. **Communication Hub** (`/communication`)

#### 7.1 **Notifications Center** (`/communication/notifications`)
- **Notification Management**:
  - Send announcements to workers via eventlog
  - Emergency alerts system
  - Policy updates distribution
  - Task assignment notifications
  - Performance feedback delivery

#### 7.2 **Messaging System** (`/communication/messages`)
- **Direct Communication**:
  - Chat with individual workers
  - Group messaging by department
  - Broadcast messaging
  - File sharing capabilities
  - Message history and search

### 8. **Settings & Configuration** (`/settings`)

#### 8.1 **District Settings** (`/settings/district`)
- **District Configuration**:
  - Boundary management
  - Department structure
  - Priority level definitions
  - SLA configurations
  - Workflow rules

#### 8.2 **User Management** (`/settings/users`)
- **Admin User Management**:
  - Add/remove district officers
  - Permission management
  - Role assignments
  - Access control settings

## Real-time Features

### **WebSocket Integration**
```typescript
// Real-time updates
interface RealTimeUpdates {
  workerLocationUpdates: WorkerLocation[];
  taskStatusChanges: TaskStatusUpdate[];
  newIssueReports: IssueReport[];
  workerCheckIns: WorkerCheckIn[];
  emergencyAlerts: EmergencyAlert[];
}
```

### **Live Dashboard Updates**
- Worker status changes
- New task assignments
- Completion notifications
- Location tracking
- Performance metric updates



## Database Schema Extensions

### **New Collections for Website**
```typescript
// District Officers Collection
interface DistrictOfficerProfile {
  userId: string;
  districtId: string;
  permissions: string[];
  managedDepartments: string[];
  supervisionLevel: 'district' | 'department' | 'zone';
  accessLevel: 'view' | 'assign' | 'manage' | 'admin';
}

// Task Assignment Logs
interface AssignmentLog {
  id: string;
  taskId: string;
  workerId: string;
  assignedBy: string;
  assignedAt: Date;
  reason?: string;
  previousWorker?: string;
}

// Internal Notes
interface InternalNote {
  id: string;
  taskId: string;
  authorId: string;
  note: string;
  isPrivate: boolean;
  createdAt: Date;
  attachments?: string[];
}
```

## Security & Permissions

### **Role-Based Access Control**
```typescript
interface Permission {
  resource: 'workers' | 'tasks' | 'reports' | 'analytics';
  action: 'create' | 'read' | 'update' | 'delete' | 'assign';
  scope: 'own' | 'department' | 'district' | 'all';
}

// District Officer Permissions
const DISTRICT_OFFICER_PERMISSIONS: Permission[] = [
  { resource: 'workers', action: 'read', scope: 'district' },
  { resource: 'workers', action: 'update', scope: 'district' },
  { resource: 'tasks', action: 'create', scope: 'district' },
  { resource: 'tasks', action: 'assign', scope: 'district' },
  { resource: 'reports', action: 'read', scope: 'district' },
  { resource: 'analytics', action: 'read', scope: 'district' }
];
```



## Real-time Features

### **Multi-Level WebSocket Integration**
```typescript
// Real-time updates across all levels
interface PlatformRealTimeUpdates {
  // State Level Updates
  districtPerformanceUpdates: DistrictPerformanceUpdate[];
  stateWideAlerts: StateAlert[];
  officerStatusChanges: OfficerStatusUpdate[];
  
  // District Level Updates  
  workerLocationUpdates: WorkerLocation[];
  taskStatusChanges: TaskStatusUpdate[];
  newIssueReports: IssueReport[];
  workerCheckIns: WorkerCheckIn[];
  
  // Cross-Level Updates
  escalationAlerts: EscalationAlert[];
  emergencyNotifications: EmergencyAlert[];
  policyUpdates: PolicyUpdate[];
}

interface DistrictPerformanceUpdate {
  districtId: string;
  metrics: {
    activeIssues: number;
    completionRate: number;
    responseTime: number;
    workerUtilization: number;
  };
  timestamp: Date;
}

interface EscalationAlert {
  issueId: string;
  fromDistrict: string;
  toStateAdmin: string;
  escalationType: string;
  priority: 'High' | 'Critical';
  timestamp: Date;
}
```

### **Live Dashboard Updates**
- **State Level**: District performance changes, officer activity, escalated issues
- **District Level**: Worker status changes, task assignments, completion notifications
- **Cross-Level**: Emergency alerts, policy updates, resource allocation changes

## Extended Database Schema

### **New Collections for Multi-Level Platform**
```typescript
// States Collection
interface StateDocument {
  id: string;
  name: string;
  code: string;
  adminId: string;
  districts: string[];  // District IDs
  totalDistricts: number;
  totalWorkers: number;
  totalIssues: number;
  performanceMetrics: StatePerformanceMetrics;
  policies: StatePolicy[];
  budget: StateBudget;
  createdAt: Date;
  updatedAt: Date;
}

// Districts Collection  
interface DistrictDocument {
  id: string;
  name: string;
  code: string;
  stateId: string;
  officerId: string;
  boundaries: GeoPolygon;
  departments: Department[];
  workers: string[];  // Worker IDs
  performanceMetrics: DistrictPerformanceMetrics;
  budget: DistrictBudget;
  createdAt: Date;
  updatedAt: Date;
}

// Escalations Collection
interface EscalationDocument {
  id: string;
  issueId: string;
  escalatedBy: string;  // District officer ID
  escalatedTo: string;  // State admin ID
  escalationType: 'resource_shortage' | 'complex_issue' | 'emergency' | 'policy_clarification';
  status: 'pending' | 'acknowledged' | 'in_progress' | 'resolved' | 'closed';
  priority: 'High' | 'Critical';
  description: string;
  supportingDocuments: string[];
  resolution?: {
    resolvedBy: string;
    resolvedAt: Date;
    resolution: string;
    actionsTaken: string[];
  };
  createdAt: Date;
  updatedAt: Date;
}

// Performance Analytics Collection
interface PerformanceAnalytics {
  id: string;
  level: 'state' | 'district';
  entityId: string;  // State ID or District ID
  period: string;    // YYYY-MM format
  metrics: {
    issuesReceived: number;
    issuesResolved: number;
    issuesEscalated: number;
    averageResolutionTime: number;
    workerUtilization: number;
    citizenSatisfaction: number;
    budgetUtilization: number;
  };
  comparisons: {
    previousPeriod: number;
    stateAverage?: number;  // For districts
    topPerformer?: number;
  };
  createdAt: Date;
}
```

## Security & Permissions

### **Multi-Level Role-Based Access Control**
```typescript
interface ExtendedPermission {
  resource: 'states' | 'districts' | 'officers' | 'workers' | 'tasks' | 'reports' | 'analytics' | 'escalations';
  action: 'create' | 'read' | 'update' | 'delete' | 'assign' | 'verify' | 'escalate' | 'approve';
  scope: 'own' | 'department' | 'district' | 'state' | 'all';
  level: 'state' | 'district' | 'worker';
}

// State Admin Permissions
const STATE_ADMIN_PERMISSIONS: ExtendedPermission[] = [
  { resource: 'states', action: 'read', scope: 'own', level: 'state' },
  { resource: 'districts', action: 'read', scope: 'state', level: 'state' },
  { resource: 'districts', action: 'update', scope: 'state', level: 'state' },
  { resource: 'officers', action: 'read', scope: 'state', level: 'state' },
  { resource: 'officers', action: 'update', scope: 'state', level: 'state' },
  { resource: 'workers', action: 'read', scope: 'state', level: 'state' },
  { resource: 'tasks', action: 'read', scope: 'state', level: 'state' },
  { resource: 'reports', action: 'read', scope: 'state', level: 'state' },
  { resource: 'analytics', action: 'read', scope: 'state', level: 'state' },
  { resource: 'escalations', action: 'approve', scope: 'state', level: 'state' }
];

// District Officer Permissions  
const DISTRICT_OFFICER_PERMISSIONS: ExtendedPermission[] = [
  { resource: 'districts', action: 'read', scope: 'own', level: 'district' },
  { resource: 'workers', action: 'read', scope: 'district', level: 'district' },
  { resource: 'workers', action: 'update', scope: 'district', level: 'district' },
  { resource: 'tasks', action: 'create', scope: 'district', level: 'district' },
  { resource: 'tasks', action: 'assign', scope: 'district', level: 'district' },
  { resource: 'tasks', action: 'verify', scope: 'district', level: 'district' },
  { resource: 'reports', action: 'read', scope: 'district', level: 'district' },
  { resource: 'analytics', action: 'read', scope: 'district', level: 'district' },
  { resource: 'escalations', action: 'create', scope: 'district', level: 'district' }
];
```

## API Endpoints Design

### **Multi-Level RESTful API Structure**
```typescript
// State Admin APIs
GET    /api/state/dashboard              // State dashboard metrics
GET    /api/state/districts              // All districts in state
GET    /api/state/districts/:id          // Specific district details
PUT    /api/state/districts/:id          // Update district configuration
GET    /api/state/officers               // All district officers in state
PUT    /api/state/officers/:id           // Update officer profile
POST   /api/state/officers/:id/transfer  // Transfer officer
GET    /api/state/analytics              // State-wide analytics
GET    /api/state/escalations            // Escalated issues
PUT    /api/state/escalations/:id        // Resolve escalation

// District Officer APIs  
GET    /api/district/dashboard           // District dashboard metrics
GET    /api/district/workers             // Workers in district
POST   /api/district/workers             // Add new worker
PUT    /api/district/workers/:id         // Update worker
GET    /api/district/tasks               // District tasks
POST   /api/district/tasks/:id/assign    // Assign task
PUT    /api/district/tasks/:id/verify    // Verify completion
POST   /api/district/escalations         // Create escalation
GET    /api/district/analytics           // District analytics

// Cross-Level APIs
GET    /api/notifications                // Get notifications by level
POST   /api/notifications                // Send notification
GET    /api/reports/:id                  // Get report details
PUT    /api/reports/:id/status           // Update report status
```

## UI/UX Guidelines

### **Design System**
- **Color Palette**: Professional blues and greens with status colors
- **Typography**: Inter or similar clean sans-serif fonts
- **Icons**: Lucide or Heroicons for consistency
- **Spacing**: 8px grid system
- **Elevation**: Subtle shadows for depth

### **User Experience Principles**
1. **Efficiency**: Quick access to common actions at both levels
2. **Clarity**: Clear information hierarchy for state and district views
3. **Feedback**: Immediate response to user actions
4. **Accessibility**: WCAG 2.1 AA compliance
5. **Performance**: Fast loading and smooth interactions

### **Level-Specific Design Considerations**
- **State Admin Interface**: Focus on overview and comparison widgets
- **District Officer Interface**: Focus on task management and worker coordination
- **Consistent Navigation**: Similar layout patterns with level-appropriate content

## Development Phases

### **Phase 1: Core Infrastructure** (3-4 weeks)
- Multi-level authentication system
- Basic state and district dashboards  
- User management for both levels
- Database schema implementation
- Role-based access control

### **Phase 2: State Admin Features** (4-5 weeks)
- State-wide monitoring dashboard
- District officer management
- State-level analytics and reporting
- Policy management system
- Escalation handling interface

### **Phase 3: District Officer Features** (3-4 weeks)  
- District-specific dashboards
- Worker management within districts
- Task assignment and verification
- District analytics and reporting
- Escalation creation system

### **Phase 4: Integration & Real-time** (3-4 weeks)
- Real-time updates implementation
- Cross-level communication features
- Mobile app integration testing
- Performance optimization
- Advanced analytics implementation

### **Phase 5: Polish & Deployment** (2-3 weeks)
- UI/UX refinements
- Performance optimization
- Security auditing
- Documentation completion
- Deployment and monitoring setup

## Technical Considerations

### **Scalability Features**
- Multi-tenant architecture for different states
- Horizontal scaling for high-traffic districts
- Database sharding by geographic regions
- CDN integration for asset delivery
- Microservice architecture for independent scaling

### **Performance Optimization**
- Redis caching for frequently accessed data
- Database query optimization with proper indexing
- Image compression and lazy loading
- Real-time data throttling
- Background job processing for heavy operations

### **Monitoring & Analytics**
- Application performance monitoring
- User behavior analytics by role level
- Error tracking and logging
- Security monitoring and audit trails
- Business intelligence dashboards

## Integration Workflow Summary

### **Complete System Flow**
1. **Citizens** report issues through existing mobile/web app
2. **District Officers** receive issues in their district dashboard
3. **District Officers** assign tasks to workers via intelligent matching
4. **Workers** receive assignments on mobile app and complete tasks
5. **District Officers** verify completion with before/after photos
6. **Complex/Resource Issues** get escalated to State Admin
7. **State Admins** monitor district performance and resolve escalations
8. **Citizens** receive updates and can rate service quality

This comprehensive prompt provides everything needed to build a complete multi-level administrative platform that seamlessly integrates with your existing CiviConnect Worker mobile app while supporting both State Admin and District Officer hierarchical management.

### **Phase 3: Polish & Optimization** (2 weeks)
- Performance optimization
- UI/UX refinements
- Testing and bug fixes
- Documentation completion

## Technical Considerations

### **Performance Optimization**
- Implement pagination for large datasets
- Use React Query for caching and state management
- Optimize Firebase queries with proper indexing
- Implement image lazy loading and compression

### **Scalability Features**
- Modular component architecture
- Environment-based configuration
- Microservice-ready API design
- Database query optimization

### **Monitoring & Analytics**
- Application performance monitoring
- User behavior analytics
- Error tracking and logging
- Security monitoring

This prompt provides a comprehensive roadmap for building a District Officer Worker Management Website that perfectly complements your existing CiviConnect Worker mobile app while maintaining consistency in data structure and user experience.