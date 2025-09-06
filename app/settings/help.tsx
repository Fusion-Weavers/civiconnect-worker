import { Ionicons } from "@expo/vector-icons";
import { Stack, router } from "expo-router";
import React, { useState } from "react";
import {
  Linking,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

// Reusable component for an expandable FAQ item
const FAQItem = ({ question, answer }: { question: string; answer: string }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <View className="border-b border-slate-200 py-4">
      <TouchableOpacity
        className="flex-row justify-between items-center"
        onPress={() => setIsOpen(!isOpen)}
        activeOpacity={0.7}
      >
        <Text className="text-base font-semibold text-slate-800 flex-1 pr-2">
          {question}
        </Text>
        <Ionicons
          name={isOpen ? "chevron-up-outline" : "chevron-down-outline"}
          size={20}
          color="#64748b"
        />
      </TouchableOpacity>
      {isOpen && (
        <View className="mt-2">
          <Text className="text-slate-600">{answer}</Text>
        </View>
      )}
    </View>
  );
};

export default function HelpAndSupportScreen() {
  const tutorialUrl = "https://www.youtube.com/watch?v=your_video_id_here";

  const handleTutorialLink = async () => {
    const supported = await Linking.canOpenURL(tutorialUrl);
    if (supported) {
      await Linking.openURL(tutorialUrl);
    } else {
      console.log(`Don't know how to open this URL: ${tutorialUrl}`);
    }
  };

  const faqs = [
    {
      question: "How do I submit a new report?",
      answer:
        "Navigate to the 'New Report' tab from the bottom menu. Fill in the required details, attach a photo if possible, and set the location. Finally, tap the 'Submit' button.",
    },
    {
      question: "How can I track the status of my report?",
      answer:
        "Go to the 'My Reports' tab. You will see a list of all your submitted reports along with their current status (e.g., Pending, In Progress, Resolved).",
    },
    {
      question: "Is my personal information kept private?",
      answer:
        "Yes. You can choose to submit reports anonymously by enabling 'Anonymous Reporting' in your profile settings. For more details, please review our Privacy Policy.",
    },
  ];

  return (
    <View className="flex-1 bg-slate-50">
      <Stack.Screen
        options={{
          title: "Help & Support",
          headerTitleStyle: {
            fontWeight: "bold",
            color: "#1e293b", // text-slate-800
          },
          headerShadowVisible: false,
          headerStyle: { backgroundColor: "#f8fafc" }, // bg-slate-50
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.back()} className="pl-4">
              <Ionicons name="arrow-back-outline" size={24} color="#334155" />
            </TouchableOpacity>
          ),
        }}
      />

      <ScrollView showsVerticalScrollIndicator={false}>
        <View className="p-6">
          {/* Video Tutorial Section */}
          <View className="bg-white p-4 rounded-2xl mb-6">
            <Text className="text-lg font-bold text-slate-800 mb-4">
              Video Tutorials
            </Text>
            <TouchableOpacity
              className="bg-slate-100 p-4 rounded-xl flex-row items-center"
              activeOpacity={0.7}
              onPress={handleTutorialLink}
            >
              <Ionicons name="logo-youtube" size={32} color="#ff0000" />
              <View className="ml-4 flex-1">
                <Text className="text-base font-semibold text-slate-800">
                  How to Submit a Report
                </Text>
                <Text className="text-sm text-slate-500">
                  Watch our step-by-step guide.
                </Text>
              </View>
              <Ionicons name="open-outline" size={20} color="#64748b" />
            </TouchableOpacity>
          </View>

          {/* FAQ Section */}
          <View className="bg-white p-4 rounded-2xl mb-6">
            <Text className="text-lg font-bold text-slate-800 mb-2">
              Frequently Asked Questions
            </Text>
            {faqs.map((faq, index) => (
              <FAQItem key={index} question={faq.question} answer={faq.answer} />
            ))}
          </View>

          {/* Contact Us Section */}
          <View className="bg-white p-4 rounded-2xl">
            <Text className="text-lg font-bold text-slate-800 mb-4">
              Still need help?
            </Text>
            <View className="flex-row items-center bg-slate-100 p-4 rounded-xl">
              <Ionicons name="mail-outline" size={24} color="#334155" />
              <View className="ml-4">
                <Text className="text-base font-semibold text-slate-800">
                  Contact Support
                </Text>
                <Text className="text-sm text-slate-500">
                  support@civicreport.app
                </Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
