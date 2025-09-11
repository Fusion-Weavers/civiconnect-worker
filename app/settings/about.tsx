import { Ionicons } from "@expo/vector-icons";
import { Stack, router } from "expo-router";
import React from "react";
import { ScrollView, Text, View, TouchableOpacity, Image } from "react-native";

// --- Data for Team Members ---
// This now uses `require` to load your local images.
// Ensure the path is correct relative to this `about.tsx` file.
const teamMembers = [
  {
    name: "Md Rizwan Molla",
    bio: "Full Stack Developer, Project Lead",
    work: "Led the project and developed the full-stack application for both Citizen and Admin platforms.",
    avatar: require("../../assets/images/team/Rizwaan.jpg"),
  },
  {
    name: "Suhani Dhar",
    bio: "Frontend Developer, Co-Lead",
    work: "Contributed to the frontend development of the Admin portal.",
    avatar: require("../../assets/images/team/Suhani.jpg"),
  },
  {
    name: "Mriganka Guha",
    bio: "Backend Developer",
    work: "Contributed to the backend development of the Admin portal.",
    avatar: require("../../assets/images/team/Mriganka.jpg"),
  },
  {
    name: "Mahika Das",
    bio: "Full Stack Developer",
    work: "Contributed to the backend development of the Citizen app.",
    avatar: require("../../assets/images/team/Mahika.jpg"),
  },
  {
    name: "Apurba Das",
    bio: "Frontend Developer",
    work: "Contributed to the frontend development of the Citizen app.",
    avatar: require("../../assets/images/team/Apurba.jpg"),
  },
  {
    name: "Subhrajeet Biswas",
    bio: "Frontend Developer",
    work: "Contributed to the frontend development of the Admin portal.",
    avatar: require("../../assets/images/team/Subhrajeet.jpg"),
  },
];


// --- Reusable Member Card Component ---
// This uses the <Image> component with local assets.
const MemberCard = ({ member }: { member: (typeof teamMembers)[0] }) => (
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
  return (
    <View className="flex-1 bg-slate-100">
      <Stack.Screen
        options={{
          title: "About Us",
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
            <Text className="text-3xl font-bold text-slate-800">Our Team</Text>
            <Text className="text-lg text-slate-600 mt-1">
              Meet the people behind Civic Report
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