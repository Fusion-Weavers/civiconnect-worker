/**
 * Environment Configuration
 * 
 * Centralized configuration management for all API keys and sensitive data.
 * All values are loaded from environment variables for security.
 * 
 * IMPORTANT: Never commit actual API keys to version control!
 */

import Constants from 'expo-constants';

/**
 * Get environment variable with validation
 */
function getEnvVar(key: string, required: boolean = true): string {
  const value = Constants.expoConfig?.extra?.[key] || process.env[key];
  
  if (required && !value) {
    console.warn(`⚠️  Missing required environment variable: ${key}`);
  }
  
  return value || '';
}

/**
 * Firebase Configuration
 */
export const firebaseConfig = {
  apiKey: getEnvVar('EXPO_PUBLIC_FIREBASE_API_KEY'),
  authDomain: getEnvVar('EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN'),
  projectId: getEnvVar('EXPO_PUBLIC_FIREBASE_PROJECT_ID'),
  storageBucket: getEnvVar('EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET'),
  messagingSenderId: getEnvVar('EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID'),
  appId: getEnvVar('EXPO_PUBLIC_FIREBASE_APP_ID'),
  measurementId: getEnvVar('EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID', false),
};

/**
 * Google Services Configuration
 */
export const googleConfig = {
  apiKey: getEnvVar('EXPO_PUBLIC_GOOGLE_API_KEY'),
  mapsApiKey: getEnvVar('EXPO_PUBLIC_GOOGLE_MAPS_API_KEY', false),
};

/**
 * Cloudinary Configuration
 */
export const cloudinaryConfig = {
  cloudName: getEnvVar('EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME', false),
  apiKey: getEnvVar('EXPO_PUBLIC_CLOUDINARY_API_KEY', false),
  apiSecret: getEnvVar('CLOUDINARY_API_SECRET', false),
};

/**
 * NotificationAPI Configuration
 */
export const notificationApiConfig = {
  clientId: getEnvVar('NOTIFICATIONAPI_CLIENT_ID', false),
  clientSecret: getEnvVar('NOTIFICATIONAPI_CLIENT_SECRET', false),
};

/**
 * Validate that all required configurations are present
 */
export function validateConfig(): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  // Validate Firebase config
  if (!firebaseConfig.apiKey) errors.push('Missing Firebase API Key');
  if (!firebaseConfig.authDomain) errors.push('Missing Firebase Auth Domain');
  if (!firebaseConfig.projectId) errors.push('Missing Firebase Project ID');
  
  // Validate Google config
  if (!googleConfig.apiKey) errors.push('Missing Google API Key');
  
  return {
    isValid: errors.length === 0,
    errors,
  };
}
