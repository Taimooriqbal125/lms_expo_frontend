import { forgotPassword, setRegistrationEmail } from "@/redux/auth/authSlice";
import { router } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useDispatch } from "react-redux";

import KeyboardAwareScreen from "@/components/ui/KeyboardAwareScreen";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import ScreenLayout from "@/components/ui/Screenlayout";
import { showToast } from "@/components/ui/Toast";

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const dispatch = useDispatch();

  const handleSendCode = async () => {
    setError(null);
    if (!email) {
      setError("Email address is required");
      showToast.error("Error", "Please enter your email address");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError("Invalid email format");
      showToast.error("Error", "Please enter a valid email address");
      return;
    }

    setIsSubmitting(true);
    try {
      const resultAction = await dispatch(forgotPassword({ email }));

      if (forgotPassword.fulfilled.match(resultAction)) {
        showToast.success(
          "Code Sent!",
          "Please check your email for the verification code",
        );

        // Save to redux state as well for backup
        dispatch(setRegistrationEmail(email));

        // Navigate to OTP with type context
        router.push({
          pathname: "/(auth)/resetpassword",
          params: { email, type: "forgot_password" }
        });
      }
    } catch (err) {
      console.error("Forgot password dispatch error:", err);
    } finally {
      setIsSubmitting(false);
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
          <Text style={styles.title}>Forgot Password?</Text>
          <Text style={styles.subtitle}>
            Enter your email address to receive a 6-digit{"\n"}verification
            code.
          </Text>

          {/* Email Input */}
          <View style={styles.inputWrapper}>
            <Text style={styles.label}>Email Address</Text>
            <View style={[styles.inputContainer, error && styles.inputError]}>
              <MaterialIcon
                name="mail"
                size={20}
                color={error ? "#EF4444" : "#6B7280"}
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                placeholder="student@university.edu"
                placeholderTextColor="#6B7280"
                value={email}
                onChangeText={(val) => {
                  setEmail(val);
                  if (error) setError(null);
                }}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
              />
            </View>
            {error && <Text style={styles.errorText}>{error}</Text>}
          </View>

          {/* Send Code Button */}
          <Pressable
            style={[styles.sendButton, isSubmitting && styles.buttonDisabled]}
            onPress={handleSendCode}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.sendButtonText}>Send Code</Text>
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
    marginBottom: 24,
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
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: "#fff",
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
  sendButton: {
    backgroundColor: "#3B82F6",
    borderRadius: 12,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  sendButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#fff",
  },
});
