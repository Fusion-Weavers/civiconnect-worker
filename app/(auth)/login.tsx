import { Link, router } from "expo-router";
import { useState } from "react";
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  AtSymbolIcon,
  EyeIcon,
  EyeSlashIcon,
  LockClosedIcon,
} from "react-native-heroicons/outline";
import { useAuth } from "../../contexts/AuthContext";
import { ValidationError } from "../../types";
import {
  isValidEmail,
  validateForm,
} from "../../utils/validation";

// Define BOTH wave images from your new UI
const waveTop = require("../../assets/images/wave3.png");
const waveBottom = require("../../assets/images/wave1.png");

interface LoginForm {
  email: string;
  password: string;
}

export default function LoginScreen() {
  const { login, enterGuestMode, isLoading } = useAuth();
  const [form, setForm] = useState<LoginForm>({
    email: "",
    password: "",
  });
  const [isPasswordVisible, setIsPasswordVisible] = useState(false); // Kept from new UI for better UX
  const [errors, setErrors] = useState<ValidationError[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // --- Using the original validation rules for EMAIL only ---
  const loginValidationRules = {
    email: (value: string) => {
      if (!value) {
        return "Email is required";
      }
      if (!isValidEmail(value)) {
        return "Please enter a valid email";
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
    if (errors.some((error) => error.field === field)) {
      setErrors((prev) => prev.filter((error) => error.field !== field));
    }
  };

  const handleLogin = async () => {
    try {
      setIsSubmitting(true);
      const validationErrors = validateForm(form, loginValidationRules);
      if (validationErrors.length > 0) {
        setErrors(validationErrors);
        return;
      }
      setErrors([]);
      await login(form.email, form.password); // Correctly calls with form.email
      router.replace("/(tabs)");
    } catch (error) {
      console.error("Login error:", error);
      Alert.alert(
        "Login Failed",
        "Invalid credentials. Please check your email and password.", // Updated error message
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
      router.replace("/(tabs)");
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-100">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          className="relative"
        >
          {/* --- Top Wave Image --- */}
          <Image
            source={waveTop}
            className="absolute top-0 w-full"
            style={{ height: 120, transform: [{ scaleY: 1 }] }}
            resizeMode="cover"
          />

          <View className="flex-1 p-6 justify-center">
            {/* --- Header --- */}
            <View className="items-center mb-8">
              <Image source={require("../../assets/images/logo.png")} className="w-40 h-40 mb-4" resizeMode="contain" />
              <Text className="text-4xl font-bold text-slate-900">
                Welcome Back
              </Text>
              <Text className="text-base text-slate-600 mt-2">
                Sign in to continue
              </Text>
            </View>

            {/* --- Input Fields --- */}
            <View className="space-y-6">
              {/* Email Input - Adapted for 'email' field */}
              <View>
                <Text className="text-sm font-medium text-slate-800 mt-5 mb-3">
                  Email
                </Text>
                <View
                  className={`flex-row items-center bg-white rounded-full border px-4 ${
                    getFieldError("email")
                      ? "border-red-600"
                      : "border-slate-300"
                  }`}
                >
                  <AtSymbolIcon size={20} color="#9CA3AF" />
                  <TextInput
                    className="flex-1 ml-3 py-4 text-base text-slate-800"
                    placeholder="you@example.com"
                    placeholderTextColor="#9CA3AF"
                    value={form.email}
                    onChangeText={(value) => handleInputChange("email", value)}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
                    editable={!isSubmitting && !isLoading}
                  />
                </View>
                {getFieldError("email") && (
                  <Text className="text-red-600 text-xs mt-2 ml-4">
                    {getFieldError("email")}
                  </Text>
                )}
              </View>

              {/* Password Input */}
              <View>
                <Text className="text-sm font-medium text-slate-800 mt-5 mb-3">
                  Password
                </Text>
                <View
                  className={`flex-row items-center bg-white rounded-full border px-4 ${
                    getFieldError("password")
                      ? "border-red-600"
                      : "border-slate-300"
                  }`}
                >
                  <LockClosedIcon size={20} color="#9CA3AF" />
                  <TextInput
                    className="flex-1 ml-3 py-4 text-base text-slate-800"
                    placeholder="••••••••"
                    placeholderTextColor="#9CA3AF"
                    value={form.password}
                    onChangeText={(value) =>
                      handleInputChange("password", value)
                    }
                    secureTextEntry={!isPasswordVisible}
                    autoComplete="password"
                    editable={!isSubmitting && !isLoading}
                  />
                  <TouchableOpacity
                    onPress={() => setIsPasswordVisible(!isPasswordVisible)}
                    className="p-2"
                  >
                    {isPasswordVisible ? (
                      <EyeSlashIcon size={20} color="#9CA3AF" />
                    ) : (
                      <EyeIcon size={20} color="#9CA3AF" />
                    )}
                  </TouchableOpacity>
                </View>
                {getFieldError("password") && (
                  <Text className="text-red-600 text-xs mt-2 ml-4">
                    {getFieldError("password")}
                  </Text>
                )}
              </View>
            </View>

            {/* --- Sign In Button --- */}
            <TouchableOpacity
              className={`w-full py-4 rounded-full shadow-md mt-8 ${
                isSubmitting || isLoading ? "bg-teal-600/60" : "bg-teal-600"
              }`}
              onPress={handleLogin}
              disabled={isSubmitting || isLoading}
            >
              <Text className="text-white text-center font-bold text-lg">
                {isSubmitting || isLoading ? "Signing In..." : "Sign In"}
              </Text>
            </TouchableOpacity>

            {/* --- Guest & Sign Up Links --- */}
            <View className="items-center mt-8">
              <Text className="text-center text-slate-700">
                Don't have an account?{" "}
                <Link href="/(auth)/register" asChild>
                  <Text className="text-teal-600 font-bold">Sign Up</Text>
                </Link>
              </Text>

              <TouchableOpacity
                onPress={handleGuestMode}
                disabled={isSubmitting || isLoading}
                className="mt-3"
              >
                <Text className="text-slate-800 font-semibold text-base">
                  Continue as Guest
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* --- Bottom Wave Image --- */}
          <Image
            source={waveBottom}
            className="absolute bottom-0 w-full"
            style={{ height: 120 }}
            resizeMode="cover"
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
