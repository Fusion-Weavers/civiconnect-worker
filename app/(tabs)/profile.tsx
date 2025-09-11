// (tabs)/profile.tsx

import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import React, { FC, useEffect, useState } from "react";
import { useTranslation } from "react-i18next"; // Import useTranslation
import { Alert, Image, Modal, ScrollView, StatusBar, Text, TextInput, TouchableOpacity, View } from "react-native";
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

interface Achievement {
  level: number;
  reports: number;
  label: string;
  image: number;
}

interface BadgesModalContentProps {
  resolvedReports: number;
  achievements: Achievement[];
}

const BadgesModalContent: FC<BadgesModalContentProps> = ({ resolvedReports, achievements }) => {
  const { t } = useTranslation();
  return (
    <View>
      <Text className="text-xl font-bold text-slate-900 mb-4 text-center">{t('badgeCollectionTitle')}</Text>
      <ScrollView>
        <View className="flex-row flex-wrap justify-center gap-2">
          {achievements.map(ach => {
            const isUnlocked = resolvedReports >= ach.reports;
            return (
              <View key={ach.level} className={`items-center p-3 rounded-lg w-28 ${isUnlocked ? 'bg-emerald-50' : 'bg-slate-50'}`}>
                <Image source={ach.image} className={`w-20 h-20 mb-2 ${isUnlocked ? '' : 'opacity-20'}`} />
                <Text className="font-bold text-center text-slate-800 text-sm">{ach.label}</Text>
                <Text className="text-xs text-slate-500 text-center">{`${ach.reports} reports`}</Text>
                {isUnlocked && <Text className="text-xs mt-1 font-bold text-emerald-600">UNLOCKED</Text>}
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
};

// Language options mapping
const languageMap: { [key: string]: string } = {
  en: "English",
  hi: "हिन्दी (Hindi)",
  bn: "বাংলা (Bengali)",
};

export default function ProfileScreen() {
  const { t, i18n } = useTranslation(); // <-- Get translation function and i18n instance
  const { user, isAuthenticated, isLoading, logout, updateUser } = useAuth();
  const [notifications, setNotifications] = useState(user?.preferences?.notifications ?? true);
  const [isEditModalVisible, setEditModalVisible] = useState(false);
  const [badgesModalVisible, setBadgesModalVisible] = useState(false);
  const [languageModalVisible, setLanguageModalVisible] = useState(false); // <-- State for language modal
  const [newName, setNewName] = useState(user?.name || "");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [stats, setStats] = useState({ reports: 0, resolved: 0, pending: 0 });

  const achievements: Achievement[] = [
    { level: 1, reports: 1, label: 'First Report', image: require('../../assets/images/badges/level1.png') },
    { level: 2, reports: 5, label: 'Community Helper', image: require('../../assets/images/badges/level2.png') },
    { level: 3, reports: 10, label: 'Civic Star', image: require('../../assets/images/badges/level3.png') },
    { level: 4, reports: 20, label: 'Super Citizen', image: require('../../assets/images/badges/level4.png') },
    { level: 5, reports: 50, label: 'City Hero', image: require('../../assets/images/badges/level5.png') },
  ];

  const unlockedBadgesCount = achievements.filter(a => stats.resolved >= a.reports).length;

  useEffect(() => {
    if (user?.preferences) {
      setNotifications(user.preferences.notifications);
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
        if (report.status === 'Resolved') resolved++;
        else if (report.status === 'Reported' || report.status === 'In Progress') pending++;
      });
      setStats({ reports: reportsCount, resolved, pending });
    });

    return () => unsubscribe();
  }, [user]);

  const handlePreferenceChange = async (
    preferenceKey: 'notifications',
    value: boolean
  ) => {
    if (!user?.id) return;

    try {
      if (preferenceKey === 'notifications') setNotifications(value);
      const newPreferences = { ...user.preferences, [preferenceKey]: value };
      await userDB.update(user.id, { preferences: newPreferences });
      updateUser({ preferences: newPreferences });
      console.log(`Preference '${preferenceKey}' updated successfully.`);
    } catch (error) {
      console.error("Error updating preferences:", error);
      Alert.alert("Error", "Could not update your preferences. Please try again.");
      if (preferenceKey === 'notifications') setNotifications(!value);
    }
  };

  const handleSignOut = async () => {
    await logout();
    router.replace("/(auth)/login");
  };

  const handleSaveProfile = async () => {
    if (!user?.id) {
      Alert.alert("Error", "User not authenticated.");
      return;
    }
    if (newPassword && newPassword !== confirmPassword) {
      Alert.alert("Error", "Passwords do not match.");
      return;
    }
    try {
      if (newName !== user.name) {
        await AuthService.updateUserProfile(newName);
        await userDB.update(user.id, { name: newName });
        updateUser({ name: newName });
        Alert.alert("Success", "Your name has been updated.");
      }
      if (newPassword) {
        await AuthService.updatePassword(newPassword);
        Alert.alert("Success", "Your password has been updated.");
        setNewPassword("");
        setConfirmPassword("");
      }
      setEditModalVisible(false);
    } catch (error) {
      console.error("Error updating profile:", error);
      Alert.alert("Error", "Could not update your profile. Please try again later.");
    }
  };
  
  // <-- Function to change language
  const changeLanguage = (langCode: string) => {
    i18n.changeLanguage(langCode);
    setLanguageModalVisible(false);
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

  if (!user) return <LoadingScreen message="Loading user data..." />;

  return (
    <View className="flex-1 bg-slate-100">
      <StatusBar barStyle="light-content" />
      <View className="bg-teal-600 px-6 pb-6 pt-16 rounded-b-3xl">
        <View className="mb-6">
          <Text className="text-2xl font-bold text-white">{t('profileTitle')}</Text>
          <Text className="text-sm text-teal-100">{t('profileSubtitle')}</Text>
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
            <Text className="text-lg font-semibold text-slate-800 mb-4">{t('yourImpact')}</Text>
            <View className="flex-row justify-around items-center">
              <ImpactStat value={stats.reports} label={t('reports')} color="text-teal-600" />
              <ImpactStat value={stats.resolved} label={t('resolved')} color="text-emerald-500" />
              <ImpactStat value={stats.pending} label={t('pending')} color="text-amber-500" />
            </View>
          </View>

          <View className="bg-white rounded-2xl mb-6 shadow-sm">
            <ActionRow
              icon="ribbon-outline"
              label={t('badges')}
              value={`${unlockedBadgesCount}/${achievements.length}`}
              onPress={() => setBadgesModalVisible(true)}
            />
          </View>

          <View className="bg-white rounded-2xl mb-6 shadow-sm">
            <SettingRow icon="notifications-outline" label={t('notifications')} value={notifications} onValueChange={(val) => handlePreferenceChange('notifications', val)} />
            <ActionRow
              icon="language-outline"
              label={t('language')}
              value={languageMap[i18n.language]} // <-- Show current language
              onPress={() => setLanguageModalVisible(true)} // <-- Open language modal
            />
          </View>

          <View className="bg-white rounded-2xl mb-6 shadow-sm">
            <ActionRow icon="information-circle-outline" label={t('aboutUs')} onPress={() => router.push("/settings/about")} />
            <ActionRow icon="help-circle-outline" label={t('helpSupport')} onPress={() => router.push("/settings/help")} />
            <ActionRow icon="shield-checkmark-outline" label={t('privacyPolicy')} onPress={() => router.push("/settings/privacy")} />
          </View>

          <TouchableOpacity
            className="bg-white py-4 rounded-xl flex-row items-center justify-center shadow-sm"
            onPress={handleSignOut}
          >
            <Ionicons name="log-out-outline" size={20} color="#EF4444" />
            <Text className="text-red-500 font-semibold ml-2">{t('signOut')}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Edit Profile Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={isEditModalVisible}
        onRequestClose={() => setEditModalVisible(false)}
      >
        <View className="flex-1 justify-center items-center bg-black/50">
          <View className="bg-white rounded-2xl p-6 w-11/12">
            <Text className="text-xl font-bold text-slate-900 mb-4">{t('editProfileTitle')}</Text>
            <Text className="text-sm font-medium text-slate-600 mb-2">{t('nameLabel')}</Text>
            <TextInput
              className="bg-slate-100 border border-slate-200 rounded-xl p-4 text-base mb-4"
              value={newName}
              onChangeText={setNewName}
              placeholder={t('newNamePlaceholder')}
            />
            <Text className="text-sm font-medium text-slate-600 mb-2">{t('newPasswordLabel')}</Text>
            <TextInput
              className="bg-slate-100 border border-slate-200 rounded-xl p-4 text-base mb-4"
              value={newPassword}
              onChangeText={setNewPassword}
              placeholder={t('newPasswordPlaceholder')}
              secureTextEntry
            />
            <Text className="text-sm font-medium text-slate-600 mb-2">{t('confirmPasswordLabel')}</Text>
            <TextInput
              className="bg-slate-100 border border-slate-200 rounded-xl p-4 text-base mb-6"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder={t('confirmPasswordPlaceholder')}
              secureTextEntry
            />
            <View className="flex-row space-x-3">
              <TouchableOpacity
                className="flex-1 bg-slate-100 rounded-lg py-3 items-center"
                onPress={() => setEditModalVisible(false)}
              >
                <Text className="text-slate-700 font-semibold">{t('cancel')}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                className="flex-1 bg-teal-600 rounded-lg py-3 items-center"
                onPress={handleSaveProfile}
              >
                <Text className="text-white font-semibold">{t('save')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Badges Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={badgesModalVisible}
        onRequestClose={() => setBadgesModalVisible(false)}
      >
        <View className="flex-1 justify-center items-center bg-black/50 p-4">
          <View className="bg-white rounded-2xl p-6 w-full max-w-md">
            <BadgesModalContent resolvedReports={stats.resolved} achievements={achievements} />
            <TouchableOpacity
              className="mt-6 bg-slate-100 rounded-lg py-3 items-center"
              onPress={() => setBadgesModalVisible(false)}
            >
              <Text className="text-slate-700 font-semibold">{t('close')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Language Selection Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={languageModalVisible}
        onRequestClose={() => setLanguageModalVisible(false)}
      >
        <View className="flex-1 justify-end bg-black/50">
            <View className="bg-white rounded-t-2xl p-6 w-full">
                <Text className="text-xl font-bold text-slate-900 mb-4 text-center">{t('selectLanguage')}</Text>
                <TouchableOpacity onPress={() => changeLanguage('en')} className="py-4 border-b border-slate-200">
                    <Text className="text-center text-lg text-slate-700">{t('english')}</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => changeLanguage('hi')} className="py-4 border-b border-slate-200">
                    <Text className="text-center text-lg text-slate-700">{t('hindi')}</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => changeLanguage('bn')} className="py-4">
                    <Text className="text-center text-lg text-slate-700">{t('bengali')}</Text>
                </TouchableOpacity>
                 <TouchableOpacity
                    className="mt-6 bg-slate-100 rounded-lg py-3 items-center"
                    onPress={() => setLanguageModalVisible(false)}
                >
                    <Text className="text-slate-700 font-semibold">{t('cancel')}</Text>
                </TouchableOpacity>
            </View>
        </View>
      </Modal>
    </View>
  );
}