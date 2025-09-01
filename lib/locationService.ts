import * as Location from 'expo-location';

export const requestLocationPermissions = async () => {
  const { status } = await Location.requestForegroundPermissionsAsync();
  return status === 'granted';
};

export const getCurrentLocation = async () => {
  const hasPermission = await requestLocationPermissions();
  if (!hasPermission) {
    throw new Error('Location permission not granted');
  }

  return await Location.getCurrentPositionAsync({});
};

export const reverseGeocode = async (latitude: number, longitude: number) => {
  const results = await Location.reverseGeocodeAsync({ latitude, longitude });
  if (results.length > 0) {
    const { street, city, region, postalCode, country } = results[0];
    return `${street}, ${city}, ${region} ${postalCode}, ${country}`;
  }
  return 'Address not found';
};

// TODO: Implement geocoding (address to coordinates)
// TODO: Implement manual location selection