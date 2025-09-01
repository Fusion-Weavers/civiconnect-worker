# Design Document

## Overview

The Civic Issue Reporting Mobile App is built using React Native with Expo Router, providing a cross-platform solution for iOS and Android. The app follows a modular architecture with clear separation of concerns, utilizing TypeScript for type safety and NativeWind for styling. The design emphasizes offline-first functionality, real-time updates, and intuitive user experience.

## Architecture

### High-Level Architecture

```mermaid
graph TB
    A[Mobile App] --> B[Authentication Layer]
    A --> C[Offline Storage Layer]
    A --> D[API Layer]
    A --> E[Real-time Layer]

    B --> F[Auth Service]
    C --> G[AsyncStorage]
    C --> H[SQLite Database]
    D --> I[REST API Client]
    E --> J[WebSocket Client]

    F --> K[Backend Auth Service]
    I --> L[Backend REST API]
    J --> M[Backend WebSocket Server]

    L --> N[Municipal Database]
    M --> N
    K --> N
```

### Application Structure

```
app/
├── (auth)/                 # Authentication screens
│   ├── login.tsx
│   ├── register.tsx
│   └── _layout.tsx
├── (tabs)/                 # Main app tabs
│   ├── home/
│   │   ├── index.tsx       # Dashboard
│   │   └── report.tsx      # Quick report
│   ├── map/
│   │   └── index.tsx       # Interactive map
│   ├── reports/
│   │   ├── index.tsx       # My reports list
│   │   └── [id].tsx        # Report details
│   ├── profile/
│   │   └── index.tsx       # User profile
│   └── _layout.tsx
├── report/
│   ├── create.tsx          # Report creation wizard
│   ├── camera.tsx          # Camera interface
│   └── location.tsx        # Location picker
├── _layout.tsx             # Root layout
└── index.tsx               # Entry point
```

## Components and Interfaces

### Core Components

#### 1. Authentication Components

- **LoginForm**: Email/phone login with validation
- **RegisterForm**: User registration with profile setup
- **GuestModePrompt**: Anonymous access option
- **AuthProvider**: Context provider for authentication state

#### 2. Report Components

- **ReportWizard**: Multi-step report creation flow
- **CameraView**: Custom camera interface with guidelines
- **ImageUploader**: Multiple image selection and compression
- **LocationPicker**: Map-based location selection with GPS
- **CategorySelector**: Hierarchical category selection
- **PrioritySelector**: Priority level selection with descriptions
- **VoiceRecorder**: Audio recording for voice notes

#### 3. Map Components

- **InteractiveMap**: Main map view with issue markers
- **IssueMarker**: Custom markers with color coding
- **MarkerCluster**: Grouped markers for high-density areas
- **MapFilters**: Filter controls for issue types and status
- **IssuePopup**: Quick issue details on marker tap

#### 4. Dashboard Components

- **ReportCard**: Individual report display with status
- **StatusBadge**: Visual status indicators
- **ProgressTimeline**: Visual timeline for report journey
- **QuickStats**: Personal analytics and metrics
- **NotificationCenter**: In-app notification management

#### 5. Communication Components

- **MessageThread**: In-app messaging interface
- **FeedbackForm**: Rating and review system
- **CommentSection**: Community discussion threads
- **SupportButton**: Upvote/support functionality

### Data Models

#### User Model

```typescript
interface User {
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
```

#### Report Model

```typescript
interface Report {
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
  createdAt: Date;
  updatedAt: Date;
  resolvedAt?: Date;
}
```

#### Comment Model

```typescript
interface Comment {
  id: string;
  reportId: string;
  userId: string;
  content: string;
  isOfficial: boolean; // From municipal authority
  createdAt: Date;
}
```

#### Notification Model

```typescript
interface Notification {
  id: string;
  userId: string;
  type: "status_update" | "nearby_issue" | "resolution" | "message";
  title: string;
  body: string;
  data: Record<string, any>;
  read: boolean;
  createdAt: Date;
}
```

## Data Flow Architecture

### State Management

- **React Context**: Global state for authentication, user preferences, and app settings
- **React Query/TanStack Query**: Server state management with caching and synchronization
- **Zustand**: Local state management for UI state and temporary data
- **AsyncStorage**: Persistent storage for user preferences and offline data

### Offline-First Strategy

1. **Local Database**: SQLite for storing reports, images, and cached data
2. **Sync Queue**: Queue system for pending operations when offline
3. **Conflict Resolution**: Last-write-wins strategy with user notification for conflicts
4. **Background Sync**: Automatic synchronization when connection is restored

### Real-time Updates

- **WebSocket Connection**: Persistent connection for real-time status updates
- **Push Notifications**: Firebase Cloud Messaging for background notifications
- **Event-driven Updates**: Reactive UI updates based on server events

## API Integration

### REST API Endpoints

#### Authentication

- `POST /auth/register` - User registration
- `POST /auth/login` - User login
- `POST /auth/refresh` - Token refresh
- `POST /auth/logout` - User logout

