import { Link, router } from "expo-router";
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
import handleError from "@/utils/ErrorHandler";
import { login, resetAuthStatus } from "@/redux/auth/authSlice";
import { useSafeAreaInsets } from "react-native-safe-area-context";
const ROLES = {
  STUDENT: "student",
  INSTRUCTOR: "instructor",
};

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState(ROLES.STUDENT);
  const dispatch = useDispatch();
  const insets = useSafeAreaInsets();

  // Get auth state from Redux
  const { user, isAuthenticated, loading, error } = useSelector(
    (state) => state.auth,
  );
  const isSubmitting = loading;
  const passwordRef = useRef(null);

  const [emailFocused, setEmailFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [errors, setErrors] = useState({});

  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const isFormValid = isEmailValid && password.length >= 6;

  // Handle navigation after successful login
  useEffect(() => {
    if (isAuthenticated && user) {
      showToast.success("Welcome back!", "Login successful");

      // Navigate based on user role
      const userRole = user.role?.toLowerCase();
      if (userRole === "admin") {
        router.replace("/(admin)/(tabs)");
      } else if (userRole === "instructor") {
        router.replace("/(instructor)/(tabs)");
      } else {
        router.replace("/(students)/(tabs)");
      }
    }
  }, [isAuthenticated, user]);

  // Show error toast when login fails
  useEffect(() => {
    if (!isSubmitting && error) {
      const friendlyMessage = handleError(error);
      setErrors((prev) => ({ ...prev, form: friendlyMessage }));
      dispatch(resetAuthStatus());
    }
  }, [isSubmitting, error, dispatch]);

  const handleLogin = async () => {
    const newErrors = {};

    if (!email) {
      newErrors.email = "Email is required";
    } else if (!isEmailValid) {
      newErrors.email = "Please enter a valid email";
    }

    if (!password) {
      newErrors.password = "Password is required";
    } else if (password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      showToast.error("Validation Error", "Please fix the errors below");
      return;
    }

    setErrors({});

    dispatch(login({ email, password }));
  };

  return (
    <ScreenLayout bgColor="#0F172A" style={styles.container}>
      <View style={styles.root}>
        <KeyboardAwareScreen backgroundColor="#0F172A">
          <View style={styles.container}>
            {/* Logo */}
            <View style={styles.logoContainer}>
              <MaterialIcon name="school" size={40} color="#fff" />
            </View>

            {/* Title */}
            <Text style={styles.title}>LearnPath LMS</Text>
            <Text style={styles.subtitle}>
              Welcome back! Please select your{"\n"}role to continue.
            </Text>

            {/* Role Selector */}
            <View style={styles.roleContainer}>
              <Pressable
                style={[
                  styles.roleButton,
                  selectedRole === ROLES.STUDENT && styles.roleButtonActive,
                ]}
                onPress={() => setSelectedRole(ROLES.STUDENT)}
              >
                <MaterialIcon
                  name="person"
                  size={18}
                  color={selectedRole === ROLES.STUDENT ? "#fff" : "#6B7280"}
                />
                <Text
                  style={[
                    styles.roleText,
                    selectedRole === ROLES.STUDENT && styles.roleTextActive,
                  ]}
                >
                  Student
                </Text>
              </Pressable>
              <Pressable
                style={[
                  styles.roleButton,
                  selectedRole === ROLES.INSTRUCTOR && styles.roleButtonActive,
                ]}
                onPress={() => setSelectedRole(ROLES.INSTRUCTOR)}
              >
                <MaterialIcon
                  name="cast-for-education"
                  size={18}
                  color={selectedRole === ROLES.INSTRUCTOR ? "#fff" : "#6B7280"}
                />
                <Text
                  style={[
                    styles.roleText,
                    selectedRole === ROLES.INSTRUCTOR && styles.roleTextActive,
                  ]}
                >
                  Instructor
                </Text>
              </Pressable>
            </View>

            {/* Conditional Fields Based on Role */}
            {selectedRole === ROLES.STUDENT ? (
              <>
                {/* Student Email Input */}
                <View style={styles.inputWrapper}>
                  <Text style={styles.label}>Student Email</Text>
                  <View
                    style={[
                      styles.inputContainer,
                      emailFocused && styles.inputContainerFocused,
                      errors.email && styles.inputError,
                    ]}
                  >
                    <MaterialIcon
                      name="mail"
                      size={20}
                      color={emailFocused ? "#3B82F6" : "#6B7280"}
                      style={styles.inputIcon}
                    />
                    <TextInput
                      style={styles.input}
                      placeholder="student@university.edu"
                      placeholderTextColor="#6B7280"
                      value={email}
                      onChangeText={(value) => {
                        setEmail(value);
                        if (errors.email || errors.form) {
                          setErrors((prev) => ({
                            ...prev,
                            email: null,
                            form: null,
                          }));
                        }
                      }}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoComplete="email"
                      autoCorrect={false}
                      returnKeyType="next"
                      onFocus={() => setEmailFocused(true)}
                      onBlur={() => setEmailFocused(false)}
                      onSubmitEditing={() => passwordRef.current?.focus()}
                    />
                  </View>
                  {errors.email && (
                    <Text style={styles.fieldErrorText}>{errors.email}</Text>
                  )}
                </View>
              </>
            ) : (
              <>
                {/* Instructor Email Input */}
                <View style={styles.inputWrapper}>
                  <Text style={styles.label}>Instructor Email</Text>
                  <View
                    style={[
                      styles.inputContainer,
                      emailFocused && styles.inputContainerFocused,
                      errors.email && styles.inputError,
                    ]}
                  >
                    <MaterialIcon
                      name="mail"
                      size={20}
                      color={emailFocused ? "#3B82F6" : "#6B7280"}
                      style={styles.inputIcon}
                    />
                    <TextInput
                      style={styles.input}
                      placeholder="instructor@university.edu"
                      placeholderTextColor="#6B7280"
                      value={email}
                      onChangeText={(value) => {
                        setEmail(value);
                        if (errors.email || errors.form) {
                          setErrors((prev) => ({
                            ...prev,
                            email: null,
                            form: null,
                          }));
                        }
                      }}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoComplete="email"
                      autoCorrect={false}
                      returnKeyType="next"
                      onFocus={() => setEmailFocused(true)}
                      onBlur={() => setEmailFocused(false)}
                      onSubmitEditing={() => passwordRef.current?.focus()}
                    />
                  </View>
                  {errors.email && (
                    <Text style={styles.fieldErrorText}>{errors.email}</Text>
                  )}
                </View>
              </>
            )}

            {/* Password Input */}
            <View style={styles.inputWrapper}>
              <Text style={styles.label}>Password</Text>
              <View
                style={[
                  styles.inputContainer,
                  passwordFocused && styles.inputContainerFocused,
                  errors.password && styles.inputError,
                ]}
              >
                <MaterialIcon
                  name="lock"
                  size={20}
                  color={passwordFocused ? "#3B82F6" : "#6B7280"}
                  style={styles.inputIcon}
                />
                <TextInput
                  ref={passwordRef}
                  style={styles.input}
                  placeholder="••••••••••"
                  placeholderTextColor="#6B7280"
                  value={password}
                  onChangeText={(value) => {
                    setPassword(value);
                    if (errors.password || errors.form) {
                      setErrors((prev) => ({
                        ...prev,
                        password: null,
                        form: null,
                      }));
                    }
                  }}
                  secureTextEntry={!showPassword}
                  autoComplete="password"
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="done"
                  onFocus={() => setPasswordFocused(true)}
                  onBlur={() => setPasswordFocused(false)}
                  onSubmitEditing={handleLogin}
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
              {errors.password && (
                <Text style={styles.fieldErrorText}>{errors.password}</Text>
              )}
            </View>

            {/* Forgot Password */}
            <View style={styles.forgotContainer}>
              <Link href="/(auth)/forgotpassword" asChild>
                <Pressable>
                  <Text style={styles.forgotText}>Forgot Password?</Text>
                </Pressable>
              </Link>
            </View>

            {errors.form && (
              <View style={styles.errorContainer}>
                <MaterialIcon name="error-outline" size={16} color="#EF4444" />
                <Text style={styles.errorText}>{errors.form}</Text>
              </View>
            )}

            {/* Login Button */}
            <Pressable
              style={[
                styles.loginButton,
                (isSubmitting || !isFormValid) && styles.buttonDisabled,
              ]}
              onPress={handleLogin}
              disabled={isSubmitting || !isFormValid}
            >
              {isSubmitting ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <View style={styles.loginButtonContent}>
                  <Text style={styles.loginButtonText}>Login</Text>
                  <MaterialIcon name="arrow-forward" size={20} color="#fff" />
                </View>
              )}
            </Pressable>
          </View>
        </KeyboardAwareScreen>

        {/* Sign Up Link */}
        <View style={[styles.signupContainer, { bottom: insets.bottom + 12 }]}>
          <Text style={styles.signupText}>Don't have an account? </Text>
          <Link href="/(auth)/register" asChild>
            <Pressable>
              <Text style={styles.signupLink}>Sign Up</Text>
            </Pressable>
          </Link>
        </View>
      </View>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  logoContainer: {
    width: 72,
    height: 72,
    backgroundColor: "#3B82F6",
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#fff",
    textAlign: "center",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: "#9CA3AF",
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 32,
  },
  roleContainer: {
    flexDirection: "row",
    backgroundColor: "#1E293B",
    borderRadius: 12,
    padding: 4,
    marginBottom: 28,
  },
  roleButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 10,
    gap: 8,
  },
  roleButtonActive: {
    backgroundColor: "#3B82F6",
  },
  roleText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#6B7280",
  },
  roleTextActive: {
    color: "#fff",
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
    transition: "all 0.2s ease-in-out",
  },
  inputContainerFocused: {
    borderColor: "#3B82F6",
    backgroundColor: "#0F172A",
  },
  inputError: {
    borderColor: "#EF4444",
    backgroundColor: "rgba(239, 68, 68, 0.05)",
  },
  fieldErrorText: {
    color: "#EF4444",
    fontSize: 12,
    marginTop: 6,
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
  forgotContainer: {
    alignItems: "flex-end",
    marginBottom: 24,
  },
  forgotText: {
    fontSize: 14,
    color: "#3B82F6",
    fontWeight: "500",
  },
  errorContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(239, 68, 68, 0.1)",
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    gap: 8,
  },
  errorText: {
    color: "#EF4444",
    fontSize: 14,
    fontWeight: "500",
  },
  loginButton: {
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
  loginButtonContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  loginButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#fff",
  },
  signupContainer: {
    position: "absolute",
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "center",
    paddingTop: 10,
  },
  signupText: {
    fontSize: 14,
    color: "#9CA3AF",
  },
  signupLink: {
    fontSize: 14,
    color: "#3B82F6",
    fontWeight: "600",
  },
});
