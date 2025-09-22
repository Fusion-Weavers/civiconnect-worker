# Worker App Conversion Tasks

## Project Overview
Transform the existing civic citizen reporting application into a Worker application for civic workers to manage and complete assigned tasks. This conversion maintains the same codebase structure, styling system, Firebase configuration, and overall architecture while completely replacing citizen-specific functionality with worker-focused features.

**Goal: Convert citizen app to worker app with minimal structural changes but complete functionality replacement.**

---

## Phase 1: Configuration and Setup

### Task 1: Update Package Configuration
- [ ] **Update package.json**
  - Change `name` from "civic-report" to "civic-worker-app"
  - Update `displayName` to "Civic Worker App"
  - Update `description` to "Mobile app for civic workers to manage and complete assigned tasks"
  - Keep all existing dependencies and scripts
  - _Files: `package.json`_

- [ ] **Update app.json**
  - Change `name` from "civic-report" to "Civic Worker"
  - Change `slug` from "civic-report" to "civic-worker-app"
  - Update `scheme` from "civicreport" to "civicworker"
  - Update `package` from "com.anonymous.civicreport" to "com.anonymous.civicworker"
  - Add worker-specific description
  - _Files: `app.json`_

### Task 2: Update Constants and Configuration
- [ ] **Update constants/index.ts**
  - Review and update app-specific constants for worker context
  - Change any citizen-specific text constants to worker equivalents
  - Add worker-specific status enums and priorities
  - _Files: `constants/index.ts`_

---

## Phase 2: Authentication System Overhaul

### Task 3: Update Authentication Types and Context
- [ ] **Update types/index.ts**
  - Extend `User` interface to include:
    - `role: 'worker' | 'citizen' | 'admin'`
    - `workerProfile?: WorkerProfile`
    - Worker-specific fields
  - Create `WorkerProfile` interface with fields:
    - `employeeId: string`
    - `department: string`
    - `position: string`
    - `isVerified: boolean`
    - `verificationDate?: Date`
    - `assignedArea?: string`
    - `phone: string` (required for workers)
  - Add `TaskAssignment` interface
  - Add worker-specific status enums
  - _Files: `types/index.ts`_

- [ ] **Update contexts/AuthContext.tsx**
  - Extend authentication context for role-based access
  - Add worker-specific authentication states
  - Implement role detection logic
  - Add OTP verification states and methods
  - Update user session management for workers
  - _Files: `contexts/AuthContext.tsx`_

### Task 4: Replace Authentication Screens
- [ ] **Replace app/(auth)/login.tsx**
  - Change from email/password to mobile/password login
  - Update UI design for worker-specific login
  - Add OTP verification trigger
  - Remove citizen signup options and links
  - Keep existing styling patterns and components
  - Add worker-specific validation and error handling
  - _Files: `app/(auth)/login.tsx`_

- [ ] **Create app/(auth)/otp-verify.tsx**
  - Build OTP verification screen for workers
  - Implement 6-digit OTP input interface
  - Add resend OTP functionality
  - Integrate with Firebase Auth phone verification
  - Use existing styling patterns and form components
  - Add proper error handling and loading states
  - _Files: `app/(auth)/otp-verify.tsx` (NEW)_

- [ ] **Remove app/(auth)/register.tsx**
  - Delete citizen signup screen (workers are created by admin)
  - Update any navigation references to signup
  - Remove signup-related imports and routes
  - _Files: `app/(auth)/register.tsx` (DELETE)_

### Task 5: Update Authentication Services
- [ ] **Update lib/auth.ts**
  - Replace email/password authentication with mobile/password
  - Implement OTP verification service integration
  - Add worker role validation and verification
  - Update session management for worker-specific data
  - Keep existing error handling patterns
  - _Files: `lib/auth.ts`_

---

## Phase 3: Navigation and Layout Restructuring

### Task 6: Update Root Application Layout
- [ ] **Update app/_layout.tsx**
  - Modify initial route logic for worker authentication flow
  - Implement role-based routing (redirect to worker screens)
  - Update protected route logic for worker-specific screens
  - Keep existing layout structure and styling
  - _Files: `app/_layout.tsx`_

- [ ] **Update app/index.tsx**
  - Change initial screen logic for worker app
  - Add role detection and appropriate redirection
  - Update loading and authentication state handling
  - Maintain existing design patterns
  - _Files: `app/index.tsx`_

### Task 7: Transform Tab Navigation Structure
- [ ] **Update app/(tabs)/_layout.tsx**
  - Replace citizen tabs with worker-specific tabs:
    - "Home" → "Dashboard" (assigned tasks overview)
    - "Reports" → "Tasks" (task management)
    - "Notifications" → "Notifications" (worker notifications)
    - "Profile" → "Profile" (worker profile & analytics)
  - Update tab icons for worker context:
    - Dashboard: `briefcase-outline`
    - Tasks: `list-outline`
    - Notifications: `notifications-outline`
    - Profile: `person-outline`
  - Keep existing styling and navigation patterns
  - _Files: `app/(tabs)/_layout.tsx`_

