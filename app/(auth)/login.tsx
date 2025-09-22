import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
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
  DevicePhoneMobileIcon,
  EyeIcon,
  EyeSlashIcon,
  LockClosedIcon,
} from "react-native-heroicons/outline";
import { useAuth } from "../../contexts/AuthContext";
import { ValidationError } from "../../types";
import { isValidPhone, validateForm } from "../../utils/validation";

const waveTop = require("../../assets/images/wave3.png");
const waveBottom = require("../../assets/images/wave1.png");

interface WorkerLoginForm {
  phone: string;
  password: string;
}

export default function LoginScreen() {
  const { t } = useTranslation(); // <-- Initialize the hook
  const { login, isLoading } = useAuth();
  const [form, setForm] = useState<WorkerLoginForm>({
    phone: "",
    password: "",
  });
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [errors, setErrors] = useState<ValidationError[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Moved validation rules inside the component to access `t`
  const loginValidationRules = {
    phone: (value: string) => {
      if (!value) return t("errorPhoneRequired");
      if (!isValidPhone(value)) return t("errorPhoneInvalid");
      return null;
    },
    password: (value: string) => {
      if (!value) return t("errorPasswordRequired");
      if (value.length < 6) return t("errorPasswordLength");
      return null;
    },
  };

  const getFieldError = (field: string): string | undefined => {
    return errors.find((error) => error.field === field)?.message;
  };

  const handleInputChange = (field: keyof WorkerLoginForm, value: string) => {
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
      await login(form.phone, form.password);
      router.replace("/(tabs)");
    } catch (error) {
      console.error("Login error:", error);
      Alert.alert(
        t("alertLoginFailedTitle"),
        t("alertLoginFailedMessage"),
        [{ text: t("alertOK") }]
      );
    } finally {
      setIsSubmitting(false);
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
            style={{ height: 120, transform: [{ scaleY: 1 }] }}
            resizeMode="cover"
          />

          <View className="flex-1 p-6 justify-center">
            <View className="items-center mb-8">
              <Image
                source={require("../../assets/images/logo.png")}
                className="w-40 h-40 mb-4"
                resizeMode="contain"
              />
              <Text className="text-4xl font-bold text-slate-900">
                {t("workerLoginWelcome")}
              </Text>
              <Text className="text-base text-slate-600 mt-2">
                {t("workerLoginSubtext")}
              </Text>
            </View>

            <View className="space-y-6">
              <View>
                <Text className="text-sm font-medium text-slate-800 mt-5 mb-3">
                  {t("phoneLabel")}
                </Text>
                <View
                  className={`flex-row items-center bg-white rounded-full border px-4 ${getFieldError("phone")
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
                    autoCapitalize="none"
                    autoComplete="tel"
                    editable={!isSubmitting && !isLoading}
                  />
                </View>
                {getFieldError("phone") ? (
                  <Text className="text-red-600 text-xs mt-2 ml-4">
                    {getFieldError("phone")}
                  </Text>
                ) : null}
              </View>

              <View>
                <Text className="text-sm font-medium text-slate-800 mt-5 mb-3">
                  {t("passwordLabel")}
                </Text>
                <View
                  className={`flex-row items-center bg-white rounded-full border px-4 ${getFieldError("password")
                    ? "border-red-600"
                    : "border-slate-300"
                    }`}
                >
                  <LockClosedIcon size={20} color="#9CA3AF" />
                  <TextInput
                    className="flex-1 ml-3 py-4 text-base text-slate-800"
                    placeholder={t("passwordPlaceholder")}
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
                {getFieldError("password") ? (
                  <Text className="text-red-600 text-xs mt-2 ml-4">
                    {getFieldError("password")}
                  </Text>
                ) : null}
              </View>
            </View>

            <TouchableOpacity
              className={`w-full py-4 rounded-full shadow-md mt-8 ${isSubmitting || isLoading ? "bg-teal-600/60" : "bg-teal-600"
                }`}
              onPress={handleLogin}
              disabled={isSubmitting || isLoading}
            >
              <Text className="text-white text-center font-bold text-lg">
                {isSubmitting || isLoading ? t("signingIn") : t("signIn")}
              </Text>
            </TouchableOpacity>

            <View className="items-center mt-8 z-10">
              <Text className="text-center text-slate-600 text-sm">
                {t("workerLoginHelp")}
              </Text>
              <TouchableOpacity
                onPress={() => {
                  // TODO: Implement forgot password or contact admin
                  Alert.alert(
                    t("contactAdminTitle"),
                    t("contactAdminMessage"),
                    [{ text: t("alertOK") }]
                  );
                }}
                className="mt-3"
              >
                <Text className="text-teal-600 font-semibold text-base">
                  {t("forgotPassword")}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => router.replace("/register")}
                className="mt-4"
              >
                <Text className="text-slate-600 font-medium">
                  {t("dontHaveAccount")}
                </Text>
              </TouchableOpacity>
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