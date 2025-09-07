import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { FC, useEffect, useState } from "react";
import { ScrollView, StatusBar, Text, TouchableOpacity, View } from "react-native";
import { ActionRow, SettingRow } from "../../components/InfoRows";
import { LoadingScreen } from "../../components/LoadingScreen";
import { useAuth } from "../../contexts/AuthContext";

// Type Definition and Component for the Impact Stats
type ImpactStatProps = { value: number; label: string; color: string; };
const ImpactStat: FC<ImpactStatProps> = ({ value, label, color }) => (
  <View className="items-center">
    <Text className={`text-3xl font-bold ${color}`}>{value}</Text>
    <Text className="text-slate-500 text-sm mt-1">{label}</Text>
  </View>
);

export default function ProfileScreen() {
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const [notifications, setNotifications] = useState(true);
  const [locationSharing, setLocationSharing] = useState(true);
  const [anonymousReporting, setAnonymousReporting] = useState(false);

  useEffect(() => {
    if (user?.preferences) {
      setNotifications(user.preferences.notifications);
      setLocationSharing(user.preferences.locationSharing);
      setAnonymousReporting(user.preferences.anonymousReporting);
    }
  }, [user]);

  const handlePreferenceChange = (
    setter: React.Dispatch<React.SetStateAction<boolean>>,
    value: boolean
  ) => {
    setter(value);
  };

  const handleSignOut = async () => {
    await logout();
    router.replace("/(auth)/login");
  };

  if (isLoading) return <LoadingScreen message="Loading profile..." />;

  if (!isAuthenticated) {
    return (
      <View className="flex-1 justify-center items-center bg-slate-50 p-8">
        <Text className="text-2xl font-bold mb-4">Join the Community</Text>
        <Text className="text-slate-600 text-center mb-8">Sign in to track your impact and manage your profile.</Text>
        <TouchableOpacity
          className="bg-[#D2812F] w-full py-4 rounded-xl flex-row items-center justify-center"
          onPress={() => router.push("/(auth)/login")}
        >
          <Ionicons name="log-in-outline" size={20} color="white" />
          <Text className="text-white font-semibold ml-2">Sign In or Register</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!user) {
    return <LoadingScreen message="Loading user data..." />;
  }

  return (
    <View className="flex-1 bg-secondary">
      <StatusBar barStyle="light-content" />
      <View className="bg-primary px-6 pb-6 pt-16 rounded-b-3xl">
        <View className="mb-6">
          <Text className="text-2xl font-bold text-white/90">Profile</Text>
          <Text className="text-sm text-white/70">Manage your account and preferences</Text>
        </View>
        <View className="flex-row items-center">
          <View className="border-4 border-white/30 rounded-full">
            <View className="w-16 h-16 bg-white/30 rounded-full items-center justify-center">
              <Ionicons name="person-outline" size={32} color="white" />
            </View>
          </View>
          <View className="ml-4 flex-1">
            <Text className="text-xl font-bold text-white shadow-sm">{user.name}</Text>
            <Text className="text-sm text-white/80">{user.email}</Text>
          </View>
          <TouchableOpacity className="bg-white/20 p-2 rounded-full">
            <Ionicons name="pencil-outline" size={20} color="white" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View className="p-6 pb-12">
          <View className="bg-white/80 p-4 rounded-2xl mb-6">
            <Text className="text-lg font-semibold text-slate-800 mb-4">Your Impact</Text>
            <View className="flex-row justify-around">
              <ImpactStat value={0} label="Reports" color="text-primary" />
              <ImpactStat value={0} label="Resolved" color="text-success" />
              <ImpactStat value={0} label="Pending" color="text-warning" />
            </View>
          </View>
          
          <View className="bg-white/80 rounded-2xl mb-6">
            <SettingRow icon="notifications-outline" label="Notifications" value={notifications} onValueChange={(val) => handlePreferenceChange(setNotifications, val)} />
            <SettingRow icon="location-outline" label="Location Sharing" value={locationSharing} onValueChange={(val) => handlePreferenceChange(setLocationSharing, val)} />
            <SettingRow icon="eye-off-outline" label="Anonymous Reporting" value={anonymousReporting} onValueChange={(val) => handlePreferenceChange(setAnonymousReporting, val)} />
          </View>
          
          <View className="bg-white/80 rounded-2xl mb-6">
            <ActionRow 
              icon="help-circle-outline" 
              label="Help & Support" 
              onPress={() => router.push("/settings/help")} 
            />
            <ActionRow 
              icon="shield-checkmark-outline" 
              label="Privacy Policy" 
              onPress={() => router.push("/settings/privacy")} 
            />
          </View>
          
          <TouchableOpacity
            className="bg-white/80 py-4 rounded-xl flex-row items-center justify-center"
            onPress={handleSignOut}
          >
            <Ionicons name="log-out-outline" size={20} color="#ef4444" />
            <Text className="text-danger font-semibold ml-2">Sign Out</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}