### Task 8: Replace Tab Screen Content
- [ ] **Replace app/(tabs)/index.tsx (Dashboard)**
  - Transform from citizen home to worker dashboard
  - Display assigned tasks overview with priority indicators
  - Add quick actions for task management
  - Show performance summary widget
  - Implement task filtering by status (pending, active, completed)
  - Use existing card components and styling patterns
  - _Files: `app/(tabs)/index.tsx`_

- [ ] **Rename and replace app/(tabs)/reports.tsx → tasks.tsx**
  - Transform from issue reporting to task management screen
  - Show categorized tasks (pending, active, completed, rejected)
  - Implement search and filter functionality
  - Add task list with status-based organization
  - Create task action buttons and navigation
  - Use existing list components and styling
  - _Files: `app/(tabs)/reports.tsx` → `app/(tabs)/tasks.tsx`_

- [ ] **Update app/(tabs)/notifications.tsx**
  - Replace citizen notifications with worker notifications
  - Show task assignments, priority changes, admin messages
  - Implement real-time notification listeners
  - Add notification categorization and filtering
  - Use existing notification components and styling
  - _Files: `app/(tabs)/notifications.tsx`_

- [ ] **Replace app/(tabs)/profile.tsx**
  - Transform from citizen profile to worker profile
  - Add performance analytics and metrics display
  - Include task completion statistics and trends
  - Add worker-specific settings (password, notifications)
  - Show monthly performance comparisons
  - Keep existing profile layout and styling patterns
  - _Files: `app/(tabs)/profile.tsx`_

---

## Phase 4: Task Management System

### Task 9: Create Task Detail and Action Screens
- [ ] **Create app/task/[id].tsx**
  - Build detailed task view screen (similar to report detail pattern)
  - Display issue details, reporter information, location
  - Add worker-specific actions: start, complete, reject, call reporter
  - Implement SMS and call functionality using Expo Linking
  - Show task history and admin notes
  - Use existing detail screen styling and components
  - _Files: `app/task/[id].tsx` (NEW)_

- [ ] **Create app/task/complete.tsx**
  - Build task completion workflow screen
  - Implement required photo upload (before/after photos)
  - Add completion notes and description input
  - Create photo validation and compression
  - Add completion confirmation and submission
  - Use existing camera and upload components
  - _Files: `app/task/complete.tsx` (NEW)_

- [ ] **Create app/task/reject.tsx**
  - Build task rejection workflow screen
  - Add rejection reason selection dropdown
  - Implement mandatory photo upload requirement
  - Add explanation text input (required field)
  - Create admin notification for rejected tasks
  - Use existing form components and styling
  - _Files: `app/task/reject.tsx` (NEW)_

### Task 10: Replace Issue Management with Task Management
- [ ] **Rename and update stores/reportStore.ts → taskStore.ts**
  - Replace issue state management with task management
  - Update state structure for worker task operations
  - Add task assignment, completion, rejection states
  - Implement real-time task updates and synchronization
  - Keep existing Zustand patterns and structure
  - _Files: `stores/reportStore.ts` → `stores/taskStore.ts`_

- [ ] **Create stores/workerStore.ts**
  - Create worker-specific state management
  - Include worker profile, analytics, performance data
  - Add assignment history and task statistics
  - Implement offline task caching for worker operations
  - Follow existing store patterns and structure
  - _Files: `stores/workerStore.ts` (NEW)_

---

## Phase 5: Data Layer and Services

### Task 11: Update Database Services
- [ ] **Update lib/database.ts**
  - Extend existing Firebase services for worker collections
  - Add worker task operations (assign, complete, reject)
  - Implement real-time listeners for worker task updates
  - Update Firestore collection references for workers
  - Keep existing service architecture and error handling
  - _Files: `lib/database.ts`_

- [ ] **Rename and update lib services for tasks**
  - Review existing service files and update for worker context
  - Replace issue-related API calls with task operations
  - Add worker-specific analytics and reporting services
  - Update authentication services for worker verification
  - Maintain existing service patterns and error handling
  - _Files: `lib/*.ts`_

### Task 12: Update Firebase Collections Structure
- [ ] **Plan Firestore schema updates**
  - Extend existing `users` collection with worker fields
  - Extend existing `reports` collection with worker assignment fields
  - Design worker-specific subcollections (assignments, analytics)
  - Plan backward compatibility for existing data
  - Document security rules updates for worker access
  - _Files: Documentation and planning_

---

## Phase 6: Component Development

