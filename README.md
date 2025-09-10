# Civic Report App 📱

A React Native Expo app for reporting and viewing civic issues in your area. Users can submit reports with location data, and view them on an interactive map powered by Google Maps.

## Features

- **Report Issues**: Submit civic reports (e.g., potholes, litter) with photos, descriptions, and priority levels.
- **Interactive Map**: View all reports on a map with color-coded markers based on priority (high/emergency: red, medium: orange, low: green).
- **Real-Time Data**: Reports are stored and fetched from Firebase Firestore for real-time updates.
- **Cross-Platform**: Runs on Android, iOS, and web (with limitations for map on web).
- **Location Services**: Integrates user location for accurate reporting.

## Tech Stack

- **Framework**: Expo (React Native)
- **Navigation**: Expo Router (file-based routing)
- **Mapping**: React Native Maps with Google Maps provider
- **Database**: Firebase Firestore
- **Styling**: Tailwind CSS (via NativeWind)
- **Icons**: Ionicons

## Getting Started

### Prerequisites

- Node.js (v18 or later)
- Expo CLI: `npm install -g @expo/cli`
- Android Studio (for Android emulator) or Xcode (for iOS simulator)
- Firebase project with Firestore enabled

### Installation

1. Clone the repository:
   ```bash
   git clone <your-repo-url>
   cd civic-report-app
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure Firebase:

   - Create a Firebase project in the [Firebase Console](https://console.firebase.google.com/).
   - Enable Firestore in the Firebase Console.
   - Obtain your Firebase config object and add it to your app (usually in a `firebaseConfig.js` file).

4. Start the app:
   ```bash
   npx expo start
   ```
   - Scan the QR code with Expo Go on your device, or run on an emulator/simulator.

## User Application Flow

This flowchart outlines the primary user journeys within the Civic Report application, from initial authentication to report submission and management.

### 1. Authentication Flow
The user's first interaction with the app is the authentication process.

- **Start**: User opens the application.
- **Authentication Check**: The app checks if the user is already logged in or is in guest mode.
  - **If `Yes`**: The user is directed to the main application dashboard (`(tabs)/index`).
  - **If `No`**: The user is directed to the **Login Screen** (`(auth)/login`).
- **Login Screen**:
  - The user can enter their credentials to log in.
  - **Navigate to Register**: The user can tap "Sign Up" to go to the **Register Screen**.
  - **Continue as Guest**: The user can tap "Continue as Guest" to enter the app with limited functionality.
- **Register Screen** (`(auth)/register`):
  - The user provides their name, email/phone, and password.
  - They can also set initial privacy preferences (notifications, location sharing, etc.).
  - Upon successful registration, the user is logged in and redirected to the main dashboard.

### 2. Main Application (Tabs)
Once authenticated, the user has access to the main features via a tab bar at the bottom of the screen.

- **Home Tab (`(tabs)/index`)**:
  - **Welcome Message**: Displays a personalized greeting.
  - **Quick Actions**:
    - **Report a New Issue**: Starts the report creation wizard.
    - **Notifications**: Navigates to the Notifications screen.
    - **My Reports**: Navigates to the user's list of submitted reports.
  - **Impact Stats**: Shows a summary of the user's contributions (total, resolved, and pending reports).
  - **Guest Prompt**: If in guest mode, a card prompts the user to sign in or register for full access.

- **Reports Tab (`(tabs)/reports`)**:
  - **View Reports**: Lists all reports submitted by the user.
  - **Filter**: Users can filter the list by status (`All`, `Reported`, `In Progress`, `Resolved`, `Closed`).
  - **Report Details**: Tapping on a report navigates to its detailed view (`/report/[id]`).
  - **Actions**: For active reports, users can "Mark as Solved" or "Archive" them directly from the list.

- **Notifications Tab (`(tabs)/notifications`)**:
  - **View Updates**: Displays a chronological list of updates for the user's reports, such as status changes or new comments.

- **Profile Tab (`(tabs)/profile`)**:
  - **User Information**: Shows the user's name and email.
  - **Edit Profile**: Allows the user to update their name and password.
  - **Preferences**: Toggles for managing push notifications, location sharing, and anonymous reporting.
  - **Settings**: Links to `About Us`, `Help & Support`, and `Privacy Policy` pages.
  - **Sign Out**: Logs the user out and returns them to the Login screen.

### 3. Report Creation and Management Flow
This is the core feature of the application, allowing users to report civic issues.

- **Start Report**: Initiated from the "Report a New Issue" button on the Home screen.
- **Step 1: Category & Priority**:
  - Select an issue category (e.g., `Pothole`) and a more specific subcategory.
  - Optionally use a "Quick Template" to pre-fill details for common issues.
  - Set an urgency level (`Low`, `Medium`, `High`, `Critical`).
- **Step 2: Details**:
  - Provide a clear `Title` and `Description` for the issue.
  - **Audio Recording**: Users can record a voice note, which is transcribed and appended to the description.
- **Step 3: Photos**:
  - **Add Images**: Attach photographic evidence by:
    - Taking a new photo using the in-app camera (`/report/camera`).
    - Uploading existing images from the device gallery.
- **Step 4: Location**:
  - **Confirm Location**: The app automatically fetches the user's current location.
  - The user can manually adjust the pin on a map (`/report/location`) for precision.
  - An option to `Anonymize Location` is available to protect privacy.
- **Step 5: Review & Submit**:
  - A summary of all provided information is displayed for final review.
  - On confirmation, the report is submitted to the database.

- **Report Details Screen (`/report/[id]`)**:
  - **View Full Report**: Displays all information, including the description, images, and location.
  - **History**: Shows a timeline of events, such as status changes.
  - **Comments**: Users can view comments from officials or other users and add their own.

### 4. Settings Flow
Accessible from the Profile tab, this section provides access to supplementary information.

- **About Us (`/settings/about`)**: Information about the development team.
- **Help & Support (`/settings/help`)**: Contains FAQs, a video tutorial link, and support contact details.
- **Privacy Policy (`/settings/privacy`)**: The official privacy policy of the application.

## Contributing
   ```
   Fork the repo.
   Create a feature branch: git checkout -b feature/your-feature.
   Commit changes: git commit -m 'Add your feature'.
   Push and create a PR.
   ```