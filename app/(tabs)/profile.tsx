import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import React, { FC, useEffect, useState } from "react";
import { Alert, Modal, ScrollView, StatusBar, Text, TextInput, TouchableOpacity, View } from "react-native";
import { ActionRow, SettingRow } from "../../components/InfoRows";
import { LoadingScreen } from "../../components/LoadingScreen";
import { useAuth } from "../../contexts/AuthContext";
import { AuthService } from "../../lib/auth";
import { userDB } from "../../lib/database";
import { db } from "../../lib/firebase";
import { IssueReport } from "../../types";

// Type Definition and Component for the Impact Stats
type ImpactStatProps = { value: number; label: string; color: string; };
const ImpactStat: FC<ImpactStatProps> = ({ value, label, color }) => (
  <View className="items-center">
    <Text className={`text-3xl font-bold ${color}`}>{value}</Text>
    <Text className="text-slate-500 text-sm mt-1">{label}</Text>
  </View>
);

export default function ProfileScreen() {
  const { user, isAuthenticated, isLoading, logout, updateUser } = useAuth();
  const [notifications, setNotifications] = useState(true);
  const [locationSharing, setLocationSharing] = useState(true);
  const [anonymousReporting, setAnonymousReporting] = useState(false);
  const [isEditModalVisible, setEditModalVisible] = useState(false);
  const [newName, setNewName] = useState(user?.name || "");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [stats, setStats] = useState({ reports: 0, resolved: 0, pending: 0 });

  useEffect(() => {
    if (user?.preferences) {
      setNotifications(user.preferences.notifications);
      setLocationSharing(user.preferences.locationSharing);
      setAnonymousReporting(user.preferences.anonymousReporting);
    }

    if (!user?.id) return;

    const reportsCollection = collection(db, "reports");
    const q = query(reportsCollection, where("reporter.userId", "==", user.id));

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      let resolved = 0;
      let pending = 0;
      const reportsCount = querySnapshot.size;

      querySnapshot.forEach((doc) => {
        const report = doc.data() as IssueReport;
        if (report.status === 'Resolved') {
          resolved++;
        } else if (report.status === 'Reported' || report.status === 'In Progress') {
          pending++;
        }
      });

      setStats({ reports: reportsCount, resolved, pending });
    });

    return () => unsubscribe();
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

  const handleSaveProfile = async () => {
    if (newName !== user?.name) {
      try {
        await AuthService.updateUserProfile(newName);
        await userDB.update(user!.id, { name: newName });
        updateUser({ name: newName });
        Alert.alert("Success", "Your name has been updated.");
      } catch (error) {
        console.error("Error updating name:", error);
        Alert.alert("Error", "Could not update your name.");
      }
    }

    if (newPassword) {
      if (newPassword !== confirmPassword) {
        Alert.alert("Error", "Passwords do not match.");
        return;
      }
      try {
        await AuthService.updatePassword(newPassword);
        Alert.alert("Success", "Your password has been updated.");
      } catch (error) {
        Alert.alert("Error", "Could not update your password. Please try again later.");
      }
    }

    setEditModalVisible(false);
  };

  if (isLoading) return <LoadingScreen message="Loading profile..." />;

  if (!isAuthenticated) {
    return (
      <View className="flex-1 justify-center items-center bg-slate-100 p-8">
        <Text className="text-2xl font-bold mb-4">Join the Community</Text>
        <Text className="text-slate-600 text-center mb-8">Sign in to track your impact and manage your profile.</Text>
        <TouchableOpacity
          className="bg-teal-600 w-full py-4 rounded-xl flex-row items-center justify-center"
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
    <View className="flex-1 bg-slate-100">
      <StatusBar barStyle="light-content" />
      <View className="bg-teal-600 px-6 pb-6 pt-16 rounded-b-3xl">
        <View className="mb-6">
          <Text className="text-2xl font-bold text-white">Profile</Text>
          <Text className="text-sm text-teal-100">Manage your account and preferences</Text>
        </View>
        <View className="flex-row items-center">
          <View className="border-4 border-teal-500 rounded-full">
            <View className="w-16 h-16 bg-teal-500 rounded-full items-center justify-center">
              <Ionicons name="person-outline" size={32} color="white" />
            </View>
          </View>
          <View className="ml-4 flex-1">
            <Text className="text-xl font-bold text-white shadow-sm">{user.name}</Text>
            <Text className="text-sm text-teal-100">{user.email}</Text>
          </View>
          <TouchableOpacity className="bg-teal-500 p-2 rounded-full" onPress={() => setEditModalVisible(true)}>
            <Ionicons name="pencil-outline" size={20} color="white" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View className="p-6 pb-12">
          <View className="bg-white p-4 rounded-2xl mb-6 shadow-sm">
            <Text className="text-lg font-semibold text-slate-800 mb-4">Your Impact</Text>
            <View className="flex-row justify-around">
              <ImpactStat value={stats.reports} label="Reports" color="text-teal-600" />
              <ImpactStat value={stats.resolved} label="Resolved" color="text-emerald-500" />
              <ImpactStat value={stats.pending} label="Pending" color="text-amber-500" />
            </View>
          </View>
          
          <View className="bg-white rounded-2xl mb-6 shadow-sm">
            <SettingRow icon="notifications-outline" label="Notifications" value={notifications} onValueChange={(val) => handlePreferenceChange(setNotifications, val)} />
            <SettingRow icon="location-outline" label="Location Sharing" value={locationSharing} onValueChange={(val) => handlePreferenceChange(setLocationSharing, val)} />
            <SettingRow icon="eye-off-outline" label="Anonymous Reporting" value={anonymousReporting} onValueChange={(val) => handlePreferenceChange(setAnonymousReporting, val)} />
          </View>
          
          <View className="bg-white rounded-2xl mb-6 shadow-sm">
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
            className="bg-white py-4 rounded-xl flex-row items-center justify-center shadow-sm"
            onPress={handleSignOut}
          >
            <Ionicons name="log-out-outline" size={20} color="#0D9488" />
            <Text className="text-red-600 font-semibold ml-2">Sign Out</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <Modal
        animationType="slide"
        transparent={true}
        visible={isEditModalVisible}
        onRequestClose={() => {
          setEditModalVisible(!isEditModalVisible);
        }}
      >
        <View className="flex-1 justify-center items-center bg-black/50">
          <View className="bg-white rounded-2xl p-6 w-11/12">
            <Text className="text-xl font-bold text-slate-900 mb-4">Edit Profile</Text>
            
            <Text className="text-sm font-medium text-slate-600 mb-2">Name</Text>
            <TextInput
              className="bg-slate-100 border border-slate-200 rounded-xl p-4 text-base mb-4"
              value={newName}
              onChangeText={setNewName}
              placeholder="Enter your new name"
            />

            <Text className="text-sm font-medium text-slate-600 mb-2">New Password</Text>
            <TextInput
              className="bg-slate-100 border border-slate-200 rounded-xl p-4 text-base mb-4"
              value={newPassword}
              onChangeText={setNewPassword}
              placeholder="Enter new password"
              secureTextEntry
            />

            <Text className="text-sm font-medium text-slate-600 mb-2">Confirm New Password</Text>
            <TextInput
              className="bg-slate-100 border border-slate-200 rounded-xl p-4 text-base mb-6"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="Confirm new password"
              secureTextEntry
            />

            <View className="flex-row space-x-3">
              <TouchableOpacity
                className="flex-1 bg-slate-100 rounded-lg py-3 items-center"
                onPress={() => setEditModalVisible(false)}
              >
                <Text className="text-slate-700 font-semibold">Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                className="flex-1 bg-teal-600 rounded-lg py-3 items-center"
                onPress={handleSaveProfile}
              >
                <Text className="text-white font-semibold">Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
