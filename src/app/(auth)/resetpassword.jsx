import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";

import KeyboardAwareScreen from "@/components/ui/KeyboardAwareScreen";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import ScreenLayout from "@/components/ui/Screenlayout";
import { showToast } from "@/components/ui/Toast";
import { resetAuthStatus, resetPassword } from "@/redux/auth/authSlice";

export default function ResetPasswordScreen() {
    const params = useLocalSearchParams();
    const dispatch = useDispatch();

    // Get auth state for loading/error
    const { loading, error } = useSelector((state) => state.auth);

    // Form State
    const [email, setEmail] = useState(params.email || "");
    const [otp, setOtp] = useState(params.otp || "");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    // UI State
    const [focusedField, setFocusedField] = useState(null);

    // Refs for keyboard navigation
    const otpRef = useRef(null);
    const passwordRef = useRef(null);
    const confirmPasswordRef = useRef(null);

    // Validation
    const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    const isOtpValid = otp.length >= 4; // Assuming min 4 chars for OTP
    const isPasswordValid = password.length >= 6;
    const doPasswordsMatch = password === confirmPassword;
    const isFormValid = isEmailValid && isOtpValid && isPasswordValid && doPasswordsMatch;

    // Clear errors on unmount
    useEffect(() => {
        return () => {
            dispatch(resetAuthStatus());
        };
    }, [dispatch]);

    // Handle error toasts (if error comes from Redux)
    useEffect(() => {
        if (!loading && error) {
            dispatch(resetAuthStatus());
        }
    }, [loading, error, dispatch]);

    const handleResetPassword = async () => {
        if (!isFormValid) return;

        try {
            const resultAction = await dispatch(resetPassword({
                email,
                otp,
                newPassword: password
            }));

            if (resetPassword.fulfilled.match(resultAction)) {
                showToast.success("Success", "Password reset successfully. Please login.");
                router.replace("/(auth)/login");
            }
        } catch (err) {
            console.error("Reset password error:", err);
        }
    };

    return (
        <ScreenLayout bgColor="#0F172A">
            <KeyboardAwareScreen backgroundColor="#0F172A">
                <View style={styles.container}>
                    {/* Back Button */}
                    <Pressable style={styles.backButton} onPress={() => router.back()}>
                        <MaterialIcon name="arrow-back-ios" size={20} color="#3B82F6" />
                    </Pressable>

                    {/* Title */}
                    <Text style={styles.title}>Reset Password</Text>
                    <Text style={styles.subtitle}>
                        Enter your email, the OTP sent to you, and your new password.
                    </Text>

                    {/* Email Input */}
                    <View style={styles.inputWrapper}>
                        <Text style={styles.label}>Email Address</Text>
                        <View style={[
                            styles.inputContainer,
                            focusedField === "email" && styles.inputContainerFocused
                        ]}>
                            <MaterialIcon
                                name="mail"
                                size={20}
                                color={focusedField === "email" ? "#3B82F6" : "#6B7280"}
                                style={styles.inputIcon}
                            />
                            <TextInput
                                style={styles.input}
                                placeholder="student@university.edu"
                                placeholderTextColor="#6B7280"
                                value={email}
                                onChangeText={setEmail}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                autoComplete="email"
                                autoCorrect={false}
                                returnKeyType="next"
                                onFocus={() => setFocusedField("email")}
                                onBlur={() => setFocusedField(null)}
                                onSubmitEditing={() => otpRef.current?.focus()}
                            />
                        </View>
                    </View>

                    {/* OTP Input */}
                    <View style={styles.inputWrapper}>
                        <Text style={styles.label}>OTP Code</Text>
                        <View style={[
                            styles.inputContainer,
                            focusedField === "otp" && styles.inputContainerFocused
                        ]}>
                            <MaterialIcon
                                name="lock-clock"
                                size={20}
                                color={focusedField === "otp" ? "#3B82F6" : "#6B7280"}
                                style={styles.inputIcon}
                            />
                            <TextInput
                                ref={otpRef}
                                style={styles.input}
                                placeholder="123456"
                                placeholderTextColor="#6B7280"
                                value={otp}
                                onChangeText={setOtp}
                                keyboardType="number-pad"
                                returnKeyType="next"
                                onFocus={() => setFocusedField("otp")}
                                onBlur={() => setFocusedField(null)}
                                onSubmitEditing={() => passwordRef.current?.focus()}
                            />
                        </View>
                    </View>

                    {/* New Password Input */}
                    <View style={styles.inputWrapper}>
                        <Text style={styles.label}>New Password</Text>
                        <View style={[
                            styles.inputContainer,
                            focusedField === "password" && styles.inputContainerFocused
                        ]}>
                            <MaterialIcon
                                name="lock"
                                size={20}
                                color={focusedField === "password" ? "#3B82F6" : "#6B7280"}
                                style={styles.inputIcon}
                            />
                            <TextInput
                                ref={passwordRef}
                                style={styles.input}
                                placeholder="Min 6 characters"
                                placeholderTextColor="#6B7280"
                                value={password}
                                onChangeText={setPassword}
                                secureTextEntry={!showPassword}
                                autoCapitalize="none"
                                returnKeyType="next"
                                onFocus={() => setFocusedField("password")}
                                onBlur={() => setFocusedField(null)}
                                onSubmitEditing={() => confirmPasswordRef.current?.focus()}
                            />
                            <Pressable
                                onPress={() => setShowPassword(!showPassword)}
                                style={styles.eyeIcon}
                            >
                                <MaterialIcon
                                    name={showPassword ? "visibility" : "visibility-off"}
                                    size={20}
                                    color="#6B7280"
                                />
                            </Pressable>
                        </View>
                    </View>

                    {/* Confirm Password Input */}
                    <View style={styles.inputWrapper}>
                        <Text style={styles.label}>Confirm Password</Text>
                        <View style={[
                            styles.inputContainer,
                            focusedField === "confirmPassword" && styles.inputContainerFocused,
                            (!doPasswordsMatch && confirmPassword.length > 0) && styles.inputError
                        ]}>
                            <MaterialIcon
                                name="lock-outline"
                                size={20}
                                color={
                                    (!doPasswordsMatch && confirmPassword.length > 0) ? "#EF4444" :
                                        focusedField === "confirmPassword" ? "#3B82F6" : "#6B7280"
                                }
                                style={styles.inputIcon}
                            />
                            <TextInput
                                ref={confirmPasswordRef}
                                style={styles.input}
                                placeholder="Re-enter password"
                                placeholderTextColor="#6B7280"
                                value={confirmPassword}
                                onChangeText={setConfirmPassword}
                                secureTextEntry={!showPassword}
                                autoCapitalize="none"
                                returnKeyType="done"
                                onFocus={() => setFocusedField("confirmPassword")}
                                onBlur={() => setFocusedField(null)}
                                onSubmitEditing={handleResetPassword}
                            />
                        </View>
                        {(!doPasswordsMatch && confirmPassword.length > 0) && (
                            <Text style={styles.errorText}>Passwords do not match</Text>
                        )}
                    </View>

                    {/* Reset Button */}
                    <Pressable
                        style={[
                            styles.resetButton,
                            (loading || !isFormValid) && styles.buttonDisabled
                        ]}
                        onPress={handleResetPassword}
                        disabled={loading || !isFormValid}
                    >
                        {loading ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.resetButtonText}>Reset Password</Text>
                        )}
                    </Pressable>
                </View>
            </KeyboardAwareScreen>
        </ScreenLayout>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    backButton: {
        width: 40,
        height: 40,
        justifyContent: "center",
        marginBottom: 24,
    },
    title: {
        fontSize: 28,
        fontWeight: "700",
        color: "#fff",
        marginBottom: 12,
    },
    subtitle: {
        fontSize: 14,
        color: "#9CA3AF",
        lineHeight: 22,
        marginBottom: 32,
    },
    inputWrapper: {
        marginBottom: 20,
    },
    label: {
        fontSize: 14,
        fontWeight: "500",
        color: "#E5E7EB",
        marginBottom: 8,
    },
    inputContainer: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#1E293B",
        borderRadius: 12,
        borderWidth: 1,
        borderColor: "#334155",
        paddingHorizontal: 16,
        height: 52,
    },
    inputContainerFocused: {
        borderColor: "#3B82F6",
        backgroundColor: "#0F172A",
    },
    inputError: {
        borderColor: "#EF4444",
        backgroundColor: "rgba(239, 68, 68, 0.05)",
    },
    errorText: {
        color: "#EF4444",
        fontSize: 12,
        marginTop: 4,
        marginLeft: 4,
    },
    inputIcon: {
        marginRight: 12,
    },
    input: {
        flex: 1,
        fontSize: 16,
        color: "#fff",
    },
    eyeIcon: {
        padding: 4,
    },
    resetButton: {
        backgroundColor: "#3B82F6",
        borderRadius: 12,
        height: 52,
        alignItems: "center",
        justifyContent: "center",
        marginTop: 12,
    },
    buttonDisabled: {
        opacity: 0.5,
        backgroundColor: "#1E293B",
    },
    resetButtonText: {
        fontSize: 16,
        fontWeight: "600",
        color: "#fff",
    },
});
