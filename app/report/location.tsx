import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Button, StyleSheet, Switch, Text, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocationStore } from '../../stores/locationStore';

const LocationScreen = () => {
  const {
    location,
    address,
    loading,
    error,
    anonymized,
    fetchLocation,
    setLocation,
    toggleAnonymized,
    permissionGranted,
  } = useLocationStore();

  const [manualSelection, setManualSelection] = useState(false);

  useEffect(() => {
  if (permissionGranted === null) {
    fetchLocation();
  }
}, [permissionGranted]);

  const handleManualSelect = () => {
    setManualSelection(true);
  };

  const onMarkerDragEnd = (e: any) => {
    const { latitude, longitude } = e.nativeEvent.coordinate;
    const newLocation = {
      coords: { latitude, longitude, altitude: null, accuracy: null, altitudeAccuracy: null, heading: null, speed: null },
      timestamp: Date.now(),
    };
    setLocation(newLocation);
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Report Location</Text>

      {loading && <ActivityIndicator size="large" color="#0000ff" />}

      {error && <Text style={styles.errorText}>{error}</Text>}

      {location && !manualSelection && (
        <View style={styles.locationContainer}>
          <Text style={styles.subHeader}>Current Location:</Text>
          <Text>Latitude: {location.coords.latitude.toFixed(5)}</Text>
          <Text>Longitude: {location.coords.longitude.toFixed(5)}</Text>
          <Text style={styles.addressText}>Address: {address || 'Fetching address...'}</Text>
          <Button title="Change Location Manually" onPress={handleManualSelect} />
        </View>
      )}

      {(manualSelection || !location && !error) && (
        <View style={styles.mapContainer}>
          <Text style={styles.mapInstructions}>
            {manualSelection ? 'Drag the marker to the exact location of the issue.' : 'Fetching location...'}
          </Text>
          {location && (
            <MapView
              style={styles.map}
              initialRegion={{
                latitude: location.coords.latitude,
                longitude: location.coords.longitude,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
              }}
            >
              <Marker
                draggable
                coordinate={{
                  latitude: location.coords.latitude,
                  longitude: location.coords.longitude,
                }}
                onDragEnd={onMarkerDragEnd}
                title="Issue Location"
              />
            </MapView>
          )}
           {address && <Text style={styles.addressText}>Address: {address}</Text>}
        </View>
      )}

      <View style={styles.anonymizeContainer}>
        <Text>Anonymize Location (hide exact spot)</Text>
        <Switch value={anonymized} onValueChange={toggleAnonymized} />
      </View>

      <View style={styles.navButtons}>
        <Button title="Back" onPress={() => router.back()} />
        <Button title="Next" onPress={() => router.back()} disabled={!location} />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  subHeader: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 10,
  },
  locationContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  addressText: {
    marginTop: 10,
    fontStyle: 'italic',
    textAlign: 'center',
  },
  errorText: {
    color: 'red',
    textAlign: 'center',
    marginBottom: 10,
  },
  mapContainer: {
    flex: 1,
    marginBottom: 20,
  },
  mapInstructions: {
    textAlign: 'center',
    marginBottom: 10,
  },
  map: {
    flex: 1,
  },
  anonymizeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    marginBottom: 20,
  },
  navButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
});

export default LocationScreen;
