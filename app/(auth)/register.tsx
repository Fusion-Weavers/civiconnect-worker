import { Link, router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useAuth } from "../../contexts/AuthContext";
import { User, ValidationError } from "../../types";
import { userRegistrationRules, validateForm } from "../../utils/validation";

interface RegisterForm {
  name: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  notifications: boolean;
  locationSharing: boolean;
  anonymousReporting: boolean;
}

export default function RegisterScreen() {
  const { register, isLoading } = useAuth();
  const [form, setForm] = useState<RegisterForm>({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    notifications: true,
    locationSharing: true,
    anonymousReporting: false,
  });
  const [errors, setErrors] = useState<ValidationError[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const registerValidationRules = {
    ...userRegistrationRules,
    confirmPassword: (value: string) => {
      if (!value) {
        return "Please confirm your password";
      }
      if (value !== form.password) {
        return "Passwords do not match";
      }
      return null;
    },
    // Preference fields don't need validation (they're booleans with defaults)
    notifications: () => null,
    locationSharing: () => null,
    anonymousReporting: () => null,
  };

  const getFieldError = (field: string): string | undefined => {
    return errors.find((error) => error.field === field)?.message;
  };

  const handleInputChange = (
    field: keyof RegisterForm,
    value: string | boolean
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    // Clear field error when user starts typing
    if (errors.some((error) => error.field === field)) {
      setErrors((prev) => prev.filter((error) => error.field !== field));
    }
  };

  const handleRegister = async () => {
    try {
      setIsSubmitting(true);

      // Validate form
      const validationErrors = validateForm(form, registerValidationRules);

      // Additional validation: at least email or phone required
      if (!form.email && !form.phone) {
        validationErrors.push({
          field: "contact",
          message: "Please provide either email or phone number",
        });
      }

      if (validationErrors.length > 0) {
        setErrors(validationErrors);
        return;
      }

      // Clear any existing errors
      setErrors([]);

      // Prepare user data
      const userData: Partial<User> = {
        name: form.name.trim(),
        email: form.email.trim() || undefined,
        phone: form.phone.trim() || undefined,
        preferences: {
          notifications: form.notifications,
          locationSharing: form.locationSharing,
          anonymousReporting: form.anonymousReporting,
        },
      };

      // Attempt registration
      await register(userData, form.password);

      // Navigate to main app on success
      router.replace("/(tabs)");
    } catch (error) {
      console.error("Registration error:", error);
      Alert.alert(
        "Registration Failed",
        "Unable to create account. Please try again.",
        [{ text: "OK" }]
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1"
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
        className="flex-1 bg-gray-50"
      >
        <View className="flex-1 px-6 py-12">
          {/* Header */}
          <View className="mb-8">
            <Text className="text-3xl font-bold text-gray-900 text-center mb-2">
              Create Account
            </Text>
            <Text className="text-gray-600 text-center">
              Join the community to report civic issues
            </Text>
          </View>

          {/* Registration Form */}
          <View className="space-y-4">
            {/* Name Input */}
            <View>
              <Text className="text-sm font-medium text-gray-700 mb-2">
                Full Name *
              </Text>
              <TextInput
                className={`w-full px-4 py-3 border rounded-lg bg-white ${
                  getFieldError("name") ? "border-red-500" : "border-gray-300"
                }`}
                placeholder="Enter your full name"
                value={form.name}
                onChangeText={(value) => handleInputChange("name", value)}
                autoCapitalize="words"
                autoComplete="name"
                editable={!isSubmitting && !isLoading}
              />
              {getFieldError("name") && (
                <Text className="text-red-500 text-sm mt-1">
                  {getFieldError("name")}
                </Text>
              )}
            </View>

            {/* Email Input */}
            <View>
              <Text className="text-sm font-medium text-gray-700 mb-2">
                Email Address
              </Text>
              <TextInput
                className={`w-full px-4 py-3 border rounded-lg bg-white ${
                  getFieldError("email") ? "border-red-500" : "border-gray-300"
                }`}
                placeholder="Enter your email address"
                value={form.email}
                onChangeText={(value) => handleInputChange("email", value)}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                editable={!isSubmitting && !isLoading}
              />
              {getFieldError("email") && (
                <Text className="text-red-500 text-sm mt-1">
                  {getFieldError("email")}
                </Text>
              )}
            </View>

            {/* Phone Input */}
            <View>
              <Text className="text-sm font-medium text-gray-700 mb-2">
                Phone Number
              </Text>
              <TextInput
                className={`w-full px-4 py-3 border rounded-lg bg-white ${
                  getFieldError("phone") ? "border-red-500" : "border-gray-300"
                }`}
                placeholder="Enter your phone number"
                value={form.phone}
                onChangeText={(value) => handleInputChange("phone", value)}
                keyboardType="phone-pad"
                autoComplete="tel"
                editable={!isSubmitting && !isLoading}
              />
              {getFieldError("phone") && (
                <Text className="text-red-500 text-sm mt-1">
                  {getFieldError("phone")}
                </Text>
              )}
            </View>

            {/* Contact Method Error */}
            {getFieldError("contact") && (
              <Text className="text-red-500 text-sm">
                {getFieldError("contact")}
              </Text>
            )}

            {/* Password Input */}
            <View>
              <Text className="text-sm font-medium text-gray-700 mb-2">
                Password *
              </Text>
              <TextInput
                className={`w-full px-4 py-3 border rounded-lg bg-white ${
                  getFieldError("password")
                    ? "border-red-500"
                    : "border-gray-300"
                }`}
                placeholder="Create a password"
                value={form.password}
                onChangeText={(value) => handleInputChange("password", value)}
                secureTextEntry
                autoComplete="new-password"
                editable={!isSubmitting && !isLoading}
              />
              {getFieldError("password") && (
                <Text className="text-red-500 text-sm mt-1">
                  {getFieldError("password")}
                </Text>
              )}
            </View>

            {/* Confirm Password Input */}
            <View>
              <Text className="text-sm font-medium text-gray-700 mb-2">
                Confirm Password *
              </Text>
              <TextInput
                className={`w-full px-4 py-3 border rounded-lg bg-white ${
                  getFieldError("confirmPassword")
                    ? "border-red-500"
                    : "border-gray-300"
                }`}
                placeholder="Confirm your password"
                value={form.confirmPassword}
                onChangeText={(value) =>
                  handleInputChange("confirmPassword", value)
                }
                secureTextEntry
                autoComplete="new-password"
                editable={!isSubmitting && !isLoading}
              />
              {getFieldError("confirmPassword") && (
                <Text className="text-red-500 text-sm mt-1">
                  {getFieldError("confirmPassword")}
                </Text>
              )}
            </View>

            {/* Preferences Section */}
            <View className="mt-6">
              <Text className="text-lg font-semibold text-gray-900 mb-4">
                Privacy Preferences
              </Text>

              {/* Notifications */}
              <View className="flex-row justify-between items-center py-3">
                <View className="flex-1 mr-4">
                  <Text className="text-gray-900 font-medium">
                    Push Notifications
                  </Text>
                  <Text className="text-gray-600 text-sm">
                    Receive updates about your reports
                  </Text>
                </View>
                <Switch
                  value={form.notifications}
                  onValueChange={(value) =>
                    handleInputChange("notifications", value)
                  }
                  disabled={isSubmitting || isLoading}
                />
              </View>

              {/* Location Sharing */}
              <View className="flex-row justify-between items-center py-3">
                <View className="flex-1 mr-4">
                  <Text className="text-gray-900 font-medium">
                    Location Sharing
                  </Text>
                  <Text className="text-gray-600 text-sm">
                    Share precise location for better issue tracking
                  </Text>
                </View>
                <Switch
                  value={form.locationSharing}
                  onValueChange={(value) =>
                    handleInputChange("locationSharing", value)
                  }
                  disabled={isSubmitting || isLoading}
                />
              </View>

              {/* Anonymous Reporting */}
              <View className="flex-row justify-between items-center py-3">
                <View className="flex-1 mr-4">
                  <Text className="text-gray-900 font-medium">
                    Anonymous Reporting
                  </Text>
                  <Text className="text-gray-600 text-sm">
                    Hide your identity when reporting issues
                  </Text>
                </View>
                <Switch
                  value={form.anonymousReporting}
                  onValueChange={(value) =>
                    handleInputChange("anonymousReporting", value)
                  }
                  disabled={isSubmitting || isLoading}
                />
              </View>
            </View>

            {/* Register Button */}
            <TouchableOpacity
              className={`w-full py-3 rounded-lg mt-6 ${
                isSubmitting || isLoading ? "bg-blue-300" : "bg-blue-600"
              }`}
              onPress={handleRegister}
              disabled={isSubmitting || isLoading}
            >
              <Text className="text-white text-center font-semibold text-lg">
                {isSubmitting || isLoading
                  ? "Creating Account..."
                  : "Create Account"}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Login Link */}
          <View className="mt-8">
            <Text className="text-center text-gray-600">
              Already have an account?{" "}
              <Link href="/(auth)/login" asChild>
                <Text className="text-blue-600 font-semibold">Sign In</Text>
              </Link>
            </Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
