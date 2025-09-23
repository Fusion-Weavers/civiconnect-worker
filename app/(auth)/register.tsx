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
    EnvelopeIcon,
    EyeIcon,
    EyeSlashIcon,
    LockClosedIcon,
    UserIcon,
} from "react-native-heroicons/outline";
import { useAuth } from "../../contexts/AuthContext";
import { ValidationError } from "../../types";
import { isValidEmail, validateForm } from "../../utils/validation";

const waveTop = require("../../assets/images/wave3.png");
const waveBottom = require("../../assets/images/wave1.png");

interface WorkerRegisterForm {
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
}

export default function RegisterScreen() {
    const { t } = useTranslation();
    const { register, isLoading } = useAuth();

    const [form, setForm] = useState<WorkerRegisterForm>({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
    });
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);
    const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] = useState(false);
    const [errors, setErrors] = useState<ValidationError[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const registerValidationRules = {
        name: (value: string) => {
            if (!value) return t("errorNameRequired");
            if (value.length < 2) return t("errorNameLength");
            return null;
        },
        email: (value: string) => {
            if (!value) return t("errorEmailRequired");
            if (!isValidEmail(value)) return t("errorEmailInvalid");
            return null;
        },
        password: (value: string) => {
            if (!value) return t("errorPasswordRequired");
            if (value.length < 6) return t("errorPasswordLength");
            return null;
        },
        confirmPassword: (value: string) => {
            if (!value) return t("errorConfirmPasswordRequired");
            if (value !== form.password) return t("errorPasswordsDontMatch");
            return null;
        },
    };

    const getFieldError = (field: string): string | undefined => {
        return errors.find((error) => error.field === field)?.message;
    };

    const handleInputChange = (field: keyof WorkerRegisterForm, value: string) => {
        setForm((prev) => ({ ...prev, [field]: value }));
        if (errors.some((error) => error.field === field)) {
            setErrors((prev) => prev.filter((error) => error.field !== field));
        }
    };

    const handleRegister = async () => {
        setIsSubmitting(true);
        const validationErrors = validateForm(form, registerValidationRules);
        if (validationErrors.length > 0) {
            setErrors(validationErrors);
            setIsSubmitting(false);
            return;
        }
        setErrors([]);

        try {
            await register({ name: form.name, email: form.email }, form.password);
            router.replace("/(tabs)");
        } catch (error) {
            console.error("Registration error:", error);
            Alert.alert(
                t("alertRegisterFailedTitle"),
                (error as Error).message || t("alertRegisterFailedMessage"),
                [{ text: t("alertOK") }]
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleBackToLogin = () => {
        router.replace("/login");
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
                                className="w-32 h-32 mb-4"
                                resizeMode="contain"
                            />
                            <Text className="text-3xl font-bold text-slate-900 text-center">
                                {t("registerTitle")}
                            </Text>
                            <Text className="text-base text-slate-600 mt-2 text-center">
                                {t("registerSubtext")}
                            </Text>
                        </View>

                        <View className="space-y-6">
                            {/* Name Field */}
                            <View>
                                <Text className="text-sm font-medium text-slate-800 mt-5 mb-3">
                                    {t("fullNameLabel")}
                                </Text>
                                <View
                                    className={`flex-row items-center bg-white rounded-full border px-4 ${getFieldError("name")
                                            ? "border-red-600"
                                            : "border-slate-300"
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
                                        editable={!isSubmitting && !isLoading}
                                    />
                                </View>
                                {getFieldError("name") ? (
                                    <Text className="text-red-600 text-xs mt-1 ml-4">
                                        {getFieldError("name")}
                                    </Text>
                                ) : null}
                            </View>

                            {/* Email Field */}
                            <View>
                                <Text className="text-sm font-medium text-slate-800 mb-3">
                                    {t("emailLabel")}
                                </Text>
                                <View
                                    className={`flex-row items-center bg-white rounded-full border px-4 ${getFieldError("email")
                                            ? "border-red-600"
                                            : "border-slate-300"
                                        }`}
                                >
                                    <EnvelopeIcon size={20} color="#9CA3AF" />
                                    <TextInput
                                        className="flex-1 ml-3 py-4 text-base text-slate-800"
                                        placeholder={t("emailPlaceholder")}
                                        placeholderTextColor="#9CA3AF"
                                        value={form.email}
                                        onChangeText={(value) => handleInputChange("email", value)}
                                        keyboardType="email-address"
                                        autoCapitalize="none"
                                        autoComplete="email"
                                        editable={!isSubmitting && !isLoading}
                                    />
                                </View>
                                {getFieldError("email") ? (
                                    <Text className="text-red-600 text-xs mt-1 ml-4">
                                        {getFieldError("email")}
                                    </Text>
                                ) : null}
                            </View>

                            {/* Password Field */}
                            <View>
                                <Text className="text-sm font-medium text-slate-800 mb-3">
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
                                        placeholder={t("createPasswordPlaceholder")}
                                        placeholderTextColor="#9CA3AF"
                                        value={form.password}
                                        onChangeText={(value) => handleInputChange("password", value)}
                                        secureTextEntry={!isPasswordVisible}
                                        autoCapitalize="none"
                                        autoComplete="password-new"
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
                                    <Text className="text-red-600 text-xs mt-1 ml-4">
                                        {getFieldError("password")}
                                    </Text>
                                ) : null}
                            </View>

                            {/* Confirm Password Field */}
                            <View>
                                <Text className="text-sm font-medium text-slate-800 mb-3">
                                    {t("confirmPasswordLabel")}
                                </Text>
                                <View
                                    className={`flex-row items-center bg-white rounded-full border px-4 ${getFieldError("confirmPassword")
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
                                        onChangeText={(value) => handleInputChange("confirmPassword", value)}
                                        secureTextEntry={!isConfirmPasswordVisible}
                                        autoCapitalize="none"
                                        autoComplete="password-new"
                                        editable={!isSubmitting && !isLoading}
                                    />
                                    <TouchableOpacity
                                        onPress={() => setIsConfirmPasswordVisible(!isConfirmPasswordVisible)}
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
                                    <Text className="text-red-600 text-xs mt-1 ml-4">
                                        {getFieldError("confirmPassword")}
                                    </Text>
                                ) : null}
                            </View>
                        </View>

                        <TouchableOpacity
                            className={`w-full py-4 rounded-full shadow-md mt-8 mb-6 ${isSubmitting || isLoading
                                    ? "bg-teal-600/60"
                                    : "bg-teal-600"
                                }`}
                            onPress={handleRegister}
                            disabled={isSubmitting || isLoading}
                        >
                            <Text className="text-white text-center font-bold text-lg">
                                {isSubmitting || isLoading ? t("registering") : t("registerButton")}
                            </Text>
                        </TouchableOpacity>

                        <View className="items-center">
                            <TouchableOpacity onPress={handleBackToLogin}>
                                <Text className="text-slate-600 font-medium">
                                    {t("alreadyHaveAccount")}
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
