import { create } from 'zustand';
import {
  getCurrentLocation,
  requestLocationPermissions,
  reverseGeocode,
} from '../lib/locationService';
import { LocationObject } from 'expo-location';

interface LocationState {
  location: LocationObject | null;
  address: string | null;
  permissionGranted: boolean | null;
  loading: boolean;
  error: string | null;
  anonymized: boolean;
  fetchLocation: () => Promise<boolean>;
  setLocation: (location: LocationObject) => void;
  toggleAnonymized: () => void;
}

export const useLocationStore = create<LocationState>((set, get) => ({
  location: null,
  address: null,
  permissionGranted: null,
  loading: false,
  error: null,
  anonymized: false,
  fetchLocation: async () => {
    set({ loading: true, error: null });
    try {
      const granted = await requestLocationPermissions();
      set({ permissionGranted: granted });
      if (granted) {
        const location = await getCurrentLocation();
        set({ location });
        const address = await reverseGeocode(
          location.coords.latitude,
          location.coords.longitude
        );
        set({ address, loading: false });
        return true;
      } else {
        set({ error: "Location permission denied.", loading: false });
        return false;
      }
    } catch (error: any) {
      set({ error: error.message, loading: false });
      return false;
    }
  },
  setLocation: async (location: LocationObject) => {
    set({ loading: true, error: null, location });
    try {
      const address = await reverseGeocode(
        location.coords.latitude,
        location.coords.longitude
      );
      set({ address });
    } catch (error: any) {
      set({ error: error.message });
    } finally {
      set({ loading: false });
    }
  },
  toggleAnonymized: () => {
    set((state) => ({ anonymized: !state.anonymized }));
  },
}));