### Task 13: Create Worker-Specific Components
- [ ] **Create components/worker/TaskCard.tsx**
  - Adapt existing issue card component for task display
  - Add task priority indicators and status badges
  - Include worker-specific actions and quick buttons
  - Implement task timing and deadline displays
  - Use existing card styling and design patterns
  - _Files: `components/worker/TaskCard.tsx` (NEW)_

- [ ] **Create components/worker/TaskStatusBadge.tsx**
  - Extend existing status badge for worker task statuses
  - Add worker-specific status colors and indicators
  - Include completion percentage and progress indicators
  - Use existing badge component patterns
  - _Files: `components/worker/TaskStatusBadge.tsx` (NEW)_

- [ ] **Create components/worker/CompletionForm.tsx**
  - Build task completion form component
  - Include photo upload requirements and validation
  - Add completion notes and rating inputs
  - Implement form validation and submission
  - Use existing form component patterns and styling
  - _Files: `components/worker/CompletionForm.tsx` (NEW)_

- [ ] **Create components/worker/RejectionForm.tsx**
  - Build task rejection form component
  - Add reason selection and photo requirements
  - Include mandatory explanation text input
  - Implement form validation and submission
  - Use existing form patterns and error handling
  - _Files: `components/worker/RejectionForm.tsx` (NEW)_

- [ ] **Create components/worker/TaskAnalytics.tsx**
  - Build performance analytics dashboard component
  - Include completion rates, response times, ratings
  - Add visual charts and progress indicators
  - Show comparative performance metrics
  - Use existing component styling and layout patterns
  - _Files: `components/worker/TaskAnalytics.tsx` (NEW)_

### Task 14: Update Existing Shared Components
- [ ] **Review and update existing components**
  - Update `components/` folder for worker compatibility
  - Modify any citizen-specific text and functionality
  - Ensure components work with worker data structures
  - Update props and interfaces for worker context
  - Maintain existing styling and design patterns
  - _Files: `components/*.tsx`_

---

## Phase 7: State Management and Data Flow

### Task 15: Update Existing Stores
- [x] **Update stores/authStore.ts**
  - Extend authentication store for worker role management
  - Add worker verification states and methods
  - Update session management for worker-specific data
  - Keep existing authentication patterns and structure
  - _Files: `stores/authStore.ts`_

- [x] **Update stores/locationStore.ts**
  - Adapt location services for worker task locations
  - Add task-specific location tracking and validation
  - Update location permissions for worker operations
  - Keep existing location service patterns
  - _Files: `stores/locationStore.ts`_

- [x] **Update stores/cameraStore.ts**
  - Adapt camera services for worker task photos
  - Add task completion photo requirements and validation
  - Update photo metadata for worker context
  - Keep existing camera service patterns
  - _Files: `stores/cameraStore.ts`_

### Task 16: Create New Worker Stores
- [ ] **Create stores/taskAssignmentStore.ts**
  - Build task assignment state management
  - Include real-time task assignment listeners
  - Add task status synchronization with backend
  - Implement offline task queue management
  - Follow existing store patterns and structure
  - _Files: `stores/taskAssignmentStore.ts` (NEW)_

---

## Phase 8: Utilities and Helpers

### Task 17: Update Existing Utilities
- [ ] **Review and update utils/ folder**
  - Update `utils/validation.ts` for worker-specific validations
  - Modify `utils/imageUtils.ts` for worker photo requirements
  - Update any citizen-specific utility functions
  - Add worker-specific helper functions as needed
  - Maintain existing utility patterns and structure
  - _Files: `utils/*.ts`_

### Task 18: Create Worker-Specific Utilities
- [ ] **Create utils/workerValidation.ts**
  - Add worker-specific form validation functions
  - Include task completion validation rules
  - Add worker profile validation helpers
  - Use existing validation patterns and error handling
  - _Files: `utils/workerValidation.ts` (NEW)_

- [ ] **Create utils/taskHelpers.ts**
  - Add task status calculation and formatting helpers
  - Include task priority and deadline utilities
  - Add performance calculation helpers
  - Follow existing utility patterns
  - _Files: `utils/taskHelpers.ts` (NEW)_

---

## Phase 9: Content and Text Updates

### Task 19: Global Text and Copy Updates
- [ ] **Update app-wide text content**
  - Find and replace "Report Issue" → "View Task"
  - Change "Citizen" → "Worker" throughout the app
  - Update "Issue" → "Task" where contextually appropriate
  - Change "Submit Report" → "Complete Task"
  - Update all user-facing text for worker context
  - Update error messages and notifications
  - _Files: All component and screen files_

### Task 20: Update Assets and Branding
- [ ] **Update assets/ folder**
  - Replace app icons with worker-themed icons
  - Update splash screen assets for worker branding
  - Replace any citizen-specific images and graphics
  - Update logo and branding assets
  - Keep same asset structure and naming conventions
  - _Files: `assets/` folder_

