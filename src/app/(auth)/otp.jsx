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
import { resendOTP, verifyOTP } from "@/redux/auth/authSlice";

const OTP_LENGTH = 6;
const RESEND_TIMER = 60; // seconds

export default function OTPScreen() {
  const { email: paramEmail, type } = useLocalSearchParams();
  const reduxEmail = useSelector((state) => state.auth.registrationEmail);
  const email = reduxEmail || paramEmail;

  const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(""));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resendTimer, setResendTimer] = useState(RESEND_TIMER);
  const [canResend, setCanResend] = useState(false);
  const [error, setError] = useState(null);
  const inputRefs = useRef([]);
  const dispatch = useDispatch();

  // Timer countdown
  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [resendTimer]);

  // Format timer display
  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Handle OTP input change
  const handleOtpChange = (value, index) => {
    // Only allow numbers
    if (value && !/^\d+$/.test(value)) return;

    const newOtp = [...otp];

    // Handle paste (multiple digits)
    if (value.length > 1) {
      const digits = value.slice(0, OTP_LENGTH).split("");
      digits.forEach((digit, i) => {
        if (index + i < OTP_LENGTH) {
          newOtp[index + i] = digit;
        }
      });
      setOtp(newOtp);
      // Focus last filled input or next empty
      const nextIndex = Math.min(index + digits.length, OTP_LENGTH - 1);
      inputRefs.current[nextIndex]?.focus();
      return;
    }

    newOtp[index] = value;
    setOtp(newOtp);
    if (error) setError(null);

    // Auto focus next input
    if (value && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  // Handle backspace
  const handleKeyPress = (e, index) => {
    if (e.nativeEvent.key === "Backspace") {
      if (error) setError(null);
      if (!otp[index] && index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
    }
  };

  // Handle verify
  const handleVerify = async () => {
    const otpCode = otp.join("");

    if (!email) {
      showToast.error("Error", "Email not found. Please try registering again.");
      return;
    }

    if (otpCode.length !== OTP_LENGTH) {
      setError("Please enter the complete 6-digit code");
      showToast.error("Error", "Please enter the complete 6-digit code");
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      const resultAction = await dispatch(verifyOTP({
        email,
        otp: otpCode
      }));

      if (verifyOTP.fulfilled.match(resultAction)) {
        showToast.success("Verified!", "OTP verified successfully");

        if (type === "forgot_password") {
          router.push({
            pathname: "/(auth)/resetpassword",
            params: { email, otp: otpCode }
          });
        } else {
          router.push({ pathname: "/(auth)/login", params: { email } });
        }
      } else {
        // Capture error from rejected action if needed, though handleError handles toasts
        setError("Invalid verification code");
      }
      // Error handling is managed by handleError in the thunk
    } catch (error) {
      console.error("Verification error:", error);
      showToast.error("Error", "An unexpected error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle resend code
  const handleResend = async () => {
    if (!canResend) return;

    try {
      const resultAction = await dispatch(resendOTP({ email }));

      if (resendOTP.fulfilled.match(resultAction)) {
        showToast.success("Code Sent!", "A new verification code has been sent");
        setResendTimer(RESEND_TIMER);
        setCanResend(false);
        setOtp(Array(OTP_LENGTH).fill(""));
        inputRefs.current[0]?.focus();
      }
    } catch (error) {
      console.error("Resend error:", error);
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
          <Text style={styles.title}>Verify Email</Text>
          <Text style={styles.subtitle}>
            Enter the 6-digit code sent to your email address
          </Text>
          <Text style={styles.email}>{email || "student@university.edu"}</Text>

          {error && (
            <View style={styles.errorContainer}>
              <MaterialIcon name="error-outline" size={16} color="#EF4444" />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          {/* OTP Input Boxes */}
          <View style={styles.otpContainer}>
            {otp.map((digit, index) => (
              <TextInput
                key={index}
                ref={(ref) => (inputRefs.current[index] = ref)}
                style={[
                  styles.otpInput,
                  digit && styles.otpInputFilled,
                  error && styles.otpInputError
                ]}
                value={digit}
                onChangeText={(value) => handleOtpChange(value, index)}
                onKeyPress={(e) => handleKeyPress(e, index)}
                keyboardType="number-pad"
                maxLength={1}
                selectTextOnFocus
                autoFocus={index === 0}
              />
            ))}
          </View>

          {/* Verify Button */}
          <Pressable
            style={[styles.verifyButton, isSubmitting && styles.buttonDisabled]}
            onPress={handleVerify}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <View style={styles.verifyButtonContent}>
                <Text style={styles.verifyButtonText}>Verify & Proceed</Text>
                <MaterialIcon name="arrow-forward" size={20} color="#fff" />
              </View>
            )}
          </Pressable>

          {/* Resend Code */}
          <View style={styles.resendContainer}>
            <Text style={styles.resendText}>Didn't receive the code? </Text>
            <Pressable onPress={handleResend} disabled={!canResend}>
              <Text
                style={[
                  styles.resendLink,
                  !canResend && styles.resendLinkDisabled,
                ]}
              >
                Resend Code
              </Text>
            </Pressable>
          </View>

          {/* Timer Badge */}
          {!canResend && (
            <View style={styles.timerBadge}>
              <MaterialIcon name="schedule" size={14} color="#9CA3AF" />
              <Text style={styles.timerText}>
                Resend in {formatTimer(resendTimer)}
              </Text>
            </View>
          )}
        </View>
      </KeyboardAwareScreen>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  errorContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(239, 68, 68, 0.1)",
    padding: 12,
    borderRadius: 8,
    marginBottom: 24,
    gap: 8,
  },
  errorText: {
    color: "#EF4444",
    fontSize: 14,
    fontWeight: "500",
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
    marginBottom: 8,
  },
  email: {
    fontSize: 15,
    fontWeight: "600",
    color: "#fff",
    marginBottom: 32,
  },
  otpContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 32,
    gap: 10,
  },
  otpInput: {
    flex: 1,
    height: 56,
    backgroundColor: "#1E293B",
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#334155",
    textAlign: "center",
    fontSize: 22,
    fontWeight: "600",
    color: "#fff",
  },
  otpInputFilled: {
    borderColor: "#3B82F6",
  },
  otpInputError: {
    borderColor: "#EF4444",
    backgroundColor: "rgba(239, 68, 68, 0.05)",
  },
  verifyButton: {
    backgroundColor: "#3B82F6",
    borderRadius: 12,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  verifyButtonContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  verifyButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#fff",
  },
  resendContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  resendText: {
    fontSize: 14,
    color: "#9CA3AF",
  },
  resendLink: {
    fontSize: 14,
    color: "#3B82F6",
    fontWeight: "600",
  },
  resendLinkDisabled: {
    opacity: 0.5,
  },
  timerBadge: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#1E293B",
    alignSelf: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    gap: 8,
  },
  timerText: {
    fontSize: 13,
    color: "#9CA3AF",
    fontWeight: "500",
  },
});
