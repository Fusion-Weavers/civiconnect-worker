# Requirements Document

## Introduction

The Civic Issue Reporting Mobile App is a comprehensive React Native application that enables citizens to report civic issues like potholes, streetlight malfunctions, and overflowing trash bins. The app provides real-time tracking of issue resolution, community engagement features, and seamless communication with municipal authorities. Built for SIH2025, it aims to improve civic participation and municipal responsiveness through crowdsourced reporting and transparent resolution tracking.

## Requirements

### Requirement 1

**User Story:** As a citizen, I want to register and authenticate using my phone number or email, so that I can track my reports and receive personalized updates.

#### Acceptance Criteria

1. WHEN a user opens the app for the first time THEN the system SHALL display registration options for phone number or email
2. WHEN a user enters valid credentials THEN the system SHALL authenticate and create a user profile
3. WHEN a user chooses guest mode THEN the system SHALL allow anonymous reporting with limited tracking features
4. WHEN a user logs in THEN the system SHALL persist their session across app restarts
5. IF authentication fails THEN the system SHALL display appropriate error messages and retry options

### Requirement 2

**User Story:** As a citizen, I want to report civic issues with photos and location data, so that municipal authorities have accurate information to address the problem.

#### Acceptance Criteria

1. WHEN a user taps the report button THEN the system SHALL open a step-by-step reporting wizard
2. WHEN capturing photos THEN the system SHALL allow multiple image uploads with compression optimization
3. WHEN location services are enabled THEN the system SHALL automatically tag GPS coordinates and reverse geocode the address
4. WHEN location services are disabled THEN the system SHALL provide manual location selection with map interface
5. WHEN submitting a report THEN the system SHALL require issue category, description, and at least one photo
6. IF image upload fails THEN the system SHALL retry automatically and show upload progress
7. WHEN voice notes are recorded THEN the system SHALL compress and attach audio files to reports

### Requirement 3

**User Story:** As a citizen, I want to categorize my reports by issue type and priority, so that municipal departments can efficiently route and prioritize responses.

#### Acceptance Criteria

1. WHEN creating a report THEN the system SHALL display predefined categories (Roads, Streetlights, Sanitation, Water, etc.)
2. WHEN a category is selected THEN the system SHALL show relevant sub-categories for specific issues
3. WHEN setting priority THEN the system SHALL offer Low, Medium, High, and Emergency priority levels
4. WHEN Emergency priority is selected THEN the system SHALL require additional confirmation and immediate notification
5. WHEN using quick templates THEN the system SHALL auto-populate common issue descriptions

### Requirement 4

**User Story:** As a citizen, I want to track the real-time status of my reports, so that I can monitor progress and know when issues are resolved.

#### Acceptance Criteria

1. WHEN a report is submitted THEN the system SHALL display initial status as "Submitted"
2. WHEN status changes occur THEN the system SHALL update to "Under Review" → "Assigned" → "In Progress" → "Resolved"
3. WHEN status updates THEN the system SHALL send push notifications to the reporting user
4. WHEN viewing report details THEN the system SHALL display a visual timeline showing the complete journey
5. WHEN a report is assigned THEN the system SHALL show which municipal department is handling the issue

### Requirement 5

**User Story:** As a citizen, I want to view all reported issues on an interactive map, so that I can see civic problems in my area and avoid duplicate reporting.

#### Acceptance Criteria

1. WHEN opening the map view THEN the system SHALL display all reported issues as color-coded markers
2. WHEN multiple issues are in close proximity THEN the system SHALL cluster markers for better visibility
3. WHEN tapping a marker THEN the system SHALL show issue details in a popup or bottom sheet
4. WHEN viewing the map THEN the system SHALL filter markers by issue type, status, and date range
5. WHEN zooming in THEN the system SHALL reveal individual markers from clusters
6. IF location permission is denied THEN the system SHALL center the map on a default city location

### Requirement 6

**User Story:** As a citizen, I want to engage with my community by supporting existing reports and commenting on nearby issues, so that we can collectively advocate for civic improvements.

#### Acceptance Criteria

