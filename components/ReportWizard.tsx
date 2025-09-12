import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

interface StepIndicatorProps {
  currentStep: number;
  totalSteps: number;
}

export const StepIndicator: React.FC<StepIndicatorProps> = ({
  currentStep,
  totalSteps,
}) => (
  <View className="flex-row justify-center items-center mb-6">
    {Array.from({ length: totalSteps }, (_, index) => (
      <View key={index} className="flex-row items-center">
        <View
          className={`w-8 h-8 rounded-full items-center justify-center ${
            index + 1 <= currentStep ? "bg-blue-600" : "bg-gray-300"
          }`}
        >
          <Text
            className={`text-sm font-semibold ${
              index + 1 <= currentStep ? "text-white" : "text-gray-600"
            }`}
          >
            {index + 1}
          </Text>
        </View>
        {index < totalSteps - 1 && (
          <View
            className={`w-8 h-0.5 mx-2 ${
              index + 1 < currentStep ? "bg-blue-600" : "bg-gray-300"
            }`}
          />
        )}
      </View>
    ))}
  </View>
);

interface CategorySelectorProps {
  categories: Record<string, { label: string; icon: string }>;
  selectedCategory: string;
  onSelect: (categoryKey: string) => void;
  error?: string;
}

export const CategorySelector: React.FC<CategorySelectorProps> = ({
  categories,
  selectedCategory,
  onSelect,
  error,
}) => (
  <View className="mb-6">
    <Text className="text-lg font-semibold text-gray-900 mb-3">
      Issue Category *
    </Text>
    <View className="space-y-2">
      {Object.entries(categories).map(([key, category]) => (
        <TouchableOpacity
          key={key}
          onPress={() => onSelect(key)}
          className={`flex-row items-center p-4 rounded-lg border ${
            selectedCategory === key
              ? "border-blue-500 bg-blue-50"
              : "border-gray-200 bg-white"
          }`}
        >
          <Ionicons
            name={category.icon as any}
            size={24}
            color={selectedCategory === key ? "#3b82f6" : "#6b7280"}
          />
          <Text
            className={`ml-3 text-base font-medium ${
              selectedCategory === key ? "text-blue-700" : "text-gray-900"
            }`}
          >
            {category.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
    {error ? <Text className="text-red-500 text-sm mt-1">{error}</Text> : null}
  </View>
);

interface PrioritySelectorProps {
  priorities: Record<
    string,
    {
      label: string;
      description: string;
      color: string;
      icon: string;
    }
  >;
  selectedPriority: string;
  onSelect: (priorityKey: string) => void;
}

export const PrioritySelector: React.FC<PrioritySelectorProps> = ({
  priorities,
  selectedPriority,
  onSelect,
}) => (
  <View className="mb-6">
    <Text className="text-lg font-semibold text-gray-900 mb-3">
      Priority Level
    </Text>
    <View className="space-y-3">
      {Object.entries(priorities).map(([key, priority]) => (
        <TouchableOpacity
          key={key}
          onPress={() => onSelect(key)}
          className={`p-4 rounded-lg border ${
            selectedPriority === key
              ? "border-blue-500 bg-blue-50"
              : "border-gray-200 bg-white"
          }`}
        >
          <View className="flex-row items-center">
            <Ionicons
              name={priority.icon as any}
              size={20}
              color={priority.color}
            />
            <View className="ml-3 flex-1">
              <Text
                className={`text-base font-medium ${
                  selectedPriority === key ? "text-blue-700" : "text-gray-900"
                }`}
              >
                {priority.label}
              </Text>
              <Text className="text-sm text-gray-600 mt-1">
                {priority.description}
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  </View>
);

interface QuickTemplateProps {
  templates: Record<string, { title: string }>;
  onSelect: (templateKey: string) => void;
}

export const QuickTemplateSelector: React.FC<QuickTemplateProps> = ({
  templates,
  onSelect,
}) => (
  <View className="mb-6">
    <Text className="text-lg font-semibold text-gray-900 mb-3">
      Quick Templates
    </Text>
    <Text className="text-sm text-gray-600 mb-4">
      Select a template to quickly fill out common issues
    </Text>
    <View className="flex-row flex-wrap gap-2">
      {Object.entries(templates).map(([key, template]) => (
        <TouchableOpacity
          key={key}
          onPress={() => onSelect(key)}
          className="bg-blue-50 border border-blue-200 rounded-lg px-3 py-2"
        >
          <Text className="text-blue-700 text-sm font-medium">
            {template.title}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  </View>
);

interface NavigationButtonsProps {
  currentStep: number;
  totalSteps: number;
  onBack: () => void;
  onNext: () => void;
}

export const NavigationButtons: React.FC<NavigationButtonsProps> = ({
  currentStep,
  totalSteps,
  onBack,
  onNext,
}) => (
  <View className="bg-white border-t border-gray-200 px-4 py-4">
    <View className="flex-row space-x-3">
      <TouchableOpacity
        onPress={onBack}
        className="flex-1 bg-gray-100 rounded-lg py-3 items-center"
      >
        <Text className="text-gray-700 font-semibold">
          {currentStep === 1 ? "Cancel" : "Back"}
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        onPress={onNext}
        className="flex-1 bg-blue-600 rounded-lg py-3 items-center"
      >
        <Text className="text-white font-semibold">
          {currentStep === totalSteps ? "Submit Report" : "Next"}
        </Text>
      </TouchableOpacity>
    </View>
  </View>
);
