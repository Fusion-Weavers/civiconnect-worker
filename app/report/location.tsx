import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import MapView, { Marker, Region } from "react-native-maps";
import { SafeAreaView } from "react-native-safe-area-context";
import { MAP_CONFIG } from "../../constants";
import { LocationData, locationService } from "../../lib/locationService";

const { width, height } = Dimensions.get("window");

export default function LocationPickerScreen() {
  const params = useLocalSearchParams();
  const [selectedLocation, setSelectedLocation] = useState<LocationData | null>(
    null
  );
  const [region, setRegion] = useState<Region>(MAP_CONFIG.DEFAULT_REGION);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [isLoadingAddress, setIsLoadingAddress] = useState(false);
  const [searchAddress, setSearchAddress] = useState("");
  const [isAnonymized, setIsAnonymized] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  useEffect(() => {
    // Try to get current location on mount
    getCurrentLocation();
  }, []);

  const getCurrentLocation = async () => {
    setIsLoadingLocation(true);
    setLocationError(null);

    try {
      const location = await locationService.getCurrentLocation();
      if (location) {
        setSelectedLocation(location);
        setRegion({
          latitude: location.latitude,
          longitude: location.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        });
      }
    } catch (error) {
      console.error("Error getting current location:", error);
      setLocationError(
        error instanceof Error ? error.message : "Failed to get location"
      );

      // Show permission dialog if needed
      const permission = await locationService.checkLocationPermission();
      if (!permission.granted && permission.canAskAgain) {
        const granted = await locationService.showLocationPermissionDialog();
        if (granted) {
          getCurrentLocation(); // Retry
        }
      }
    } finally {
      setIsLoadingLocation(false);
    }
  };

  const handleMapPress = async (event: any) => {
    const { latitude, longitude } = event.nativeEvent.coordinate;

    setIsLoadingAddress(true);
    try {
      const address = await locationService.reverseGeocode(latitude, longitude);
      const newLocation: LocationData = {
        latitude,
        longitude,
        address,
      };

      setSelectedLocation(newLocation);
      setLocationError(null);
    } catch (error) {
      console.error("Error reverse geocoding:", error);
      // Still set location even if address lookup fails
      setSelectedLocation({
        latitude,
        longitude,
        address: `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`,
      });
    } finally {
      setIsLoadingAddress(false);
    }
  };

  const handleAddressSearch = async () => {
    if (!searchAddress.trim()) {
      Alert.alert("Error", "Please enter an address to search");
      return;
    }

    setIsLoadingAddress(true);
    try {
      const results = await locationService.geocodeAddress(searchAddress);
      if (results.length > 0) {
        const location = results[0];
        setSelectedLocation(location);
        setRegion({
          latitude: location.latitude,
          longitude: location.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        });
        setLocationError(null);
      } else {
        Alert.alert("Not Found", "Could not find the specified address");
      }
    } catch (error) {
      console.error("Error geocoding address:", error);
      Alert.alert("Error", "Failed to search for address. Please try again.");
    } finally {
      setIsLoadingAddress(false);
    }
  };

  const handleConfirmLocation = () => {
    if (!selectedLocation) {
      Alert.alert("Error", "Please select a location first");
      return;
    }

    if (!locationService.validateLocation(selectedLocation)) {
      Alert.alert("Error", "Invalid location coordinates");
      return;
    }

    let finalLocation = selectedLocation;

    // Apply anonymization if requested
    if (isAnonymized) {
      finalLocation = locationService.anonymizeLocation(selectedLocation);
    }

    // TODO: Pass location back to report creation
    console.log("Selected location:", finalLocation);

    Alert.alert(
      "Location Confirmed",
      `Location: ${
        finalLocation.address || "Unknown address"
      }\nCoordinates: ${finalLocation.latitude.toFixed(
        6
      )}, ${finalLocation.longitude.toFixed(6)}${
        isAnonymized ? " (Anonymized)" : ""
      }`,
      [{ text: "OK", onPress: () => router.back() }]
    );
  };

  const renderLocationInfo = () => {
    if (!selectedLocation) return null;

    return (
      <View className="bg-white border-t border-gray-200 p-4">
        <Text className="text-lg font-semibold text-gray-900 mb-2">
          Selected Location
        </Text>

        {isLoadingAddress ? (
          <View className="flex-row items-center">
            <ActivityIndicator size="small" color="#3b82f6" />
            <Text className="ml-2 text-gray-600">Getting address...</Text>
          </View>
        ) : (
          <>
            <Text className="text-gray-700 mb-1">
              {selectedLocation.address || "Address not available"}
            </Text>
            <Text className="text-sm text-gray-500 mb-4">
              {selectedLocation.latitude.toFixed(6)},{" "}
              {selectedLocation.longitude.toFixed(6)}
            </Text>
          </>
        )}

        {/* Privacy Options */}
        <View className="flex-row items-center justify-between mb-4 p-3 bg-gray-50 rounded-lg">
          <View className="flex-1">
            <Text className="text-base font-medium text-gray-900">
              Anonymize Location
            </Text>
            <Text className="text-sm text-gray-600 mt-1">
              Reduce location precision for privacy
            </Text>
          </View>
          <Switch
            value={isAnonymized}
            onValueChange={setIsAnonymized}
            trackColor={{ false: "#d1d5db", true: "#3b82f6" }}
            thumbColor={isAnonymized ? "#ffffff" : "#f3f4f6"}
          />
        </View>

        {isAnonymized && (
          <View className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
            <View className="flex-row items-center">
              <Ionicons name="shield-checkmark" size={16} color="#3b82f6" />
              <Text className="ml-2 text-sm text-blue-700 font-medium">
                Privacy Protection Enabled
              </Text>
            </View>
            <Text className="text-xs text-blue-600 mt-1">
              Your exact location will be anonymized to protect your privacy
              while still providing useful location data.
            </Text>
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header */}
      <View className="bg-white border-b border-gray-200 px-4 py-3">
        <View className="flex-row items-center justify-between">
          <TouchableOpacity onPress={() => router.back()} className="p-2">
            <Ionicons name="arrow-back" size={24} color="#374151" />
          </TouchableOpacity>
          <Text className="text-lg font-semibold text-gray-900">
            Select Location
          </Text>
          <View className="w-10" />
        </View>
      </View>

      {/* Search Bar */}
      <View className="bg-white border-b border-gray-200 px-4 py-3">
        <View className="flex-row items-center space-x-2">
          <View className="flex-1 flex-row items-center bg-gray-100 rounded-lg px-3 py-2">
            <Ionicons name="search" size={20} color="#6b7280" />
            <TextInput
              value={searchAddress}
              onChangeText={setSearchAddress}
              placeholder="Search for an address..."
              className="flex-1 ml-2 text-base"
              returnKeyType="search"
              onSubmitEditing={handleAddressSearch}
            />
          </View>
          <TouchableOpacity
            onPress={handleAddressSearch}
            disabled={isLoadingAddress}
            className="bg-blue-600 rounded-lg px-4 py-2"
          >
            {isLoadingAddress ? (
              <ActivityIndicator size="small" color="white" />
            ) : (
              <Text className="text-white font-medium">Search</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Location Controls */}
      <View className="bg-white border-b border-gray-200 px-4 py-3">
        <View className="flex-row items-center justify-between">
          <TouchableOpacity
            onPress={getCurrentLocation}
            disabled={isLoadingLocation}
            className="flex-row items-center bg-blue-50 border border-blue-200 rounded-lg px-3 py-2"
          >
            {isLoadingLocation ? (
              <ActivityIndicator size="small" color="#3b82f6" />
            ) : (
              <Ionicons name="locate" size={20} color="#3b82f6" />
            )}
            <Text className="ml-2 text-blue-700 font-medium">
              {isLoadingLocation
                ? "Getting Location..."
                : "Use Current Location"}
            </Text>
          </TouchableOpacity>

          {locationError && (
            <View className="flex-1 ml-3">
              <Text className="text-red-500 text-sm">{locationError}</Text>
            </View>
          )}
        </View>
      </View>

      {/* Map */}
      <View className="flex-1">
        <MapView
          style={{ width, height: height * 0.5 }}
          region={region}
          onRegionChangeComplete={setRegion}
          onPress={handleMapPress}
          showsUserLocation={true}
          showsMyLocationButton={false}
          showsCompass={true}
          showsScale={true}
        >
          {selectedLocation && (
            <Marker
              coordinate={{
                latitude: selectedLocation.latitude,
                longitude: selectedLocation.longitude,
              }}
              title="Selected Location"
              description={selectedLocation.address}
              pinColor="#3b82f6"
            />
          )}
        </MapView>

        {/* Map Instructions */}
        <View className="absolute top-4 left-4 right-4">
          <View className="bg-white bg-opacity-90 rounded-lg p-3 shadow-sm">
            <Text className="text-sm text-gray-700 text-center">
              Tap on the map to select a location or use the search bar above
            </Text>
          </View>
        </View>
      </View>

      {/* Location Info and Confirm Button */}
      {renderLocationInfo()}

      {/* Confirm Button */}
      <View className="bg-white border-t border-gray-200 px-4 py-4">
        <TouchableOpacity
          onPress={handleConfirmLocation}
          disabled={!selectedLocation}
          className={`rounded-lg py-3 items-center ${
            selectedLocation ? "bg-blue-600" : "bg-gray-300"
          }`}
        >
          <Text
            className={`font-semibold ${
              selectedLocation ? "text-white" : "text-gray-500"
            }`}
          >
            Confirm Location
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
