import * as Location from "expo-location";
import { Alert } from "react-native";
import { APP_CONFIG, ERROR_MESSAGES } from "../constants";

export interface LocationData {
  latitude: number;
  longitude: number;
  address?: string;
  isAnonymized?: boolean;
}

export interface LocationPermissionStatus {
  granted: boolean;
  canAskAgain: boolean;
  status: Location.PermissionStatus;
}

export class LocationService {
  private static instance: LocationService;
  private currentLocation: LocationData | null = null;

  static getInstance(): LocationService {
    if (!LocationService.instance) {
      LocationService.instance = new LocationService();
    }
    return LocationService.instance;
  }

  /**
   * Request location permissions from the user
   */
  async requestLocationPermission(): Promise<LocationPermissionStatus> {
    try {
      const { status, canAskAgain } =
        await Location.requestForegroundPermissionsAsync();

      return {
        granted: status === Location.PermissionStatus.GRANTED,
        canAskAgain,
        status,
      };
    } catch (error) {
      console.error("Error requesting location permission:", error);
      return {
        granted: false,
        canAskAgain: false,
        status: Location.PermissionStatus.DENIED,
      };
    }
  }

  /**
   * Check current location permission status
   */
  async checkLocationPermission(): Promise<LocationPermissionStatus> {
    try {
      const { status, canAskAgain } =
        await Location.getForegroundPermissionsAsync();

      return {
        granted: status === Location.PermissionStatus.GRANTED,
        canAskAgain,
        status,
      };
    } catch (error) {
      console.error("Error checking location permission:", error);
      return {
        granted: false,
        canAskAgain: false,
        status: Location.PermissionStatus.DENIED,
      };
    }
  }

  /**
   * Get current GPS location
   */
  async getCurrentLocation(): Promise<LocationData | null> {
    try {
      const permission = await this.checkLocationPermission();

      if (!permission.granted) {
        const requestResult = await this.requestLocationPermission();
        if (!requestResult.granted) {
          throw new Error("Location permission denied");
        }
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
        timeInterval: APP_CONFIG.LOCATION_TIMEOUT,
      });

      const locationData: LocationData = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };

      // Get address through reverse geocoding
      try {
        const address = await this.reverseGeocode(
          locationData.latitude,
          locationData.longitude
        );
        locationData.address = address;
      } catch (geocodeError) {
        console.warn("Reverse geocoding failed:", geocodeError);
        // Continue without address - it's optional
      }

      this.currentLocation = locationData;
      return locationData;
    } catch (error) {
      console.error("Error getting current location:", error);
      throw new Error(ERROR_MESSAGES.LOCATION_ERROR);
    }
  }

  /**
   * Reverse geocode coordinates to get human-readable address
   */
  async reverseGeocode(latitude: number, longitude: number): Promise<string> {
    try {
      const results = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });

      if (results && results.length > 0) {
        const result = results[0];
        const addressParts = [
          result.name,
          result.street,
          result.district,
          result.city,
          result.region,
          result.postalCode,
        ].filter(Boolean);

        return addressParts.join(", ");
      }

      return `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
    } catch (error) {
      console.error("Reverse geocoding error:", error);
      return `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
    }
  }

  /**
   * Forward geocode address to get coordinates
   */
  async geocodeAddress(address: string): Promise<LocationData[]> {
    try {
      const results = await Location.geocodeAsync(address);

      return results.map((result) => ({
        latitude: result.latitude,
        longitude: result.longitude,
        address,
      }));
    } catch (error) {
      console.error("Geocoding error:", error);
      throw new Error("Unable to find location for the provided address");
    }
  }

  /**
   * Anonymize location by reducing precision
   */
  anonymizeLocation(
    location: LocationData,
    precision: number = 3
  ): LocationData {
    const factor = Math.pow(10, precision);

    return {
      ...location,
      latitude: Math.round(location.latitude * factor) / factor,
      longitude: Math.round(location.longitude * factor) / factor,
      isAnonymized: true,
    };
  }

  /**
   * Calculate distance between two points in meters
   */
  calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  }

  /**
   * Validate location coordinates
   */
  validateLocation(location: LocationData): boolean {
    const { latitude, longitude } = location;

    return (
      typeof latitude === "number" &&
      typeof longitude === "number" &&
      latitude >= -90 &&
      latitude <= 90 &&
      longitude >= -180 &&
      longitude <= 180 &&
      !isNaN(latitude) &&
      !isNaN(longitude)
    );
  }

  /**
   * Show location permission dialog
   */
  showLocationPermissionDialog(): Promise<boolean> {
    return new Promise((resolve) => {
      Alert.alert(
        "Location Permission Required",
        "This app needs access to your location to help you report issues accurately. You can also manually select a location on the map.",
        [
          {
            text: "Cancel",
            style: "cancel",
            onPress: () => resolve(false),
          },
          {
            text: "Enable Location",
            onPress: async () => {
              const result = await this.requestLocationPermission();
              resolve(result.granted);
            },
          },
        ]
      );
    });
  }

  /**
   * Get cached current location
   */
  getCachedLocation(): LocationData | null {
    return this.currentLocation;
  }

  /**
   * Clear cached location
   */
  clearCachedLocation(): void {
    this.currentLocation = null;
  }
}

export const locationService = LocationService.getInstance();
