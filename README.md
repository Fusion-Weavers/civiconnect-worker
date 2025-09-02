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

## Contributing
   ```
   Fork the repo.
   Create a feature branch: git checkout -b feature/your-feature.
   Commit changes: git commit -m 'Add your feature'.
   Push and create a PR.
   ```