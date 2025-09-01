import { Link, router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useAuth } from "../../contexts/AuthContext";
import { ValidationError } from "../../types";
import {
  isValidEmail,
  isValidPhone,
  validateForm,
} from "../../utils/validation";

interface LoginForm {
  emailOrPhone: string;
  password: string;
}

export default function LoginScreen() {
  const { login, enterGuestMode, isLoading } = useAuth();
  const [form, setForm] = useState<LoginForm>({
    emailOrPhone: "",
    password: "",
  });
  const [errors, setErrors] = useState<ValidationError[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loginValidationRules = {
    emailOrPhone: (value: string) => {
      if (!value) {
        return "Email or phone number is required";
      }
      if (!isValidEmail(value) && !isValidPhone(value)) {
        return "Please enter a valid email or phone number";
      }
      return null;
    },
    password: (value: string) => {
      if (!value) {
        return "Password is required";
      }
      if (value.length < 6) {
        return "Password must be at least 6 characters";
      }
      return null;
    },
  };

  const getFieldError = (field: string): string | undefined => {
    return errors.find((error) => error.field === field)?.message;
  };

  const handleInputChange = (field: keyof LoginForm, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    // Clear field error when user starts typing
    if (errors.some((error) => error.field === field)) {
      setErrors((prev) => prev.filter((error) => error.field !== field));
    }
  };

  const handleLogin = async () => {
    try {
      setIsSubmitting(true);

      // Validate form
      const validationErrors = validateForm(form, loginValidationRules);
      if (validationErrors.length > 0) {
        setErrors(validationErrors);
        return;
      }

      // Clear any existing errors
      setErrors([]);

      // Attempt login
      await login(form.emailOrPhone, form.password);

      // Navigate to main app on success
      router.replace("/(tabs)");
    } catch (error) {
      console.error("Login error:", error);
      Alert.alert(
        "Login Failed",
        "Invalid credentials. Please check your email/phone and password.",
        [{ text: "OK" }]
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGuestMode = async () => {
    try {
      await enterGuestMode();
      router.replace("/(tabs)");
    } catch (error) {
      console.error("Error entering guest mode:", error);
      // Still navigate even if there's an error
      router.replace("/(tabs)");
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
        <View className="flex-1 justify-center px-6 py-12">
          {/* Header */}
          <View className="mb-8">
            <Text className="text-3xl font-bold text-gray-900 text-center mb-2">
              Welcome Back
            </Text>
            <Text className="text-gray-600 text-center">
              Sign in to report and track civic issues
            </Text>
          </View>

          {/* Login Form */}
          <View className="space-y-4">
            {/* Email/Phone Input */}
            <View>
              <Text className="text-sm font-medium text-gray-700 mb-2">
                Email or Phone Number
              </Text>
              <TextInput
                className={`w-full px-4 py-3 border rounded-lg bg-white ${
                  getFieldError("emailOrPhone")
                    ? "border-red-500"
                    : "border-gray-300"
                }`}
                placeholder="Enter your email or phone number"
                value={form.emailOrPhone}
                onChangeText={(value) =>
                  handleInputChange("emailOrPhone", value)
                }
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                editable={!isSubmitting && !isLoading}
              />
              {getFieldError("emailOrPhone") && (
                <Text className="text-red-500 text-sm mt-1">
                  {getFieldError("emailOrPhone")}
                </Text>
              )}
            </View>

            {/* Password Input */}
            <View>
              <Text className="text-sm font-medium text-gray-700 mb-2">
                Password
              </Text>
              <TextInput
                className={`w-full px-4 py-3 border rounded-lg bg-white ${
                  getFieldError("password")
                    ? "border-red-500"
                    : "border-gray-300"
                }`}
                placeholder="Enter your password"
                value={form.password}
                onChangeText={(value) => handleInputChange("password", value)}
                secureTextEntry
                autoComplete="password"
                editable={!isSubmitting && !isLoading}
              />
              {getFieldError("password") && (
                <Text className="text-red-500 text-sm mt-1">
                  {getFieldError("password")}
                </Text>
              )}
            </View>

            {/* Login Button */}
            <TouchableOpacity
              className={`w-full py-3 rounded-lg ${
                isSubmitting || isLoading ? "bg-blue-300" : "bg-blue-600"
              }`}
              onPress={handleLogin}
              disabled={isSubmitting || isLoading}
            >
              <Text className="text-white text-center font-semibold text-lg">
                {isSubmitting || isLoading ? "Signing In..." : "Sign In"}
              </Text>
            </TouchableOpacity>

            {/* Guest Mode Button */}
            <TouchableOpacity
              className="w-full py-3 border border-gray-300 rounded-lg bg-white"
              onPress={handleGuestMode}
              disabled={isSubmitting || isLoading}
            >
              <Text className="text-gray-700 text-center font-semibold text-lg">
                Continue as Guest
              </Text>
            </TouchableOpacity>
          </View>

          {/* Register Link */}
          <View className="mt-8">
            <Text className="text-center text-gray-600">
              Don't have an account?{" "}
              <Link href="/(auth)/register" asChild>
                <Text className="text-blue-600 font-semibold">Sign Up</Text>
              </Link>
            </Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
