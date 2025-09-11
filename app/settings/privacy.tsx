import { Ionicons } from "@expo/vector-icons";
import { Stack, router } from "expo-router";
import React from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useTranslation } from "react-i18next";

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
    <View>
      {typeof children === "string" ? (
        <Text className="text-base text-slate-600 leading-relaxed">
          {children}
        </Text>
      ) : (
        children
      )}
    </View>
  </View>
);

export default function PrivacyPolicyScreen() {
  const { t } = useTranslation();

  return (
    <View className="flex-1 bg-slate-100">
      <Stack.Screen
        options={{
          title: t("privacy_title"),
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
              {t("privacy_last_updated", { date: "September 11, 2025" })}
            </Text>

            <PolicySection title={t("privacy_intro_title")}>
              {t("privacy_intro_body")}
            </PolicySection>

            <PolicySection title={t("privacy_collect_title")}>
              {t("privacy_collect_body")}
            </PolicySection>

            <PolicySection title={t("privacy_use_title")}>
              {t("privacy_use_body")}
            </PolicySection>

            <PolicySection title={t("privacy_sharing_title")}>
              {t("privacy_sharing_body")}
            </PolicySection>

            <PolicySection title={t("privacy_security_title")}>
              {t("privacy_security_body")}
            </PolicySection>

            <PolicySection title={t("privacy_contact_title")}>
              <Text className="text-base text-slate-600 leading-relaxed">
                {t("privacy_contact_body")} privacy@civicreport.app
              </Text>
            </PolicySection>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
