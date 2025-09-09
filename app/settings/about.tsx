import { Ionicons } from "@expo/vector-icons";
import { Stack, router } from "expo-router";
import React from "react";
import { ScrollView, Text, View, TouchableOpacity } from "react-native";

const teamMembers = [
  {
    name: "Md Rizwan Molla",
    bio: "Full Stack Developer, Project Lead",
    work: "Led the project and developed the full-stack application for both Citizen and Admin platforms.",
    avatar: "person-circle-outline",
  },
  {
    name: "Suhani Dhar",
    bio: "Frontend Developer, Co-Lead",
    work: "Contributed to the frontend development of the Admin portal.",
    avatar: "person-circle-outline",
  },
  {
    name: "Mriganka Guha",
    bio: "Backend Developer",
    work: "Contributed to the backend development of the Admin portal.",
    avatar: "person-circle-outline",
  },
  {
    name: "Mahika Das",
    bio: "Full Stack Developer",
    work: "Contributed to the backend development of the Citizen app.",
    avatar: "person-circle-outline",
  },
  {
    name: "Apurba Das",
    bio: "Frontend Developer",
    work: "Contributed to the frontend development of the Citizen app.",
    avatar: "person-circle-outline",
  },
  {
    name: "Subhrajeet Biswas",
    bio: "Frontend Developer",
    work: "Contributed to the frontend development of the Admin portal.",
    avatar: "person-circle-outline",
  },
];

const MemberCard = ({ member }: { member: (typeof teamMembers)[0] }) => (
  <View className="bg-white rounded-2xl p-6 mb-6 shadow-sm flex-row items-center">
    <Ionicons name={member.avatar as any} size={64} color="#0D9488" />
    <View className="ml-4 flex-1">
      <Text className="text-xl font-bold text-slate-800">{member.name}</Text>
      <Text className="text-base text-slate-600 mt-1">{member.bio}</Text>
      <Text className="text-sm text-teal-600 mt-2 font-semibold">
        {member.work}
      </Text>
    </View>
  </View>
);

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
