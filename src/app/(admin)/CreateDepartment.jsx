import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View
} from "react-native";
import { useDispatch, useSelector } from "react-redux";

import { MaterialIcon } from "@/components/ui/MaterialIcon";
import ScreenLayout from "@/components/ui/Screenlayout";
import { showToast } from "@/components/ui/Toast";
import { clearDepartmentError, clearDepartmentMessage, createDepartment, updateDepartment,getAllDepartments } from "@/redux/admin/departmentSlice";
import { getAllInstructors } from "@/redux/admin/instructorSlice";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Header from "@/components/ui/Header";

export default function CreateDepartment() {
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch();
  const { id } = useLocalSearchParams();
  const isEditMode = !!id;

  const { instructors, loading: loadingInstructors } = useSelector((state) => state.instructor);
  const { departments, loading: creating, error, message } = useSelector((state) => state.department);

  const [departmentCode, setDepartmentCode] = useState("");
  const [departmentName, setDepartmentName] = useState("");
  const [selectedHOD, setSelectedHOD] = useState(null);
  const [isActive, setIsActive] = useState(true);

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    dispatch(getAllInstructors());
  }, [dispatch]);

  // Pre-populate data in Edit Mode
  useEffect(() => {
    if (isEditMode && departments.length > 0) {
      const dept = departments.find(d => d.id.toString() === id.toString());
      if (dept) {
        setDepartmentCode(dept.code);
        setDepartmentName(dept.name);
        setIsActive(dept.status === "active");

        // Match the HOD from instructors list
        if (instructors.length > 0 && dept.hodUserId) {
          const hod = instructors.find(ins => ins.userId === dept.hodUserId);
          if (hod) {
            setSelectedHOD(hod);
          }
        }
      }
    }
  }, [isEditMode, id, departments, instructors]);

  useEffect(() => {
    if (error) {
      showToast.error("Error", typeof error === 'string' ? error : error.message || "Something went wrong");
      dispatch(clearDepartmentError());
    }
  }, [error, dispatch]);

  // Handle messages via manual Flow in handleCreateDepartment to avoid premature redirect
  useEffect(() => {
    if (message && !creating) {
      // Only clear message here, navigation is handled in handleCreateDepartment
      const timer = setTimeout(() => {
        dispatch(clearDepartmentMessage());
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [message, creating, dispatch]);

  const handleSaveDepartment = async () => {
    if (!departmentCode || !departmentName || !selectedHOD) {
      showToast.error("Validation Error", "Please fill in all fields, including the HOD");
      return;
    }

    const departmentData = {
      name: departmentName,
      code: departmentCode,
      status: isActive ? "active" : "inactive",
      hod: {
        connect: { id: selectedHOD.userId }
      }
    };

    try {
      if (isEditMode) {
        await dispatch(updateDepartment({ departmentId: id, departmentData })).unwrap();
        showToast.success("Success", "Department updated successfully!");
      } else {
        await dispatch(createDepartment(departmentData)).unwrap();
        showToast.success("Success", "Department created successfully!");
      }

      // Refresh the list to ensure all relations (HOD names, etc.) are up to date
      dispatch(getAllDepartments());
      router.back();
    } catch (err) {
      console.error("Department save flow error:", err);
    }
  };

  const getInstructorName = (inst) => {
    if (!inst) return "Unknown Instructor";
    if (inst.name) return inst.name;
    if (inst.user?.name) return inst.user.name;
    const firstName = inst.user?.firstName || "";
    const lastName = inst.user?.lastName || "";
    const fullName = `${firstName} ${lastName}`.trim();
    return fullName || inst.email || inst.user?.email || "Unknown Instructor";
  };

  const getInstructorEmail = (inst) => {
    return inst?.email || inst?.user?.email || "No email";
  };

  const getInstructorInitials = (inst) => {
    const name = getInstructorName(inst);
    if (!name || name === "Unknown Instructor") return "?";
    return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
  };

  const filteredInstructors = (instructors || []).filter(inst => {
    const name = getInstructorName(inst).toLowerCase();
    const email = getInstructorEmail(inst).toLowerCase();
    const query = searchQuery?.toLowerCase() || "";

    return name.includes(query) || email.includes(query);
  });

  const renderInstructorItem = ({ item }) => (
    <Pressable
      style={styles.instructorItem}
      onPress={() => {
        setSelectedHOD(item);
        setIsModalVisible(false);
      }}
    >
      <View style={styles.instructorAvatarPlaceholder}>
        <Text style={styles.instructorAvatarText}>{getInstructorInitials(item)}</Text>
      </View>
      <View style={styles.instructorInfo}>
        <Text style={styles.instructorName}>{getInstructorName(item)}</Text>
        <Text style={styles.instructorEmail}>{getInstructorEmail(item)}</Text>
      </View>
      {selectedHOD?.userId === item.userId && (
        <MaterialIcon name="check-circle" size={24} color="#3B82F6" />
      )}
    </Pressable>
  );

  return (
    <ScreenLayout contentPadding={false}>
      {/* Header */}
      <Header title={isEditMode ? "Edit Department" : "Add Department"} />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Department Code Input */}
        <View style={styles.inputWrapper}>
          <Text style={styles.label}>Department Code</Text>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="e.g., CS, EE, MATH"
              placeholderTextColor="#94A3B8"
              value={departmentCode}
              onChangeText={setDepartmentCode}
              autoCapitalize="characters"
            />
          </View>
        </View>

        {/* Department Name Input */}
        <View style={styles.inputWrapper}>
          <Text style={styles.label}>Department Name</Text>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="e.g., Computer Science"
              placeholderTextColor="#94A3B8"
              value={departmentName}
              onChangeText={setDepartmentName}
            />
          </View>
        </View>

        {/* Head of Department (HOD) Selection */}
        <View style={styles.inputWrapper}>
          <Text style={styles.label}>Head of Department (HOD)</Text>
          <Pressable
            style={styles.hodContainer}
            onPress={() => setIsModalVisible(true)}
          >
            <MaterialIcon name="search" size={20} color="#94A3B8" />
            <Text style={[styles.hodPlaceholder, selectedHOD && styles.selectedHODText]}>
              {selectedHOD ? getInstructorName(selectedHOD) : "Search for a user..."}
            </Text>
            <View style={styles.hodAvatarPlaceholder}>
              <Text style={styles.instructorAvatarText}>
                {getInstructorInitials(selectedHOD)}
              </Text>
            </View>
          </Pressable>
          <Text style={styles.helperText}>
            Assign an active staff member as the HOD.
          </Text>
        </View>

        {/* Department Status Toggle */}
        <View style={styles.statusContainer}>
          <View style={styles.statusTextContainer}>
            <Text style={styles.statusTitle}>Department Status</Text>
            <Text style={styles.statusSubtitle}>
              Set department as active or inactive
            </Text>
          </View>
          <Switch
            value={isActive}
            onValueChange={setIsActive}
            trackColor={{ false: "#334155", true: "#3B82F6" }}
            thumbColor="#FFFFFF"
            ios_backgroundColor="#334155"
          />
        </View>

        {/* Info Box */}
        <View style={styles.infoBox}>
          <MaterialIcon name="info" size={20} color="#3B82F6" />
          <Text style={styles.infoText}>
            New departments will automatically be available for course
            assignments once created and set to "Active".
          </Text>
        </View>
      </ScrollView>

      {/* Bottom Buttons */}
      <View style={[styles.bottomContainer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Pressable
          style={[
            styles.createButton,
            (creating || loadingInstructors || !selectedHOD || !departmentCode || !departmentName) && styles.buttonDisabled,
          ]}
          onPress={handleSaveDepartment}
          disabled={creating || loadingInstructors || !selectedHOD || !departmentCode || !departmentName}
        >
          {creating ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <MaterialIcon name={isEditMode ? "save" : "add"} size={20} color="#fff" />
              <Text style={styles.createButtonText}>
                {isEditMode ? "Update Department" : "Create Department"}
              </Text>
            </>
          )}
        </Pressable>

        <Pressable style={styles.cancelButton} onPress={() => router.back()}>
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </Pressable>
      </View>

      {/* Instructor Selection Modal */}
      <Modal
        visible={isModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select HOD</Text>
              <Pressable onPress={() => setIsModalVisible(false)}>
                <MaterialIcon name="close" size={24} color="#F8FAFC" />
              </Pressable>
            </View>

            <View style={styles.searchContainer}>
              <MaterialIcon name="search" size={20} color="#94A3B8" />
              <TextInput
                style={styles.searchInput}
                placeholder="Search by name or email"
                placeholderTextColor="#94A3B8"
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>

            {loadingInstructors ? (
              <ActivityIndicator style={{ marginTop: 20 }} color="#3B82F6" />
            ) : (
              <FlatList
                data={filteredInstructors}
                renderItem={renderInstructorItem}
                keyExtractor={(item) => item.userId.toString()}
                contentContainerStyle={styles.instructorList}
                ListEmptyComponent={
                  <Text style={styles.emptyText}>No instructors found</Text>
                }
              />
            )}
          </View>
        </View>
      </Modal>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
  },
  inputWrapper: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: "500",
    color: "#F8FAFC",
    marginBottom: 8,
  },
  inputContainer: {
    backgroundColor: "#1E293B",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#334155",
    paddingHorizontal: 16,
    height: 52,
    justifyContent: "center",
  },
  input: {
    fontSize: 16,
    color: "#F8FAFC",
  },
  hodContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1E293B",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#334155",
    paddingHorizontal: 16,
    height: 52,
    gap: 12,
  },
  hodPlaceholder: {
    flex: 1,
    fontSize: 16,
    color: "#94A3B8",
  },
  selectedHODText: {
    color: "#F8FAFC",
  },
  hodAvatarPlaceholder: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: "#1E7AFF",
    justifyContent: "center",
    alignItems: "center",
  },
  helperText: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 8,
  },
  statusContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#1E293B",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#334155",
    padding: 16,
    marginBottom: 20,
  },
  statusTextContainer: {
    flex: 1,
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: "500",
    color: "#F8FAFC",
    marginBottom: 4,
  },
  statusSubtitle: {
    fontSize: 13,
    color: "#94A3B8",
  },
  infoBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#1E3A5F",
    borderRadius: 12,
    padding: 16,
    gap: 12,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: "#BBF7D0",
    lineHeight: 20,
  },
  bottomContainer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    backgroundColor: "#0F172A",
  },
  createButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#3B82F6",
    borderRadius: 12,
    height: 52,
    gap: 8,
    marginBottom: 12,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  createButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  cancelButton: {
    alignItems: "center",
    justifyContent: "center",
    height: 44,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: "500",
    color: "#94A3B8",
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#0F172A",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    height: "80%",
    padding: 20,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "#F8FAFC",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1E293B",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#334155",
    paddingHorizontal: 16,
    height: 52,
    marginBottom: 16,
    gap: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: "#F8FAFC",
  },
  instructorList: {
    paddingBottom: 20,
  },
  instructorItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1E293B",
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
    gap: 12,
  },
  instructorAvatarPlaceholder: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#334155",
    justifyContent: "center",
    alignItems: "center",
  },
  instructorAvatarText: {
    color: "#F8FAFC",
    fontSize: 16,
    fontWeight: "600",
  },
  instructorInfo: {
    flex: 1,
  },
  instructorName: {
    fontSize: 16,
    fontWeight: "500",
    color: "#F8FAFC",
  },
  instructorEmail: {
    fontSize: 13,
    color: "#94A3B8",
  },
  emptyText: {
    textAlign: "center",
    color: "#94A3B8",
    marginTop: 40,
    fontSize: 16,
  },
});