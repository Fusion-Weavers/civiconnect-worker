import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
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
import { useAuth } from "../../contexts/AuthContext";
import { ValidationError } from "../../types";

const waveTop = require("../../assets/images/wave3.png");
const waveBottom = require("../../assets/images/wave1.png");

export default function OtpVerifyScreen() {
    const { t } = useTranslation();
    const {
        verifyOTP,
        resendOTP,
        isLoading,
        otpVerification,
        updatePassword,
        updateProfile,
    } = useAuth();
    const params = useLocalSearchParams<{ name?: string, phone?: string, password?: string, from?: string }>();

    const [otp, setOtp] = useState("");
    const [errors, setErrors] = useState<ValidationError[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [resendTimer, setResendTimer] = useState(30);
    const [canResend, setCanResend] = useState(false);

    const inputRefs = useRef<TextInput[]>([]);

    useEffect(() => {
        let interval: number;
        if (resendTimer > 0) {
            interval = setInterval(() => {
                setResendTimer((prev) => {
                    if (prev <= 1) {
                        setCanResend(true);
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [resendTimer]);

    const getFieldError = (field: string): string | undefined => {
        return errors.find((error) => error.field === field)?.message;
    };

    const handleOtpChange = (value: string, index: number) => {
        // Only allow numeric input
        const numericValue = value.replace(/[^0-9]/g, "");

        if (numericValue.length <= 1) {
            const newOtp = otp.split("");
            newOtp[index] = numericValue;
            setOtp(newOtp.join(""));

            // Auto-focus next input
            if (numericValue && index < 5) {
                inputRefs.current[index + 1]?.focus();
            }
        }

        // Clear errors when user starts typing
        if (errors.some((error) => error.field === "otp")) {
            setErrors((prev) => prev.filter((error) => error.field !== "otp"));
        }
    };

    const handleKeyPress = (e: any, index: number) => {
        if (e.nativeEvent.key === "Backspace" && !otp[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
    };

    const handleVerifyOtp = async () => {
        try {
            setIsSubmitting(true);

            if (otp.length !== 6) {
                setErrors([{ field: "otp", message: t("errorOtpRequired") }]);
                setIsSubmitting(false);
                return;
            }

            if (!otpVerification?.verificationId) {
                setErrors([{ field: "otp", message: t("errorVerificationIdMissing") }]);
                setIsSubmitting(false);
                return;
            }

            setErrors([]);
            await verifyOTP(otp);

            // If this is part of registration, update profile and password
            if (params.from === 'register' && params.name && params.password) {
                await updateProfile({ name: params.name });
                await updatePassword(params.password);
            }

            router.replace("/(tabs)");
        } catch (error) {
            console.error("OTP verification error:", error);
            Alert.alert(
                t("alertOtpFailedTitle"),
                (error as Error).message || t("alertOtpFailedMessage"),
                [{ text: t("alertOK") }]
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleResendOtp = async () => {
        try {
            if (!otpVerification?.phoneNumber) {
                Alert.alert(t("errorTitle"), t("errorPhoneMissing"));
                return;
            }

            await resendOTP();
            setResendTimer(30);
            setCanResend(false);
            Alert.alert(t("successTitle"), t("otpResentMessage"));
        } catch (error) {
            console.error("Resend OTP error:", error);
            Alert.alert(t("errorTitle"), t("errorResendOtp"));
        }
    };

    const handleBackToLogin = () => {
        router.replace("/(auth)/login");
    };

    if (!otpVerification) {
        return (
            <SafeAreaView className="flex-1 bg-slate-100">
                <View className="flex-1 justify-center items-center p-6">
                    <Text className="text-lg text-slate-600 text-center mb-4">
                        {t("otpVerificationRequired")}
                    </Text>
                    <TouchableOpacity
                        className="bg-teal-600 py-3 px-6 rounded-full"
                        onPress={handleBackToLogin}
                    >
                        <Text className="text-white font-semibold">
                            {t("backToLogin")}
                        </Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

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
                                {t("otpVerificationTitle")}
                            </Text>
                            <Text className="text-base text-slate-600 mt-2 text-center px-4">
                                {t("otpVerificationSubtext", {
                                    phone: otpVerification.phoneNumber,
                                })}
                            </Text>
                        </View>

                        <View className="items-center mb-8">
                            <Text className="text-sm font-medium text-slate-800 mb-6">
                                {t("enterOtpCode")}
                            </Text>

                            <View className="flex-row justify-center space-x-2 mb-4">
                                {Array.from({ length: 6 }, (_, index) => (
                                    <View
                                        key={index}
                                        className={`w-12 h-12 rounded-lg border-2 items-center justify-center ${getFieldError("otp")
                                                ? "border-red-600 bg-red-50"
                                                : "border-slate-300 bg-white"
                                            }`}
                                    >
                                        <TextInput
                                            ref={(ref) => {
                                                if (ref) inputRefs.current[index] = ref;
                                            }}
                                            className="w-full h-full text-center text-xl font-bold text-slate-800"
                                            value={otp[index] || ""}
                                            onChangeText={(value) => handleOtpChange(value, index)}
                                            onKeyPress={(e) => handleKeyPress(e, index)}
                                            keyboardType="numeric"
                                            maxLength={1}
                                            selectTextOnFocus
                                            editable={!isSubmitting && !isLoading}
                                        />
                                    </View>
                                ))}
                            </View>

                            {getFieldError("otp") ? (
                                <Text className="text-red-600 text-xs text-center">
                                    {getFieldError("otp")}
                                </Text>
                            ) : null}
                        </View>

                        <TouchableOpacity
                            className={`w-full py-4 rounded-full shadow-md mb-6 ${isSubmitting || isLoading || otp.length !== 6
                                    ? "bg-teal-600/60"
                                    : "bg-teal-600"
                                }`}
                            onPress={handleVerifyOtp}
                            disabled={isSubmitting || isLoading || otp.length !== 6}
                        >
                            <Text className="text-white text-center font-bold text-lg">
                                {isSubmitting || isLoading ? t("verifying") : t("verifyOtp")}
                            </Text>
                        </TouchableOpacity>

                        <View className="items-center">
                            <Text className="text-slate-600 text-sm mb-4">
                                {t("didntReceiveCode")}
                            </Text>

                            {canResend ? (
                                <TouchableOpacity
                                    onPress={handleResendOtp}
                                    disabled={isLoading}
                                >
                                    <Text className="text-teal-600 font-semibold text-base">
                                        {t("resendCode")}
                                    </Text>
                                </TouchableOpacity>
                            ) : (
                                <Text className="text-slate-500 text-sm">
                                    {t("resendCodeIn", { seconds: resendTimer })}
                                </Text>
                            )}

                            <TouchableOpacity
                                onPress={handleBackToLogin}
                                className="mt-6"
                            >
                                <Text className="text-slate-600 font-medium">
                                    {t("backToLogin")}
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