import { Link, router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  AtSymbolIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  DevicePhoneMobileIcon,
  EyeIcon,
  EyeSlashIcon,
  LockClosedIcon,
  UserIcon,
} from "react-native-heroicons/outline";
import { useAuth } from "../../contexts/AuthContext";
import { User, ValidationError } from "../../types";
import { isValidEmail, isValidPhone } from "../../utils/validation"; // Assuming these exist in your utils

const waveTop = require("../../assets/images/wave1.png");
const waveBottom = require("../../assets/images/wave1.png");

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
  const { t } = useTranslation(); // <-- Initialize the hook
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
  const [isPrivacyVisible, setIsPrivacyVisible] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] = useState(false);

  const isSubmitting = isLoading;

  // Moved validation rules inside to use `t()`
  const registerValidationRules = {
    name: (value: string) => {
      if (!value.trim()) return t("errorNameRequired");
      return null;
    },
    email: (value: string) => {
      if (value && !isValidEmail(value)) return t("errorEmailInvalid");
      return null;
    },
    phone: (value: string) => {
      if (value && !isValidPhone(value)) return t("errorPhoneInvalid");
      return null;
    },
    password: (value: string) => {
      if (!value) return t("errorPasswordRequired");
      if (value.length < 6) return t("errorPasswordLength");
      return null;
    },
    confirmPassword: (value: string) => {
      if (!value) return t("errorConfirmPasswordRequired");
      if (value !== form.password) return t("errorPasswordsDoNotMatch");
      return null;
    },
    notifications: () => null,
    locationSharing: () => null,
    anonymousReporting: () => null,
  };
  
  // Custom validation function to handle dynamic rules
  const validateForm = (data: any, rules: any): ValidationError[] => {
    const errors: ValidationError[] = [];
    for (const field in rules) {
      const rule = rules[field];
      const value = data[field];
      const errorMessage = rule(value);
      if (errorMessage) {
        errors.push({ field, message: errorMessage });
      }
    }
    return errors;
  };

  const getFieldError = (field: string): string | undefined => {
    return errors.find((error) => error.field === field)?.message;
  };

  const handleInputChange = (
    field: keyof RegisterForm,
    value: string | boolean
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors.some((error) => error.field === field)) {
      setErrors((prev) => prev.filter((error) => error.field !== field));
    }
  };

  const handleRegister = async () => {
    try {
      const validationErrors = validateForm(form, registerValidationRules);

      if (!form.email && !form.phone) {
        validationErrors.push({
          field: "contact",
          message: t("errorEmailOrPhone"),
        });
        if (!getFieldError("email")) {
          validationErrors.push({ field: "email", message: " " });
        }
        if (!getFieldError("phone")) {
          validationErrors.push({ field: "phone", message: " " });
        }
      }

      if (validationErrors.length > 0) {
        setErrors(validationErrors);
        return;
      }

      setErrors([]);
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
      await register(userData, form.password);
      router.replace("/(tabs)");
    } catch (error) {
      console.error("Registration error:", error);
      Alert.alert(
        t("alertRegisterFailedTitle"),
        t("alertRegisterFailedMessage"),
        [{ text: t("alertOK") }]
      );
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
          <Image
            source={waveTop}
            className="absolute top-0 w-full"
            style={{ height: 120, transform: [{ scaleY: -1 }] }}
            resizeMode="cover"
          />

          <View className="flex-1 p-6 justify-center pt-12">
            <View className="items-center mb-8 mt-16">
              <Image
                source={require("../../assets/images/logo.png")}
                className="w-40 h-40 mb-4"
                resizeMode="contain"
              />
              <Text className="text-4xl font-bold text-slate-900">
                {t("registerTitle")}
              </Text>
              <Text className="text-base text-slate-600 mt-2">
                {t("registerSubtext")}
              </Text>
            </View>

            <View className="space-y-6">
              <View>
                <Text className="text-sm font-medium text-slate-800 mt-5 mb-3">
                  {t("fullNameLabel")}
                </Text>
                <View
                  className={`flex-row items-center bg-white rounded-full border px-4 ${
                    getFieldError("name") ? "border-red-600" : "border-slate-300"
                  }`}
                >
                  <UserIcon size={20} color="#9CA3AF" />
                  <TextInput
                    className="flex-1 ml-3 py-4 text-base text-slate-800"
                    placeholder={t("fullNamePlaceholder")}
                    placeholderTextColor="#9CA3AF"
                    value={form.name}
                    onChangeText={(value) => handleInputChange("name", value)}
                    autoCapitalize="words"
                    autoComplete="name"
                    editable={!isSubmitting}
                  />
                </View>
                {getFieldError("name") ? (
                  <Text className="text-red-600 text-xs mt-2 ml-4">
                    {getFieldError("name")}
                  </Text>
                ) : null}
              </View>

              <View>
                <Text className="text-sm font-medium text-slate-800 mt-5 mb-3">
                  {t("emailAddressLabel")}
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
                    placeholder={t("emailPlaceholder")}
                    placeholderTextColor="#9CA3AF"
                    value={form.email}
                    onChangeText={(value) => handleInputChange("email", value)}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
                    editable={!isSubmitting}
                  />
                </View>
                {getFieldError("email") && getFieldError("email")?.trim() ? (
                  <Text className="text-red-600 text-xs mt-2 ml-4">
                    {getFieldError("email")}
                  </Text>
                ) : null}
              </View>

              <View>
                <Text className="text-sm font-medium text-slate-800 mt-5 mb-3">
                  {t("phoneNumberLabel")}
                </Text>
                <View
                  className={`flex-row items-center bg-white rounded-full border px-4 ${
                    getFieldError("phone")
                      ? "border-red-600"
                      : "border-slate-300"
                  }`}
                >
                  <DevicePhoneMobileIcon size={20} color="#9CA3AF" />
                  <TextInput
                    className="flex-1 ml-3 py-4 text-base text-slate-800"
                    placeholder={t("phonePlaceholder")}
                    placeholderTextColor="#9CA3AF"
                    value={form.phone}
                    onChangeText={(value) => handleInputChange("phone", value)}
                    keyboardType="phone-pad"
                    autoComplete="tel"
                    editable={!isSubmitting}
                  />
                </View>
                {getFieldError("phone") && getFieldError("phone")?.trim() ? (
                  <Text className="text-red-600 text-xs mt-2 ml-4">
                    {getFieldError("phone")}
                  </Text>
                ) : null}
                {getFieldError("contact") ? (
                  <Text className="text-red-600 text-xs mt-2 ml-4">
                    {getFieldError("contact")}
                  </Text>
                ) : null}
              </View>

              <View>
                <Text className="text-sm font-medium text-slate-800 mt-5 mb-3">
                  {t("passwordLabel")}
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
                    placeholder={t("createPasswordPlaceholder")}
                    placeholderTextColor="#9CA3AF"
                    value={form.password}
                    onChangeText={(value) =>
                      handleInputChange("password", value)
                    }
                    secureTextEntry={!isPasswordVisible}
                    autoComplete="new-password"
                    editable={!isSubmitting}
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
                {getFieldError("password") ? (
                  <Text className="text-red-600 text-xs mt-2 ml-4">
                    {getFieldError("password")}
                  </Text>
                ) : null}
              </View>

              <View>
                <Text className="text-sm font-medium text-slate-800 mt-5 mb-3">
                  {t("confirmPasswordLabel")}
                </Text>
                <View
                  className={`flex-row items-center bg-white rounded-full border px-4 ${
                    getFieldError("confirmPassword")
                      ? "border-red-600"
                      : "border-slate-300"
                  }`}
                >
                  <LockClosedIcon size={20} color="#9CA3AF" />
                  <TextInput
                    className="flex-1 ml-3 py-4 text-base text-slate-800"
                    placeholder={t("confirmPasswordPlaceholder")}
                    placeholderTextColor="#9CA3AF"
                    value={form.confirmPassword}
                    onChangeText={(value) =>
                      handleInputChange("confirmPassword", value)
                    }
                    secureTextEntry={!isConfirmPasswordVisible}
                    autoComplete="new-password"
                    editable={!isSubmitting}
                  />
                  <TouchableOpacity
                    onPress={() =>
                      setIsConfirmPasswordVisible(!isConfirmPasswordVisible)
                    }
                    className="p-2"
                  >
                    {isConfirmPasswordVisible ? (
                      <EyeSlashIcon size={20} color="#9CA3AF" />
                    ) : (
                      <EyeIcon size={20} color="#9CA3AF" />
                    )}
                  </TouchableOpacity>
                </View>
                {getFieldError("confirmPassword") ? (
                  <Text className="text-red-600 text-xs mt-2 ml-4">
                    {getFieldError("confirmPassword")}
                  </Text>
                ) : null}
              </View>
            </View>

            <View className="mt-8">
              <TouchableOpacity
                onPress={() => setIsPrivacyVisible(!isPrivacyVisible)}
                className={`flex-row justify-between items-center bg-white/80 p-4 ${
                  isPrivacyVisible ? "rounded-t-2xl" : "rounded-2xl"
                }`}
              >
                <Text className="text-lg font-semibold text-slate-800">
                  {t("privacyPreferences")}
                </Text>
                {isPrivacyVisible ? (
                  <ChevronUpIcon size={24} color="#374151" />
                ) : (
                  <ChevronDownIcon size={24} color="#374151" />
                )}
              </TouchableOpacity>

              {isPrivacyVisible ? (
                <View className="bg-white/80 rounded-b-2xl">
                  <View className="flex-row justify-between items-center p-4">
                    <View className="flex-1 mr-4">
                      <Text className="text-slate-800 font-medium">
                        {t("pushNotifications")}
                      </Text>
                      <Text className="text-slate-600 text-sm mt-1">
                        {t("pushNotificationsDesc")}
                      </Text>
                    </View>
                    <Switch
                      value={form.notifications}
                      onValueChange={(value) =>
                        handleInputChange("notifications", value)
                      }
                      disabled={isSubmitting}
                      trackColor={{ false: "#767577", true: "#0D9488" }}
                    />
                  </View>
                </View>
              ) : null}
            </View>

            <TouchableOpacity
              className={`w-full py-4 rounded-full shadow-md mt-8 ${
                isSubmitting ? "bg-teal-600/60" : "bg-teal-600"
              }`}
              onPress={handleRegister}
              disabled={isSubmitting}
            >
              <Text className="text-white text-center font-bold text-lg">
                {isSubmitting ? t("creatingAccount") : t("createAccount")}
              </Text>
            </TouchableOpacity>

            <View className="items-center mt-8 mb-32">
              <Text className="text-center text-slate-700">
                {t("alreadyHaveAccount")}
                <Link href="/(auth)/login" asChild>
                  <Text className="text-teal-600 font-bold">
                    {t("signIn")}
                  </Text>
                </Link>
              </Text>
            </View>
          </View>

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