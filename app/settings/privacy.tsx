import { Ionicons } from "@expo/vector-icons";
import { Stack, router } from "expo-router";
import React from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";

// Reusable component for a policy section
const PolicySection = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <View className="mb-6">
    <Text className="text-xl font-bold text-teal-700 mb-3">{title}</Text>
    <Text className="text-base text-slate-600 leading-relaxed">{children}</Text>
  </View>
);

export default function PrivacyPolicyScreen() {
  return (
    <View className="flex-1 bg-slate-100">
      <Stack.Screen
        options={{
          title: "Privacy Policy",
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
          <View className="bg-white p-6 rounded-2xl shadow-sm">
            <Text className="text-sm text-slate-500 mb-6 text-right">
              Last updated: September 6, 2025
            </Text>

            <PolicySection title="Introduction">
              Welcome to Civic Report. We are committed to protecting your
              privacy. This Privacy Policy explains how we collect, use,
              disclose, and safeguard your information when you use our mobile
              application.
            </PolicySection>

            <PolicySection title="Information We Collect">
              We may collect information about you in a variety of ways. The
              information we may collect via the Application includes personal
              data such as your name and email, location data to tag reports,
              and photos you voluntarily provide when submitting a report.
            </PolicySection>

            <PolicySection title="How We Use Your Information">
              Having accurate information permits us to provide you with a
              smooth, efficient, and customized experience. Specifically, we may
              use information collected about you via the Application to forward
              your civic reports to the appropriate municipal authorities and
              notify you of status updates.
            </PolicySection>

            <PolicySection title="Data Sharing and Disclosure">
              We may share information we have collected about you in certain
              situations. Your information may be disclosed to municipal bodies
              and government agencies to address the issues you report. If you
              choose anonymous reporting, your personal identifiable
              information will not be shared.
            </PolicySection>

            <PolicySection title="Data Security">
              We use administrative, technical, and physical security measures
              to help protect your personal information. While we have taken
              reasonable steps to secure the personal information you provide to
              us, please be aware that no security measures are perfect or
              impenetrable.
            </PolicySection>

            <PolicySection title="Contact Us">
              If you have questions or comments about this Privacy Policy,
              please contact us at: privacy@civicreport.app
            </PolicySection>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
