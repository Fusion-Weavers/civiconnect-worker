import { Ionicons } from "@expo/vector-icons";
import { Stack, router } from "expo-router";
import React from "react";
import { ScrollView, Text, View, TouchableOpacity, Image } from "react-native";
import { useTranslation } from "react-i18next";

// --- Reusable Member Card Component ---
const MemberCard = ({ member }: { member: any }) => (
  <View className="bg-white rounded-2xl p-6 mb-6 shadow-sm flex-row items-center">
    <Image source={member.avatar} className="w-16 h-16 rounded-full" />
    <View className="ml-4 flex-1">
      <Text className="text-xl font-bold text-slate-800">{member.name}</Text>
      <Text className="text-base text-slate-600 mt-1">{member.bio}</Text>
      <Text className="text-sm text-teal-600 mt-2 font-semibold">
        {member.work}
      </Text>
    </View>
  </View>
);

// --- Main Screen Component ---
export default function AboutUsScreen() {
  const { t } = useTranslation();

  // --- Data for Team Members ---
  // Moved inside the component to access the `t` function for translations.
  const teamMembers = [
    {
      name: "Md Rizwan Molla",
      bio: t("about_team_rizwan_bio"),
      work: t("about_team_rizwan_work"),
      avatar: require("../../assets/images/team/Rizwaan.jpg"),
    },
    {
      name: "Suhani Dhar",
      bio: t("about_team_suhani_bio"),
      work: t("about_team_suhani_work"),
      avatar: require("../../assets/images/team/Suhani.jpg"),
    },
    {
      name: "Mriganka Guha",
      bio: t("about_team_mriganka_bio"),
      work: t("about_team_mriganka_work"),
      avatar: require("../../assets/images/team/Mriganka.jpg"),
    },
    {
      name: "Mahika Das",
      bio: t("about_team_mahika_bio"),
      work: t("about_team_mahika_work"),
      avatar: require("../../assets/images/team/Mahika.jpg"),
    },
    {
      name: "Apurba Das",
      bio: t("about_team_apurba_bio"),
      work: t("about_team_apurba_work"),
      avatar: require("../../assets/images/team/Apurba.jpg"),
    },
    {
      name: "Subhrajeet Biswas",
      bio: t("about_team_subhrajeet_bio"),
      work: t("about_team_subhrajeet_work"),
      avatar: require("../../assets/images/team/Subhrajeet.jpg"),
    },
  ];

  return (
    <View className="flex-1 bg-slate-100">
      <Stack.Screen
        options={{
          title: t("about_title"),
          headerTitleStyle: {
            fontWeight: "bold",
            color: "white",
          },
          headerShadowVisible: false,
          headerStyle: { backgroundColor: "#0D9488" }, // bg-teal-600
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.back()} className="pl-4">
              <Ionicons name="arrow-back-outline" size={24} color="white" />
            </TouchableOpacity>
          ),
        }}
      />

      <ScrollView showsVerticalScrollIndicator={false}>
        <View className="p-6">
          <View className="items-center mb-8">
            <Image source={require("../../assets/images/logo.png")} className="w-40 h-40 mb-4" resizeMode="contain" />
            <Text className="text-3xl font-bold text-slate-800">{t("about_header")}</Text>
            <Text className="text-lg text-slate-600 mt-1 text-center">
              {t("about_subheader")}
            </Text>
          </View>
          {teamMembers.map((member, index) => (
            <MemberCard key={index} member={member} />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}