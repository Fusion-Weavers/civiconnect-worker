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
          color="#0D9488" // teal-600
        />
      </TouchableOpacity>
      {isOpen && (
        <View className="mt-3">
          <Text className="text-slate-600 leading-relaxed">{answer}</Text>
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
        "Navigate to the 'Home' screen and tap on 'Report a New Issue'. Fill in the required details, attach a photo if possible, and confirm the location. Finally, tap the 'Submit' button.",
    },
    {
      question: "How can I track the status of my report?",
      answer:
        "Go to the 'Reports' tab from the bottom menu. You will see a list of all your submitted reports along with their current status (e.g., Reported, In Progress, Resolved).",
    },
    {
      question: "Is my personal information kept private?",
      answer:
        "Yes. You can choose to submit reports anonymously by enabling 'Anonymous Reporting' in your profile settings. For more details, please review our Privacy Policy.",
    },
  ];

  return (
    <View className="flex-1 bg-slate-100">
      <Stack.Screen
        options={{
          title: "Help & Support",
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
          {/* Video Tutorial Section */}
          <View className="bg-white p-5 rounded-2xl mb-6 shadow-sm">
            <Text className="text-xl font-bold text-slate-800 mb-4">
              Video Tutorial
            </Text>
            <TouchableOpacity
              className="bg-teal-50 p-4 rounded-xl flex-row items-center border border-teal-100"
              activeOpacity={0.7}
              onPress={handleTutorialLink}
            >
              <Ionicons name="logo-youtube" size={32} color="#0D9488" />
              <View className="ml-4 flex-1">
                <Text className="text-base font-semibold text-teal-800">
                  How to Submit a Report
                </Text>
                <Text className="text-sm text-teal-600">
                  Watch our step-by-step guide.
                </Text>
              </View>
              <Ionicons name="open-outline" size={20} color="#0D9488" />
            </TouchableOpacity>
          </View>

          {/* FAQ Section */}
          <View className="bg-white p-5 rounded-2xl mb-6 shadow-sm">
            <Text className="text-xl font-bold text-slate-800 mb-2">
              Frequently Asked Questions
            </Text>
            {faqs.map((faq, index) => (
              <FAQItem key={index} question={faq.question} answer={faq.answer} />
            ))}
          </View>

          {/* Contact Us Section */}
          <View className="bg-white p-5 rounded-2xl shadow-sm">
            <Text className="text-xl font-bold text-slate-800 mb-4">
              Still Need Help?
            </Text>
            <View className="flex-row items-center bg-teal-50 p-4 rounded-xl border border-teal-100">
              <Ionicons name="mail-outline" size={24} color="#0D9488" />
              <View className="ml-4">
                <Text className="text-base font-semibold text-teal-800">
                  Contact Support
                </Text>
                <Text className="text-sm text-teal-600">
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