1. WHEN viewing nearby issues THEN the system SHALL allow users to upvote/support existing reports
2. WHEN supporting a report THEN the system SHALL increment the support count and notify the original reporter
3. WHEN viewing issue details THEN the system SHALL display a comment section for community discussion
4. WHEN commenting THEN the system SHALL require user authentication and moderate inappropriate content
5. WHEN similar issues exist nearby THEN the system SHALL suggest linking or supporting existing reports instead of creating duplicates

### Requirement 7

**User Story:** As a citizen, I want to manage my profile and view my reporting history, so that I can track my civic engagement and update my preferences.

#### Acceptance Criteria

1. WHEN accessing the profile THEN the system SHALL display user details, contact info, and notification preferences
2. WHEN viewing "My Reports" THEN the system SHALL list all submitted reports with current status
3. WHEN viewing report history THEN the system SHALL show past resolved issues with user ratings
4. WHEN viewing analytics THEN the system SHALL display personal impact metrics (reports submitted, issues resolved)
5. WHEN updating preferences THEN the system SHALL save notification settings and privacy options

### Requirement 8

**User Story:** As a citizen, I want to receive timely notifications about my reports and nearby issues, so that I stay informed about civic improvements in my area.

#### Acceptance Criteria

1. WHEN report status changes THEN the system SHALL send push notifications with status updates
2. WHEN new issues are reported nearby THEN the system SHALL notify users based on their location preferences
3. WHEN issues are resolved THEN the system SHALL send confirmation notifications with resolution details
4. WHEN notifications are disabled THEN the system SHALL respect user preferences and not send push notifications
5. WHEN tapping notifications THEN the system SHALL navigate directly to the relevant report or screen

### Requirement 9

**User Story:** As a citizen, I want to communicate directly with municipal authorities about my reports, so that I can provide additional information or clarification when needed.

#### Acceptance Criteria

1. WHEN authorities request more information THEN the system SHALL enable in-app messaging for specific reports
2. WHEN sending messages THEN the system SHALL maintain conversation history within the report context
3. WHEN reports are resolved THEN the system SHALL prompt users to rate resolution quality and response time
4. WHEN providing feedback THEN the system SHALL allow ratings from 1-5 stars with optional comments
5. IF messaging fails THEN the system SHALL queue messages for retry when connection is restored

### Requirement 10

**User Story:** As a citizen, I want to use the app even when offline, so that I can report issues immediately regardless of internet connectivity.

#### Acceptance Criteria

1. WHEN internet is unavailable THEN the system SHALL allow users to create reports in offline mode
2. WHEN connection is restored THEN the system SHALL automatically sync offline reports to the server
3. WHEN using offline mode THEN the system SHALL cache recent reports and map data locally
4. WHEN viewing cached data THEN the system SHALL indicate which information may be outdated
5. IF sync fails THEN the system SHALL retry automatically and show sync status to users

### Requirement 11

**User Story:** As a citizen, I want my personal data and location information to be secure and private, so that I can report issues without compromising my privacy.

#### Acceptance Criteria

1. WHEN storing user data THEN the system SHALL encrypt sensitive information locally and in transit
2. WHEN sharing location THEN the system SHALL provide options to anonymize exact coordinates
3. WHEN uploading photos THEN the system SHALL strip sensitive EXIF metadata before transmission
4. WHEN authenticating THEN the system SHALL use secure tokens with proper expiration and refresh mechanisms
5. WHEN users request data deletion THEN the system SHALL remove all personal information while preserving anonymized civic data

### Requirement 12

**User Story:** As a citizen, I want the app to perform smoothly and efficiently, so that I can quickly report issues without delays or crashes.

#### Acceptance Criteria

1. WHEN uploading images THEN the system SHALL compress and optimize files to reduce bandwidth usage
2. WHEN loading map markers THEN the system SHALL implement lazy loading for better performance
3. WHEN using the app frequently THEN the system SHALL cache data to reduce loading times
4. WHEN running background sync THEN the system SHALL handle data synchronization without blocking the UI
5. IF the app crashes THEN the system SHALL automatically report errors and preserve user data
