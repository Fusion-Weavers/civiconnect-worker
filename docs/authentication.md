# Authentication System

This document describes the authentication system implemented for the Civic Issue Reporting App.

## Overview

The authentication system supports:

- Email/phone login and registration
- Guest mode for anonymous usage
- Secure token storage and session persistence
- Form validation and error handling
- Automatic session restoration

## Architecture

### Components

1. **AuthContext** (`contexts/AuthContext.tsx`)

   - Manages global authentication state
   - Provides login, register, logout, and guest mode functions
   - Handles secure token storage using AsyncStorage
   - Automatically restores sessions on app startup

2. **AuthService** (`lib/auth.ts`)

   - Mock API service for authentication operations
   - Handles login, registration, and token refresh
   - Includes validation and error handling
   - Ready to be replaced with real API calls

3. **Authentication Screens**

   - Login screen (`app/(auth)/login.tsx`)
   - Registration screen (`app/(auth)/register.tsx`)
   - Form validation and error display
   - Guest mode access

4. **Validation Utils** (`utils/validation.ts`)
   - Email, phone, password, and name validation
   - Form validation helpers
   - Registration and login validation rules

## Features

### User Registration

- Full name (required)
- Email or phone number (at least one required)
- Strong password validation
- Privacy preferences setup
- Duplicate account detection

### User Login

- Email or phone number authentication
- Password validation
- Remember session across app restarts
- Error handling for invalid credentials

### Guest Mode

- Anonymous access to limited features
- No registration required
- Can upgrade to full account later
- Persistent guest mode state

### Security Features

- Secure token storage using AsyncStorage
- Password strength validation
- Input sanitization and validation
- Session persistence and restoration
- Token refresh mechanism (ready for implementation)

## Usage

### Using the AuthContext

```typescript
import { useAuth } from "../contexts/AuthContext";

function MyComponent() {
  const {
    user,
    isAuthenticated,
    isLoading,
    isGuestMode,
    login,
    register,
    logout,
    enterGuestMode,
  } = useAuth();

  // Check authentication state
  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!isAuthenticated && !isGuestMode) {
    return <LoginScreen />;
  }

  // User is authenticated or in guest mode
  return <MainApp />;
}
```

### Login Example

```typescript
const handleLogin = async () => {
  try {
    await login("user@example.com", "password123");
    // User is now logged in
  } catch (error) {
    // Handle login error
    console.error("Login failed:", error.message);
  }
};
```

### Registration Example

```typescript
const handleRegister = async () => {
  const userData = {
    name: "John Doe",
    email: "john@example.com",
    preferences: {
      notifications: true,
      locationSharing: true,
      anonymousReporting: false,
    },
  };

  try {
    await register(userData, "password123");
    // User is now registered and logged in
  } catch (error) {
    // Handle registration error
    console.error("Registration failed:", error.message);
  }
};
```

### Guest Mode Example

```typescript
const handleGuestMode = async () => {
  try {
    await enterGuestMode();
    // User is now in guest mode
  } catch (error) {
    // Handle error (rare)
    console.error("Guest mode error:", error.message);
  }
};
```

## Navigation Flow

1. **App Startup**: Check stored authentication state
2. **Not Authenticated**: Redirect to login screen
3. **Login Screen**: Options to login, register, or continue as guest
4. **Registration Screen**: Full account creation with preferences
5. **Authenticated/Guest**: Access to main app features

## Storage Keys

The system uses the following AsyncStorage keys:

- `@civic_app_token`: JWT authentication token
- `@civic_app_user`: Serialized user object
- `@civic_app_guest_mode`: Guest mode flag

## Testing

The authentication system includes comprehensive tests:

- `__tests__/auth.test.ts`: AuthService functionality
- `__tests__/validation.test.ts`: Form validation logic

Run tests with:

```bash
npx jest __tests__/auth.test.ts __tests__/validation.test.ts
```

## Future Enhancements

1. **Real API Integration**: Replace mock AuthService with actual API calls
2. **Biometric Authentication**: Add fingerprint/face ID support
3. **Social Login**: Add Google/Facebook/Apple sign-in
4. **Two-Factor Authentication**: SMS/email verification
5. **Password Reset**: Forgot password functionality
6. **Account Linking**: Link email and phone accounts

## Security Considerations

1. **Token Security**: Tokens are stored securely in AsyncStorage
2. **Password Validation**: Strong password requirements enforced
3. **Input Validation**: All inputs are validated client and server-side
4. **Session Management**: Automatic token refresh and logout on expiry
5. **Guest Mode**: Limited access prevents abuse while maintaining usability

## Error Handling

The system handles various error scenarios:

- Network connectivity issues
- Invalid credentials
- Duplicate account registration
- Token expiration
- Storage access failures
- Form validation errors

All errors are user-friendly and provide clear guidance for resolution.
