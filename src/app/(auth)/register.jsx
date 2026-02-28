import KeyboardAwareScreen from "@/components/ui/KeyboardAwareScreen";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import ScreenLayout from "@/components/ui/Screenlayout";
import { showToast } from "@/components/ui/Toast";
import { setRegistrationEmail } from "@/redux/auth/authSlice";
import { getPublicDepartments } from "@/redux/public/departmentSlice";
import { registerInstructor } from "@/redux/public/instructorSlice";
import { getPublicPrograms } from "@/redux/public/programSlice";
import { registerStudent } from "@/redux/public/studentSlice";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useDispatch, useSelector } from "react-redux";

const ROLES = {
  STUDENT: "student",
  INSTRUCTOR: "instructor",
};

export default function RegisterScreen() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [employeeNo, setEmployeeNo] = useState(""); // Instructor
  const [agNo, setAgNo] = useState(""); // Student
  const [departmentId, setDepartmentId] = useState("");
  const [programId, setProgramId] = useState(""); // Student
  const [admissionDate, setAdmissionDate] = useState(""); // Student
  const [image, setImage] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState(ROLES.STUDENT);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showDeptModal, setShowDeptModal] = useState(false);
  const [showProgModal, setShowProgModal] = useState(false);
  const [errors, setErrors] = useState({});

  const dispatch = useDispatch();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { departments } = useSelector((state) => state.publicDepartment);
  const { programs } = useSelector((state) => state.publicProgram);

  useEffect(() => {
    dispatch(getPublicDepartments());
    dispatch(getPublicPrograms());
  }, [dispatch]);

  // Reset Program when Department changes to maintain data integrity
  useEffect(() => {
    setProgramId("");
  }, [departmentId]);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      showToast.error("Permission Needed", "We need camera roll permissions to upload profile picture.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
      if (errors.image) setErrors(prev => ({ ...prev, image: null }));
    }
  };

  const handleRegister = async () => {
    const isInstructor = selectedRole === ROLES.INSTRUCTOR;
    const newErrors = {};

    if (!firstName) newErrors.firstName = "First name is required";
    if (!lastName) newErrors.lastName = "Last name is required";
    if (!email) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = "Invalid email format";
    }

    if (!password) {
      newErrors.password = "Password is required";
    } else if (password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    if (isInstructor) {
      if (!employeeNo) newErrors.employeeNo = "Employee number is required";
      if (!departmentId) newErrors.departmentId = "Department is required";
    } else {
      if (!agNo) newErrors.agNo = "Ag number is required";
      if (!departmentId) newErrors.departmentId = "Department is required";
      if (!programId) newErrors.programId = "Program is required";
      if (!admissionDate) newErrors.admissionDate = "Admission date is required";
    }

    if (!image) newErrors.image = "Profile picture is required";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      showToast.error("Validation Error", "Please fix the errors highlighted below");
      return;
    }

    if (!agreedToTerms) {
      showToast.error("Error", "Please agree to Terms of Service and Privacy Policy");
      return;
    }

    setErrors({});

    setIsSubmitting(true);
    try {
      const registrationData = {
        firstName,
        lastName,
        email,
        password,
        role: selectedRole,
        ...(isInstructor ? { employeeNo, departmentId } : { agNo, departmentId, programId, admissionDate })
      };

      // Add profile image if selected
      if (image) {
        const filename = image.split('/').pop();
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : `image`;

        registrationData.profileImageUrl = {
          uri: image,
          name: filename,
          type: type,
        };
      }

      console.log("Registering with:", registrationData);

      let resultAction;
      if (isInstructor) {
        resultAction = await dispatch(registerInstructor(registrationData));
      } else {
        resultAction = await dispatch(registerStudent(registrationData));
      }

      const successAction = isInstructor ? registerInstructor.fulfilled : registerStudent.fulfilled;

      if (successAction.match(resultAction)) {
        showToast.success("Success", "Account created successfully! Please verify your email.");
        router.replace("/otp");
      }
      // Rejection is handled by handleError in the thunks
    } catch (error) {
      console.error("Registration error:", error);

      // Senior Recovery: Handle "Email already exists" during intermittent network failures
      const rawError = error?.response?.data?.message || error?.message || "";
      if (rawError.toLowerCase().includes("email") && (rawError.includes("P2002") || rawError.toLowerCase().includes("exists"))) {
        showToast.info("Account Found", "It looks like your account was already created. Let's verify your email!");
        dispatch(setRegistrationEmail(email)); // Save email to Redux
        router.replace("/otp");
        return;
      }

      // Default fallback in case the thunk itself crashes before handleError
      if (!isSubmitting) showToast.error("Error", "An unexpected error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ScreenLayout bgColor="#0F172A" style={styles.container}>
      <View style={styles.root}>
        <KeyboardAwareScreen backgroundColor="#0F172A">
          <View style={styles.container}>
            {/* Back Button */}
            <Pressable style={styles.backButton} onPress={() => router.back()}>
              <MaterialIcon name="arrow-back" size={24} color="#fff" />
            </Pressable>

            {/* Title */}
            <Text style={styles.title}>Create your{"\n"}Account</Text>
            <Text style={styles.subtitle}>
              Join us to start learning or teaching
            </Text>

            {/* Role Selection */}
            <Text style={styles.roleLabel}>I am a...</Text>
            <View style={styles.roleContainer}>
              {/* Student Card */}
              <Pressable
                style={[
                  styles.roleCard,
                  selectedRole === ROLES.STUDENT && styles.roleCardActive,
                ]}
                onPress={() => setSelectedRole(ROLES.STUDENT)}
              >
                {selectedRole === ROLES.STUDENT && (
                  <View style={styles.checkMark}>
                    <MaterialIcon
                      name="check-circle"
                      size={16}
                      color="#3B82F6"
                    />
                  </View>
                )}
                <View
                  style={[
                    styles.roleIconContainer,
                    selectedRole === ROLES.STUDENT &&
                    styles.roleIconContainerActive,
                  ]}
                >
                  <MaterialIcon
                    name="school"
                    size={28}
                    color={selectedRole === ROLES.STUDENT ? "#fff" : "#6B7280"}
                  />
                </View>
                <Text
                  style={[
                    styles.roleCardText,
                    selectedRole === ROLES.STUDENT && styles.roleCardTextActive,
                  ]}
                >
                  Student
                </Text>
              </Pressable>

              {/* Instructor Card */}
              <Pressable
                style={[
                  styles.roleCard,
                  selectedRole === ROLES.INSTRUCTOR && styles.roleCardActive,
                ]}
                onPress={() => setSelectedRole(ROLES.INSTRUCTOR)}
              >
                {selectedRole === ROLES.INSTRUCTOR && (
                  <View style={styles.checkMark}>
                    <MaterialIcon
                      name="check-circle"
                      size={16}
                      color="#3B82F6"
                    />
                  </View>
                )}
                <View
                  style={[
                    styles.roleIconContainer,
                    selectedRole === ROLES.INSTRUCTOR &&
                    styles.roleIconContainerActive,
                  ]}
                >
                  <MaterialIcon
                    name="cast-for-education"
                    size={28}
                    color={
                      selectedRole === ROLES.INSTRUCTOR ? "#fff" : "#6B7280"
                    }
                  />
                </View>
                <Text
                  style={[
                    styles.roleCardText,
                    selectedRole === ROLES.INSTRUCTOR &&
                    styles.roleCardTextActive,
                  ]}
                >
                  Instructor
                </Text>
              </Pressable>
            </View>

            {/* Role Selective Fields - PROFILE IMAGE (Shared) */}
            <View style={styles.imagePickerContainer}>
              <Pressable
                onPress={pickImage}
                style={[styles.avatarWrapper, errors.image && styles.inputError]}
              >
                {image ? (
                  <Image source={{ uri: image }} style={styles.avatar} />
                ) : (
                  <View style={styles.avatarPlaceholder}>
                    <MaterialIcon name="add-a-photo" size={24} color={errors.image ? "#EF4444" : "#3B82F6"} />
                  </View>
                )}
              </Pressable>
              <Text style={[styles.imageLabel, errors.image && { color: "#EF4444" }]}>
                {errors.image || "Add Profile Photo"}
              </Text>
            </View>

            {/* Names Row (Shared) */}
            <View style={styles.row}>
              <View style={[styles.inputWrapper, { flex: 1 }]}>
                <Text style={styles.label}>First Name</Text>
                <View style={[styles.inputContainer, errors.firstName && styles.inputError]}>
                  <TextInput
                    style={styles.input}
                    placeholder="John"
                    placeholderTextColor="#6B7280"
                    value={firstName}
                    onChangeText={(val) => {
                      setFirstName(val);
                      if (errors.firstName) setErrors(prev => ({ ...prev, firstName: null }));
                    }}
                  />
                </View>
                {errors.firstName && <Text style={styles.errorText}>{errors.firstName}</Text>}
              </View>
              <View style={[styles.inputWrapper, { flex: 1 }]}>
                <Text style={styles.label}>Last Name</Text>
                <View style={[styles.inputContainer, errors.lastName && styles.inputError]}>
                  <TextInput
                    style={styles.input}
                    placeholder="Smith"
                    placeholderTextColor="#6B7280"
                    value={lastName}
                    onChangeText={(val) => {
                      setLastName(val);
                      if (errors.lastName) setErrors(prev => ({ ...prev, lastName: null }));
                    }}
                  />
                </View>
                {errors.lastName && <Text style={styles.errorText}>{errors.lastName}</Text>}
              </View>
            </View>

            {selectedRole === ROLES.STUDENT ? (
              <>
                {/* Student specific fields */}
                <View style={styles.inputWrapper}>
                  <Text style={styles.label}>Ag Number</Text>
                  <View style={[styles.inputContainer, errors.agNo && styles.inputError]}>
                    <MaterialIcon name="fingerprint" size={20} color={errors.agNo ? "#EF4444" : "#6B7280"} style={styles.inputIcon} />
                    <TextInput
                      style={styles.input}
                      placeholder="2024-AG-1234"
                      placeholderTextColor="#6B7280"
                      value={agNo}
                      onChangeText={(val) => {
                        setAgNo(val);
                        if (errors.agNo) setErrors(prev => ({ ...prev, agNo: null }));
                      }}
                    />
                  </View>
                  {errors.agNo && <Text style={styles.errorText}>{errors.agNo}</Text>}
                </View>

                {/* Dept & Program for Student */}
                <View style={styles.row}>
                  <View style={[styles.inputWrapper, { flex: 1 }]}>
                    <Text style={styles.label}>Department</Text>
                    <Pressable
                      onPress={() => setShowDeptModal(true)}
                      style={[styles.inputContainer, errors.departmentId && styles.inputError]}
                    >
                      <Text style={[styles.input, { color: departmentId ? "#fff" : "#6B7280", fontSize: 13 }]} numberOfLines={1}>
                        {(departments || []).find(d => d.id === departmentId)?.name || "Dept"}
                      </Text>
                    </Pressable>
                    {errors.departmentId && <Text style={styles.errorText}>{errors.departmentId}</Text>}
                  </View>
                  <View style={[styles.inputWrapper, { flex: 1 }]}>
                    <Text style={styles.label}>Program</Text>
                    <Pressable
                      onPress={() => setShowProgModal(true)}
                      style={[styles.inputContainer, errors.programId && styles.inputError]}
                    >
                      <Text style={[styles.input, { color: programId ? "#fff" : "#6B7280", fontSize: 13 }]} numberOfLines={1}>
                        {(programs || []).find(p => p.id === programId)?.name || "Program"}
                      </Text>
                    </Pressable>
                    {errors.programId && <Text style={styles.errorText}>{errors.programId}</Text>}
                  </View>
                </View>

                {/* Admission Date */}
                <View style={styles.inputWrapper}>
                  <Text style={styles.label}>Admission Date</Text>
                  <View style={[styles.inputContainer, errors.admissionDate && styles.inputError]}>
                    <MaterialIcon name="calendar-today" size={20} color={errors.admissionDate ? "#EF4444" : "#6B7280"} style={styles.inputIcon} />
                    <TextInput
                      style={styles.input}
                      placeholder="YYYY-MM-DD"
                      placeholderTextColor="#6B7280"
                      value={admissionDate}
                      onChangeText={(val) => {
                        setAdmissionDate(val);
                        if (errors.admissionDate) setErrors(prev => ({ ...prev, admissionDate: null }));
                      }}
                    />
                  </View>
                  {errors.admissionDate && <Text style={styles.errorText}>{errors.admissionDate}</Text>}
                </View>
              </>
            ) : (
              <>
                {/* Instructor only fields */}
                <View style={styles.inputWrapper}>
                  <Text style={styles.label}>Employee Number</Text>
                  <View style={[styles.inputContainer, errors.employeeNo && styles.inputError]}>
                    <MaterialIcon name="badge" size={20} color={errors.employeeNo ? "#EF4444" : "#6B7280"} style={styles.inputIcon} />
                    <TextInput
                      style={styles.input}
                      placeholder="EMP-123456"
                      placeholderTextColor="#6B7280"
                      value={employeeNo}
                      onChangeText={(val) => {
                        setEmployeeNo(val);
                        if (errors.employeeNo) setErrors(prev => ({ ...prev, employeeNo: null }));
                      }}
                    />
                  </View>
                  {errors.employeeNo && <Text style={styles.errorText}>{errors.employeeNo}</Text>}
                </View>

                <View style={styles.inputWrapper}>
                  <Text style={styles.label}>Department</Text>
                  <Pressable
                    onPress={() => setShowDeptModal(true)}
                    style={[styles.inputContainer, errors.departmentId && styles.inputError]}
                  >
                    <MaterialIcon name="domain" size={20} color={errors.departmentId ? "#EF4444" : "#6B7280"} style={styles.inputIcon} />
                    <Text style={[styles.input, { color: departmentId ? "#fff" : "#6B7280" }]}>
                      {departments.find(d => d.id === departmentId)?.name || "Select Department"}
                    </Text>
                    <MaterialIcon name="arrow-drop-down" size={24} color="#6B7280" />
                  </Pressable>
                  {errors.departmentId && <Text style={styles.errorText}>{errors.departmentId}</Text>}
                </View>
              </>
            )}

            {/* Common Fields */}
            <View style={styles.inputWrapper}>
              <Text style={styles.label}>Email Address</Text>
              <View style={[styles.inputContainer, errors.email && styles.inputError]}>
                <MaterialIcon name="mail" size={20} color={errors.email ? "#EF4444" : "#6B7280"} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="name@example.com"
                  placeholderTextColor="#6B7280"
                  value={email}
                  onChangeText={(val) => {
                    setEmail(val);
                    if (errors.email) setErrors(prev => ({ ...prev, email: null }));
                  }}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>
              {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
            </View>

            {/* Password */}
            <View style={styles.inputWrapper}>
              <Text style={styles.label}>Password</Text>
              <View style={[styles.inputContainer, errors.password && styles.inputError]}>
                <MaterialIcon
                  name="lock"
                  size={20}
                  color={errors.password ? "#EF4444" : "#6B7280"}
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.input}
                  placeholder="••••••••"
                  placeholderTextColor="#6B7280"
                  value={password}
                  onChangeText={(val) => {
                    setPassword(val);
                    if (errors.password) setErrors(prev => ({ ...prev, password: null }));
                  }}
                  secureTextEntry={!showPassword}
                  autoComplete="new-password"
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
              {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}
            </View>

            {/* Terms Checkbox */}
            <Pressable
              style={styles.termsContainer}
              onPress={() => setAgreedToTerms(!agreedToTerms)}
            >
              <View
                style={[
                  styles.checkbox,
                  agreedToTerms && styles.checkboxChecked,
                ]}
              >
                {agreedToTerms && (
                  <MaterialIcon name="check" size={14} color="#fff" />
                )}
              </View>
              <Text style={styles.termsText}>
                I agree to the{" "}
                <Text style={styles.termsLink}>Terms of Service</Text> and{" "}
                <Text style={styles.termsLink}>Privacy Policy</Text>
              </Text>
            </Pressable>

            {/* Sign Up Button */}
            <Pressable
              style={[
                styles.signupButton,
                isSubmitting && styles.buttonDisabled,
              ]}
              onPress={handleRegister}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.signupButtonText}>Sign Up</Text>
              )}
            </Pressable>
            {/* Footer Links */}
            <View style={styles.footer}>
              <Text style={styles.footerText}>Already have an account? </Text>
              <Pressable onPress={() => router.push("/login")}>
                <Text style={styles.footerLink}>Login</Text>
              </Pressable>
            </View>

            <View style={[styles.footer, { marginTop: 0 }]}>
              <Text style={styles.footerText}>Need to verify your email? </Text>
              <Pressable onPress={() => router.push("/otp")}>
                <Text style={styles.footerLink}>Verify Now</Text>
              </Pressable>
            </View>
          </View>

        </KeyboardAwareScreen>

        {/* Department Selection Modal */}
        <Modal
          visible={showDeptModal}
          transparent
          animationType="slide"
          onRequestClose={() => setShowDeptModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Select Department</Text>
                <Pressable onPress={() => setShowDeptModal(false)}>
                  <MaterialIcon name="close" size={24} color="#fff" />
                </Pressable>
              </View>
              <ScrollView>
                {departments && departments.length > 0 ? (
                  departments.map((dept) => (
                    <Pressable
                      key={dept.id}
                      style={styles.deptItem}
                      onPress={() => {
                        setDepartmentId(dept.id);
                        setShowDeptModal(false);
                      }}
                    >
                      <Text style={styles.deptItemText}>{dept.name}</Text>
                      {departmentId === dept.id && (
                        <MaterialIcon name="check" size={20} color="#3B82F6" />
                      )}
                    </Pressable>
                  ))
                ) : (
                  <Text style={[styles.deptItemText, { textAlign: 'center', opacity: 0.5 }]}>
                    No departments available
                  </Text>
                )}
              </ScrollView>
            </View>
          </View>
        </Modal>

        {/* Program Selection Modal */}
        <Modal
          visible={showProgModal}
          transparent
          animationType="slide"
          onRequestClose={() => setShowProgModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Select Program</Text>
                <Pressable onPress={() => setShowProgModal(false)}>
                  <MaterialIcon name="close" size={24} color="#fff" />
                </Pressable>
              </View>
              <ScrollView>
                {programs && programs.length > 0 ? (
                  programs
                    .filter(prog => !departmentId || prog.departmentId === departmentId)
                    .map((prog) => (
                      <Pressable
                        key={prog.id}
                        style={styles.deptItem}
                        onPress={() => {
                          setProgramId(prog.id);
                          setShowProgModal(false);
                        }}
                      >
                        <Text style={styles.deptItemText}>{prog.name}</Text>
                        {programId === prog.id && (
                          <MaterialIcon name="check" size={20} color="#3B82F6" />
                        )}
                      </Pressable>
                    ))
                ) : (
                  <Text style={[styles.deptItemText, { textAlign: 'center', opacity: 0.5 }]}>
                    {departmentId ? "No programs available for this department" : "Please select a department first"}
                  </Text>
                )}
              </ScrollView>
            </View>
          </View>
        </Modal>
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
    paddingBottom: 36,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    marginBottom: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: "700",
    color: "#fff",
    marginBottom: 8,
    lineHeight: 40,
  },
  subtitle: {
    fontSize: 14,
    color: "#9CA3AF",
    marginBottom: 28,
  },
  roleLabel: {
    fontSize: 14,
    color: "#9CA3AF",
    marginBottom: 12,
  },
  roleContainer: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 24,
  },
  roleCard: {
    flex: 1,
    backgroundColor: "#1E293B",
    borderRadius: 16,
    paddingVertical: 20,
    alignItems: "center",
    borderWidth: 2,
    borderColor: "transparent",
    position: "relative",
  },
  roleCardActive: {
    borderColor: "#3B82F6",
    backgroundColor: "#1E3A5F",
  },
  checkMark: {
    position: "absolute",
    top: 8,
    right: 8,
  },
  roleIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: "#334155",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  roleIconContainerActive: {
    backgroundColor: "#3B82F6",
  },
  roleCardText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#9CA3AF",
  },
  roleCardTextActive: {
    color: "#3B82F6",
  },
  inputWrapper: {
    marginBottom: 16,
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
  eyeIcon: {
    padding: 4,
  },
  termsContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 24,
    marginTop: 8,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#334155",
    backgroundColor: "#1E293B",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
    marginTop: 2,
  },
  checkboxChecked: {
    backgroundColor: "#3B82F6",
    borderColor: "#3B82F6",
  },
  termsText: {
    flex: 1,
    fontSize: 13,
    color: "#9CA3AF",
    lineHeight: 20,
  },
  termsLink: {
    color: "#3B82F6",
    fontWeight: "500",
  },
  signupButton: {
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
  signupButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#fff",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 16,
  },
  footerText: {
    fontSize: 14,
    color: "#9CA3AF",
  },
  footerLink: {
    fontSize: 14,
    color: "#3B82F6",
    fontWeight: "600",
  },
  row: {
    flexDirection: "row",
    gap: 12,
  },
  imagePickerContainer: {
    alignItems: "center",
    marginBottom: 24,
  },
  avatarWrapper: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#1E293B",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#334155",
    overflow: "hidden",
  },
  avatar: {
    width: "100%",
    height: "100%",
  },
  avatarPlaceholder: {
    alignItems: "center",
  },
  imageLabel: {
    color: "#3B82F6",
    fontSize: 14,
    fontWeight: "600",
    marginTop: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#1E293B",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: "70%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#fff",
  },
  deptItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#334155",
  },
  deptItemText: {
    fontSize: 16,
    color: "#E5E7EB",
  },
});
