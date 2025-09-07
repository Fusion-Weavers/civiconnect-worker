import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Button, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import MapView, { Region } from 'react-native-maps';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocationStore } from '../../stores/locationStore';

const DEFAULT_REGION = {
  latitude: 20.5937,
  longitude: 78.9629,
  latitudeDelta: 0.5,
  longitudeDelta: 0.5,
};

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
  const [mapRegion, setMapRegion] = useState<Region>(DEFAULT_REGION);
  const mapRef = useRef<MapView>(null);

  useEffect(() => {
    if (permissionGranted === null) {
      fetchLocation();
    }
  }, [permissionGranted]);

  // Set map region to current location when available
  useEffect(() => {
    if (location && !manualSelection) {
      setMapRegion({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });
    }
  }, [location, manualSelection]);

  const handleManualSelect = () => {
    setManualSelection(true);
    // If location exists, center map there, else use default
    setMapRegion(location
      ? {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }
      : DEFAULT_REGION
    );
  };

  const handleConfirmManual = () => {
    setLocation({
      coords: {
        latitude: mapRegion.latitude,
        longitude: mapRegion.longitude,
        altitude: null,
        accuracy: null,
        altitudeAccuracy: null,
        heading: null,
        speed: null,
      },
      timestamp: Date.now(),
    });
    setManualSelection(false);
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

      {(manualSelection || (!location && !error)) && (
        <View style={styles.mapContainer}>
          <Text style={styles.mapInstructions}>
            {manualSelection
              ? 'Move the map so the red marker points to the issue location, then confirm.'
              : 'Fetching location...'}
          </Text>
          <View style={{ flex: 1 }}>
            <MapView
              ref={mapRef}
              style={styles.map}
              initialRegion={mapRegion}
              region={mapRegion}
              onRegionChangeComplete={region => setMapRegion(region)}
              showsUserLocation={!manualSelection}
              showsMyLocationButton={!manualSelection}
              scrollEnabled={manualSelection}
              zoomEnabled={manualSelection}
            />
            {/* Centered red marker */}
            {manualSelection && (
              <Ionicons
                name="location-sharp"
                size={40}
                color="red"
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  marginLeft: -20,
                  marginTop: -40,
                  zIndex: 10,
                  elevation: 10,
                }}
              />
            )}
          </View>
          {manualSelection && (
            <TouchableOpacity
              style={styles.confirmButton}
              onPress={handleConfirmManual}
            >
              <Text style={styles.confirmButtonText}>Confirm Location</Text>
            </TouchableOpacity>
          )}
          {address && !manualSelection && (
            <Text style={styles.addressText}>Address: {address}</Text>
          )}
        </View>
      )}

      {!location && !loading && !error && !manualSelection && (
        <View style={{ alignItems: 'center', marginVertical: 20 }}>
          <Text style={{ marginBottom: 10 }}>Location not found.</Text>
          <Button title="Select Location Manually" onPress={handleManualSelect} />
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
  confirmButton: {
    backgroundColor: '#2563eb',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 12,
    marginHorizontal: 40,
  },
  confirmButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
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
