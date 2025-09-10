import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Linking,
  Modal,
  ScrollView,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocationStore } from "../../stores/locationStore";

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

  const [manualLat, setManualLat] = useState("");
  const [manualLng, setManualLng] = useState("");
  const [isModalVisible, setIsModalVisible] = useState(false);

  useEffect(() => {
    if (permissionGranted === null) {
      fetchLocation();
    }
  }, [permissionGranted, fetchLocation]);

  useEffect(() => {
    if (location) {
      setManualLat(location.coords.latitude.toString());
      setManualLng(location.coords.longitude.toString());
    }
  }, [location]);

  const handleConfirmManualCoords = () => {
    const lat = parseFloat(manualLat);
    const lng = parseFloat(manualLng);

    if (isNaN(lat) || isNaN(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      Alert.alert("Invalid Coordinates", "Please enter valid latitude (-90 to 90) and longitude (-180 to 180).");
      return;
    }

    setLocation({
      coords: {
        latitude: lat,
        longitude: lng,
        altitude: null,
        accuracy: null,
        altitudeAccuracy: null,
        heading: null,
        speed: null,
      },
      timestamp: Date.now(),
    });
    router.back();
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="bg-white border-b border-gray-200 px-4 py-3">
        <View className="flex-row items-center justify-between">
          <TouchableOpacity onPress={() => router.back()} className="p-2">
            <Ionicons name="arrow-back" size={24} color="#374151" />
          </TouchableOpacity>
          <Text className="text-lg font-semibold text-gray-900">
            Confirm Location
          </Text>
          <View className="w-10" />
        </View>
      </View>

      <ScrollView className="flex-1" contentContainerStyle={{ padding: 16 }}>
        <View className="bg-white rounded-2xl shadow-sm p-5 mb-6">
          <Text className="text-lg font-semibold text-gray-900 mb-4">
            Enter Coordinates
          </Text>

          <Text className="text-sm font-medium text-gray-600 mb-2">Latitude</Text>
          <TextInput
            placeholder="e.g., 28.6139"
            value={manualLat}
            onChangeText={setManualLat}
            keyboardType="numeric"
            className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-base mb-4"
          />

          <Text className="text-sm font-medium text-gray-600 mb-2">Longitude</Text>
          <TextInput
            placeholder="e.g., 77.2090"
            value={manualLng}
            onChangeText={setManualLng}
            keyboardType="numeric"
            className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-base mb-4"
          />

          <TouchableOpacity
            onPress={handleConfirmManualCoords}
            className="bg-teal-600 rounded-xl py-4 items-center mb-4"
          >
            <Text className="text-white font-semibold text-base">Confirm Coordinates</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setIsModalVisible(true)}
            className="mb-4"
          >
            <Text className="text-teal-600 text-center font-medium">
              Don't know the coordinates?
            </Text>
          </TouchableOpacity>
          
          {loading && <ActivityIndicator size="large" color="#0d9488" className="mb-4" />}
          {error && <Text className="text-red-500 text-center mb-4">{error}</Text>}

          <TouchableOpacity onPress={fetchLocation} className="bg-gray-100 rounded-xl p-4 items-center justify-center flex-row mb-4">
            <Ionicons name="location-sharp" size={20} color="#374151" />
            <Text className="text-gray-800 font-semibold ml-2">Use My Current Location</Text>
          </TouchableOpacity>

          {address && (
            <Text className="text-sm text-gray-600 text-center mb-4">
              Current Address: {address}
            </Text>
          )}
        </View>

        
      </ScrollView>

      <View className="bg-white border-t border-gray-200 px-6 py-4">
        <TouchableOpacity
          onPress={handleConfirmManualCoords}
          className="bg-teal-600 rounded-xl py-4 items-center"
        >
          <Text className="text-white font-semibold text-base">Confirm and Go Back</Text>
        </TouchableOpacity>
      </View>

      <Modal
        transparent={true}
        visible={isModalVisible}
        animationType="fade"
        onRequestClose={() => setIsModalVisible(false)}
      >
        <View className="flex-1 justify-center items-center bg-black/50 p-6">
          <View className="bg-white rounded-lg p-6 w-full max-w-sm">
            <Text className="text-xl font-bold mb-4 text-gray-900">Find Coordinates</Text>
            <Text className="mb-4 text-gray-700">
              Click the link below to open a map. Find the location of the issue, then copy and paste the latitude and longitude into the input fields.
            </Text>
            <TouchableOpacity onPress={() => Linking.openURL('https://www.gps-coordinates.net/map/country/IN')}>
              <Text className="text-blue-600 underline font-semibold text-lg text-center py-3">
                Open GPS Coordinates Map
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setIsModalVisible(false)}
              className="bg-gray-100 rounded-lg py-3 items-center mt-4"
            >
              <Text className="text-gray-800 font-semibold">Back</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default LocationScreen;