#### Reports

- `GET /reports` - List reports with filters
- `POST /reports` - Create new report
- `GET /reports/:id` - Get report details
- `PUT /reports/:id` - Update report
- `POST /reports/:id/support` - Support/upvote report
- `GET /reports/nearby` - Get nearby reports

#### Media

- `POST /media/upload` - Upload images/audio
- `GET /media/:id` - Retrieve media file

#### User Management

- `GET /users/profile` - Get user profile
- `PUT /users/profile` - Update user profile
- `GET /users/reports` - Get user's reports
- `GET /users/analytics` - Get user analytics

### WebSocket Events

- `report_status_changed` - Real-time status updates
- `new_nearby_report` - New reports in user's area
- `message_received` - New messages from authorities
- `report_resolved` - Resolution notifications

## Security Implementation

### Data Protection

- **Encryption at Rest**: AES-256 encryption for sensitive local data
- **Encryption in Transit**: TLS 1.3 for all API communications
- **Token Security**: JWT tokens with short expiration and refresh mechanism
- **Image Sanitization**: EXIF data removal before upload

### Privacy Controls

- **Location Anonymization**: Option to blur exact coordinates
- **Anonymous Reporting**: Guest mode with limited tracking
- **Data Retention**: Automatic cleanup of old cached data
- **User Consent**: Clear privacy policy and consent management

### API Security

- **Rate Limiting**: Prevent API abuse with request throttling
- **Input Validation**: Server-side validation for all inputs
- **Authentication Middleware**: Token validation on protected routes
- **CORS Configuration**: Proper cross-origin resource sharing setup

## Performance Optimization

### Image Handling

- **Compression**: Automatic image compression before upload
- **Progressive Loading**: Lazy loading for image galleries
- **Caching**: Intelligent image caching with size limits
- **Format Optimization**: WebP format for better compression

### Map Performance

- **Marker Clustering**: Group nearby markers to reduce rendering load
- **Viewport Culling**: Only render markers in visible area
- **Level-of-Detail**: Different marker styles based on zoom level
- **Tile Caching**: Cache map tiles for offline viewing

### Database Optimization

- **Indexing**: Proper database indexes for common queries
- **Pagination**: Limit data loading with pagination
- **Background Sync**: Non-blocking data synchronization
- **Cache Invalidation**: Smart cache invalidation strategies

## Error Handling

### Network Errors

- **Retry Logic**: Exponential backoff for failed requests
- **Offline Detection**: Automatic offline mode detection
- **Queue Management**: Persistent queue for failed operations
- **User Feedback**: Clear error messages and recovery options

### Application Errors

- **Error Boundaries**: React error boundaries for crash prevention
- **Logging**: Comprehensive error logging with context
- **Crash Reporting**: Integration with crash reporting service
- **Graceful Degradation**: Fallback functionality when features fail

### Data Validation

- **Client-side Validation**: Immediate feedback for form inputs
- **Server-side Validation**: Authoritative validation on backend
- **Schema Validation**: TypeScript interfaces for type safety
- **Sanitization**: Input sanitization to prevent injection attacks

## Testing Strategy

### Unit Testing

- **Component Testing**: React Native Testing Library for component tests
- **Service Testing**: Jest for business logic and API service tests
- **Utility Testing**: Pure function testing for helpers and utilities
- **Mock Strategy**: Comprehensive mocking for external dependencies

### Integration Testing

- **API Integration**: Test API client with mock server
- **Database Integration**: Test local database operations
- **Navigation Testing**: Test screen navigation flows
- **State Management**: Test state updates and side effects

### End-to-End Testing

- **User Flows**: Critical user journey testing with Detox
- **Cross-platform**: Testing on both iOS and Android
- **Performance Testing**: Load testing for map and image handling
- **Accessibility Testing**: Screen reader and accessibility compliance

### Manual Testing

- **Device Testing**: Testing on various device sizes and OS versions
- **Network Conditions**: Testing under different network conditions
- **Edge Cases**: Manual testing of edge cases and error scenarios
- **User Acceptance**: Testing with real users for usability feedback

## Deployment and DevOps

### Build Configuration

- **Environment Variables**: Separate configs for dev, staging, and production
- **Code Signing**: Automated code signing for app store deployment
- **Bundle Optimization**: Tree shaking and code splitting for smaller bundles
- **Asset Optimization**: Automated asset compression and optimization

### CI/CD Pipeline

- **Automated Testing**: Run all tests on every commit
- **Build Automation**: Automated builds for different environments
- **Deployment**: Automated deployment to app stores
- **Monitoring**: Performance and error monitoring in production

### Analytics and Monitoring

- **User Analytics**: Track user engagement and feature usage
- **Performance Monitoring**: Monitor app performance and crashes
- **Error Tracking**: Real-time error tracking and alerting
- **Business Metrics**: Track civic engagement and resolution rates
