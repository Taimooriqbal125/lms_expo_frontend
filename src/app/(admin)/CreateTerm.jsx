import Header from "@/components/ui/Header";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import ScreenLayout from "@/components/ui/Screenlayout";
import { showToast } from "@/components/ui/Toast";
import { clearTermErrors, clearTermMessage, createTerm, getAllTerms, updateTerm } from "@/redux/admin/termSlice";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useDispatch, useSelector } from "react-redux";

export default function CreateTerm() {
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch();
  const { id } = useLocalSearchParams();
  const isEditMode = !!id;

  const { terms, loading, error, message } = useSelector((state) => state.term);

  const [termName, setTermName] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isActive, setIsActive] = useState(true);

  // Pre-populate data in Edit Mode
  useEffect(() => {
    if (isEditMode && terms.length > 0) {
      const term = terms.find(t => t.id.toString() === id.toString());
      if (term) {
        setTermName(term.name);
        setStartDate(term.startDate ? new Date(term.startDate).toISOString().split('T')[0] : "");
        setEndDate(term.endDate ? new Date(term.endDate).toISOString().split('T')[0] : "");
        setIsActive(term.isActive ?? (term.status === "active"));
      }
    }
  }, [isEditMode, id, terms]);

  // Handle Errors
  useEffect(() => {
    if (error) {
      showToast.error("Error", typeof error === 'string' ? error : error.message || "Something went wrong");
      dispatch(clearTermErrors());
    }
  }, [error, dispatch]);

  // Handle Success Messages
  useEffect(() => {
    if (message && !loading) {
      const timer = setTimeout(() => {
        dispatch(clearTermMessage());
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [message, loading, dispatch]);

  const handleSaveTerm = async () => {
    if (!termName.trim() || !startDate || !endDate) {
      showToast.error("Validation Error", "Please fill in all fields (Name, Start Date, End Date)");
      return;
    }

    const termData = {
      name: termName,
      startDate: new Date(startDate).toISOString(),
      endDate: new Date(endDate).toISOString(),
      isActive: isActive,
    };

    try {
      if (isEditMode) {
        await dispatch(updateTerm({ id: id, termData })).unwrap();
        showToast.success("Success", "Academic term updated successfully!");
      } else {
        await dispatch(createTerm(termData)).unwrap();
        showToast.success("Success", "Academic term created successfully!");
      }

      // Refresh the list
      dispatch(getAllTerms());
      router.back();
    } catch (err) {
      console.error("Term save flow error:", err);
    }
  };

  return (
    <ScreenLayout contentPadding={false}>
      {/* Header */}
      <Header title={isEditMode ? "Edit Academic Term" : "Add Academic Term"} />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Term Name Input */}
        <View style={styles.inputWrapper}>
          <Text style={styles.label}>Academic Term Name</Text>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="e.g., Fall 2025, Spring 2026"
              placeholderTextColor="#94A3B8"
              value={termName}
              onChangeText={setTermName}
            />
          </View>
        </View>

        {/* Start Date Input */}
        <View style={styles.inputWrapper}>
          <Text style={styles.label}>Start Date</Text>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="YYYY-MM-DD"
              placeholderTextColor="#94A3B8"
              value={startDate}
              onChangeText={setStartDate}
            />
          </View>
        </View>

        {/* End Date Input */}
        <View style={styles.inputWrapper}>
          <Text style={styles.label}>End Date</Text>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="YYYY-MM-DD"
              placeholderTextColor="#94A3B8"
              value={endDate}
              onChangeText={setEndDate}
            />
          </View>
        </View>

        {/* Term Status Toggle */}
        <View style={styles.statusContainer}>
          <View style={styles.statusTextContainer}>
            <Text style={styles.statusTitle}>Term Status</Text>
            <Text style={styles.statusSubtitle}>
              Set term as active or inactive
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
            Provide the term name and its specific start/end dates.
            Ensure dates are in the format YYYY-MM-DD.
          </Text>
        </View>
      </ScrollView>

      {/* Bottom Buttons */}
      <View style={[styles.bottomContainer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Pressable
          style={[
            styles.createButton,
            (loading || !termName.trim() || !startDate || !endDate) && styles.buttonDisabled,
          ]}
          onPress={handleSaveTerm}
          disabled={loading || !termName.trim() || !startDate || !endDate}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <MaterialIcon name={isEditMode ? "save" : "add"} size={20} color="#fff" />
              <Text style={styles.createButtonText}>
                {isEditMode ? "Update Term" : "Create Term"}
              </Text>
            </>
          )}
        </Pressable>

        <Pressable style={styles.cancelButton} onPress={() => router.back()}>
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </Pressable>
      </View>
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
    marginBottom: 24,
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
  statusContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#1E293B",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#334155",
    padding: 16,
    marginBottom: 24,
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
});