---

## Phase 10: Advanced Features

### Task 21: Implement Offline Support
- [ ] **Add offline task management**
  - Implement offline task data caching using AsyncStorage
  - Create sync queue for offline task operations
  - Add conflict resolution for concurrent task updates
  - Include offline indicators and sync status display
  - Use existing offline patterns from the app
  - _Files: Various stores and services_

### Task 22: Real-time Synchronization
- [ ] **Implement real-time updates**
  - Add real-time listeners for task assignments
  - Implement live task status updates
  - Create real-time notification system
  - Add collaborative editing conflict resolution
  - Use existing Firebase real-time patterns
  - _Files: Services and stores_

### Task 23: Performance Analytics
- [ ] **Build analytics system**
  - Implement worker performance tracking
  - Add task completion metrics and statistics
  - Create monthly and weekly performance reports
  - Include comparative analytics with peer workers
  - Build analytics dashboard visualization
  - _Files: New analytics components and services_

---

## Phase 11: Quality Assurance and Testing

### Task 24: Update Existing Tests
- [ ] **Update __tests__/ folder**
  - Modify existing tests for worker functionality
  - Update test data and mocks for worker context
  - Fix any broken tests from component changes
  - Update authentication tests for worker login flow
  - Keep existing test structure and patterns
  - _Files: `__tests__/*.test.ts`_

### Task 25: Create New Worker Tests
- [ ] **Add worker-specific tests**
  - Create tests for worker authentication and OTP verification
  - Add tests for task management operations
  - Test offline sync and conflict resolution
  - Create tests for worker components and forms
  - Add integration tests for worker workflows
  - _Files: New test files in `__tests__/`_

### Task 26: Manual Testing and Validation
- [ ] **Comprehensive testing**
  - Test complete worker authentication flow
  - Validate task completion and rejection workflows
  - Test real-time synchronization and offline functionality
  - Verify role-based access control and security
  - Test performance and memory usage
  - _Files: Manual testing documentation_

---

## Phase 12: Documentation and Deployment

### Task 27: Update Documentation
- [ ] **Update project documentation**
  - Update README.md for worker app context
  - Document new worker-specific features and workflows
  - Update API documentation for worker endpoints
  - Create user guide for worker app functionality
  - Document deployment and configuration changes
  - _Files: `README.md`, docs folder_

### Task 28: Final Configuration and Cleanup
- [ ] **Clean up and optimize**
  - Remove unused citizen-specific files and components
  - Clean up unused imports and dependencies
  - Update environment variables and configuration
  - Optimize bundle size and performance
  - Final security review and updates
  - _Files: Various cleanup across the codebase_

### Task 29: Deployment Preparation
- [ ] **Prepare for deployment**
  - Update build configurations for worker app
  - Test production builds on iOS and Android
  - Update app store metadata and descriptions
  - Prepare deployment scripts and CI/CD updates
  - Create rollback plan and deployment checklist
  - _Files: Build and deployment configurations_

---

## File Operations Summary

### Files to Rename:
```
stores/reportStore.ts → stores/taskStore.ts
app/(tabs)/reports.tsx → app/(tabs)/tasks.tsx
```

### Files to Delete:
```
app/(auth)/register.tsx
Any unused citizen-specific components
Unused assets and images
```

### New Files to Create:
```
app/(auth)/otp-verify.tsx
app/task/[id].tsx
app/task/complete.tsx
app/task/reject.tsx
components/worker/TaskCard.tsx
components/worker/TaskStatusBadge.tsx
components/worker/CompletionForm.tsx
components/worker/RejectionForm.tsx
components/worker/TaskAnalytics.tsx
stores/workerStore.ts
stores/taskAssignmentStore.ts
utils/workerValidation.ts
utils/taskHelpers.ts
New test files for worker functionality
```

### Key Configuration Updates:
```
package.json - App name and metadata
app.json - Expo configuration and branding
constants/index.ts - App constants and enums
types/index.ts - Data models and interfaces
Firebase collections - Extended schema for workers
Security rules - Worker access controls
```

---

## Success Criteria

✅ **Functional Requirements Met:**
- Worker authentication with OTP verification
- Task assignment and management system
- Task completion and rejection workflows
- Real-time notifications and updates
- Performance analytics and reporting
- Offline functionality and synchronization

✅ **Technical Requirements Met:**
- Same codebase structure and architecture
- Existing styling system and design patterns
- Firebase configuration and backend services
- State management and data flow patterns
- Component reusability and code quality

✅ **Quality Standards:**
- Comprehensive test coverage
- Performance optimization
- Security and access control
- Error handling and user experience
- Documentation and maintainability

**Result: A fully functional worker app that maintains the quality and architecture of the original citizen app while providing complete worker-focused functionality.**