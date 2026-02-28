import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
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

import Header from "@/components/ui/Header";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import ScreenLayout from "@/components/ui/Screenlayout";
import { showToast } from "@/components/ui/Toast";

import { clearDepartmentError, getAllDepartments } from "@/redux/admin/departmentSlice";
import { clearTermErrors, getAllTerms } from "@/redux/admin/termSlice";
import { clearCourseError, clearCourseMessage, createCourse, getCourseById, updateCourse } from "@/redux/common/coursesSlice";

export default function CreateCourse() {
    const insets = useSafeAreaInsets();
    const dispatch = useDispatch();
    const { id } = useLocalSearchParams();
    const isEdit = !!id;

    // ── Redux state ────────────────────────────────────────────────────────────
    const { departments, loading: loadingDepartments, error: deptError } =
        useSelector((state) => state.department);
    const { terms, loading: loadingTerms, error: termError } =
        useSelector((state) => state.term);
    const {
        loading: loadingCourses,
        error: courseError,
        message: courseMessage,
        selectedCourse
    } = useSelector((state) => state.courses);

    const creating = loadingCourses;

    // ── Local form state ───────────────────────────────────────────────────────
    const [title, setTitle] = useState("");
    const [code, setCode] = useState("");
    const [description, setDescription] = useState("");
    const [creditHours, setCreditHours] = useState("");
    const [selectedDepartment, setSelectedDepartment] = useState(null);
    const [selectedTerm, setSelectedTerm] = useState(null);

    // ── Modal / search state ───────────────────────────────────────────────────
    const [isDeptModalVisible, setIsDeptModalVisible] = useState(false);
    const [deptSearch, setDeptSearch] = useState("");
    const [isTermModalVisible, setIsTermModalVisible] = useState(false);
    const [termSearch, setTermSearch] = useState("");

    // ── Fetch on mount ─────────────────────────────────────────────────────────
    useEffect(() => {
        dispatch(getAllDepartments());
        dispatch(getAllTerms());

        if (isEdit && id) {
            dispatch(getCourseById(id));
        }
    }, [dispatch, id, isEdit]);

    // Populate form when selectedCourse is fetched for edit
    useEffect(() => {
        if (isEdit && selectedCourse && selectedCourse.id?.toString() === id?.toString()) {
            setTitle(selectedCourse.title || "");
            setCode(selectedCourse.code || "");
            setDescription(selectedCourse.description || "");
            setCreditHours(selectedCourse.creditHours?.toString() || "");

            if (selectedCourse.department) {
                setSelectedDepartment(selectedCourse.department);
            }
            if (selectedCourse.academicTerm) {
                setSelectedTerm(selectedCourse.academicTerm);
            }
        }
    }, [selectedCourse, isEdit, id]);

    // ── Error handling ─────────────────────────────────────────────────────────
    useEffect(() => {
        if (deptError) {
            showToast.error("Error", typeof deptError === "string" ? deptError : deptError.message || "Failed to load departments");
            dispatch(clearDepartmentError());
        }
    }, [deptError, dispatch]);

    useEffect(() => {
        if (termError) {
            showToast.error("Error", typeof termError === "string" ? termError : termError.message || "Failed to load academic terms");
            dispatch(clearTermErrors());
        }
    }, [termError, dispatch]);

    useEffect(() => {
        if (courseError) {
            showToast.error("Error", typeof courseError === "string" ? courseError : courseError.message || "Something went wrong");
            dispatch(clearCourseError());
        }
    }, [courseError, dispatch]);

    // ── Success handling ───────────────────────────────────────────────────────
    useEffect(() => {
        if (courseMessage && !creating) {
            const timer = setTimeout(() => {
                dispatch(clearCourseMessage());
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [courseMessage, creating, dispatch]);

    // ── Submit ─────────────────────────────────────────────────────────────────
    const handleCreateOrUpdateCourse = async () => {
        if (!title.trim() || !code.trim() || !creditHours.trim() || !selectedDepartment || !selectedTerm) {
            showToast.error("Validation Error", "Please fill in all required fields");
            return;
        }

        const parsedCredits = parseInt(creditHours, 10);
        if (isNaN(parsedCredits) || parsedCredits < 1) {
            showToast.error("Validation Error", "Credit hours must be a positive number");
            return;
        }

        const courseData = {
            title: title.trim(),
            code: code.trim().toUpperCase(),
            description: description.trim(),
            creditHours: parsedCredits,
            departmentId: selectedDepartment.id,
            academicTermId: selectedTerm.id,
        };

        try {
            if (isEdit && id) {
                await dispatch(updateCourse({ id, updatedData: courseData })).unwrap();
                showToast.success("Success", "Course updated successfully!");
            } else {
                await dispatch(createCourse(courseData)).unwrap();
                showToast.success("Success", "Course created successfully!");
            }
            router.back();
        } catch (err) {
            console.error("Course operation error:", err);
        }
    };

    // ── Derived data ───────────────────────────────────────────────────────────
    const isFormValid =
        title.trim() && code.trim() && creditHours.trim() && selectedDepartment && selectedTerm;

    const filteredDepartments = (departments || []).filter((d) => {
        const query = deptSearch.toLowerCase();
        return (
            (d.name || "").toLowerCase().includes(query) ||
            (d.code || "").toLowerCase().includes(query)
        );
    });

    const filteredTerms = (terms || []).filter((t) =>
        (t.name || "").toLowerCase().includes(termSearch.toLowerCase())
    );

    // ── Helpers ────────────────────────────────────────────────────────────────
    const getDeptInitials = (dept) => {
        if (!dept) return "?";
        if (dept.code) return dept.code.slice(0, 2).toUpperCase();
        return (dept.name || "?").slice(0, 2).toUpperCase();
    };

    // ── Render items ───────────────────────────────────────────────────────────
    const renderDepartmentItem = ({ item }) => (
        <Pressable
            style={styles.listItem}
            onPress={() => {
                setSelectedDepartment(item);
                setIsDeptModalVisible(false);
            }}
        >
            <View style={styles.listItemAvatar}>
                <Text style={styles.listItemAvatarText}>{getDeptInitials(item)}</Text>
            </View>
            <View style={styles.listItemInfo}>
                <Text style={styles.listItemName}>{item.name}</Text>
                <Text style={styles.listItemSub}>{item.code}</Text>
            </View>
            {selectedDepartment?.id === item.id && (
                <MaterialIcon name="check-circle" size={24} color="#3B82F6" />
            )}
        </Pressable>
    );

    const renderTermItem = ({ item }) => (
        <Pressable
            style={styles.listItem}
            onPress={() => {
                setSelectedTerm(item);
                setIsTermModalVisible(false);
            }}
        >
            <View style={[styles.listItemAvatar, { backgroundColor: "#1D4ED8" }]}>
                <MaterialIcon name="event" size={18} color="#F8FAFC" />
            </View>
            <View style={styles.listItemInfo}>
                <Text style={styles.listItemName}>{item.name}</Text>
            </View>
            {selectedTerm?.id === item.id && (
                <MaterialIcon name="check-circle" size={24} color="#3B82F6" />
            )}
        </Pressable>
    );

    // ── JSX ────────────────────────────────────────────────────────────────────
    return (
        <ScreenLayout contentPadding={false}>
            <Header title={isEdit ? "Update Course" : "Create Course"} />

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Course Title */}
                <View style={styles.inputWrapper}>
                    <Text style={styles.label}>Course Title</Text>
                    <View style={styles.inputContainer}>
                        <TextInput
                            style={styles.input}
                            placeholder="e.g., Introduction to Programming"
                            placeholderTextColor="#94A3B8"
                            value={title}
                            onChangeText={setTitle}
                        />
                    </View>
                </View>

                {/* Course Code */}
                <View style={styles.inputWrapper}>
                    <Text style={styles.label}>Course Code</Text>
                    <View style={styles.inputContainer}>
                        <TextInput
                            style={styles.input}
                            placeholder="e.g., CS101"
                            placeholderTextColor="#94A3B8"
                            value={code}
                            onChangeText={setCode}
                            autoCapitalize="characters"
                        />
                    </View>
                </View>

                {/* Credit Hours */}
                <View style={styles.inputWrapper}>
                    <Text style={styles.label}>Credit Hours</Text>
                    <View style={styles.inputContainer}>
                        <TextInput
                            style={styles.input}
                            placeholder="e.g., 3"
                            placeholderTextColor="#94A3B8"
                            value={creditHours}
                            onChangeText={setCreditHours}
                            keyboardType="numeric"
                            maxLength={2}
                        />
                    </View>
                </View>

                {/* Description */}
                <View style={styles.inputWrapper}>
                    <Text style={styles.label}>Description</Text>
                    <View style={[styles.inputContainer, styles.textAreaContainer]}>
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            placeholder="Brief overview of the course content..."
                            placeholderTextColor="#94A3B8"
                            value={description}
                            onChangeText={setDescription}
                            multiline
                            numberOfLines={4}
                            textAlignVertical="top"
                        />
                    </View>
                </View>

                {/* Department Dropdown */}
                <View style={styles.inputWrapper}>
                    <Text style={styles.label}>Department</Text>
                    <Pressable
                        style={styles.dropdownContainer}
                        onPress={() => setIsDeptModalVisible(true)}
                    >
                        {loadingDepartments ? (
                            <ActivityIndicator size="small" color="#3B82F6" />
                        ) : (
                            <MaterialIcon name="business" size={20} color="#94A3B8" />
                        )}
                        <Text
                            style={[
                                styles.dropdownPlaceholder,
                                selectedDepartment && styles.dropdownSelected,
                            ]}
                        >
                            {selectedDepartment
                                ? `${selectedDepartment.name} (${selectedDepartment.code})`
                                : "Select a department..."}
                        </Text>
                        <MaterialIcon name="expand-more" size={22} color="#64748B" />
                    </Pressable>
                    <Text style={styles.helperText}>
                        Choose the department this course belongs to.
                    </Text>
                </View>

                {/* Academic Term Dropdown */}
                <View style={styles.inputWrapper}>
                    <Text style={styles.label}>Academic Term</Text>
                    <Pressable
                        style={styles.dropdownContainer}
                        onPress={() => setIsTermModalVisible(true)}
                    >
                        {loadingTerms ? (
                            <ActivityIndicator size="small" color="#3B82F6" />
                        ) : (
                            <MaterialIcon name="event" size={20} color="#94A3B8" />
                        )}
                        <Text
                            style={[
                                styles.dropdownPlaceholder,
                                selectedTerm && styles.dropdownSelected,
                            ]}
                        >
                            {selectedTerm ? selectedTerm.name : "Select an academic term..."}
                        </Text>
                        <MaterialIcon name="expand-more" size={22} color="#64748B" />
                    </Pressable>
                    <Text style={styles.helperText}>
                        Semester or term in which this course is offered.
                    </Text>
                </View>

                {/* Info Box */}
                <View style={styles.infoBox}>
                    <MaterialIcon name="info" size={20} color="#3B82F6" />
                    <Text style={styles.infoText}>
                        Once created, the course will be available for student enrollment
                        within the selected department and term.
                    </Text>
                </View>
            </ScrollView>

            {/* Bottom Buttons */}
            <View style={[styles.bottomContainer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
                <Pressable
                    style={[
                        styles.createButton,
                        (!isFormValid || creating) && styles.buttonDisabled,
                    ]}
                    onPress={handleCreateOrUpdateCourse}
                    disabled={!isFormValid || creating}
                >
                    {creating ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <>
                            <MaterialIcon name={isEdit ? "check" : "add"} size={20} color="#fff" />
                            <Text style={styles.createButtonText}>
                                {isEdit ? "Update Course" : "Create Course"}
                            </Text>
                        </>
                    )}
                </Pressable>

                <Pressable style={styles.cancelButton} onPress={() => router.back()}>
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                </Pressable>
            </View>

            {/* Department Modal */}
            <Modal
                visible={isDeptModalVisible}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setIsDeptModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Select Department</Text>
                            <Pressable onPress={() => setIsDeptModalVisible(false)}>
                                <MaterialIcon name="close" size={24} color="#F8FAFC" />
                            </Pressable>
                        </View>

                        <View style={styles.searchContainer}>
                            <MaterialIcon name="search" size={20} color="#94A3B8" />
                            <TextInput
                                style={styles.searchInput}
                                placeholder="Search by name or code"
                                placeholderTextColor="#94A3B8"
                                value={deptSearch}
                                onChangeText={setDeptSearch}
                            />
                        </View>

                        {loadingDepartments ? (
                            <ActivityIndicator style={{ marginTop: 20 }} color="#3B82F6" />
                        ) : (
                            <FlatList
                                data={filteredDepartments}
                                renderItem={renderDepartmentItem}
                                keyExtractor={(item) => item.id.toString()}
                                contentContainerStyle={styles.listContent}
                                ListEmptyComponent={
                                    <Text style={styles.emptyText}>No departments found</Text>
                                }
                            />
                        )}
                    </View>
                </View>
            </Modal>

            {/* Academic Term Modal */}
            <Modal
                visible={isTermModalVisible}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setIsTermModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Select Academic Term</Text>
                            <Pressable onPress={() => setIsTermModalVisible(false)}>
                                <MaterialIcon name="close" size={24} color="#F8FAFC" />
                            </Pressable>
                        </View>

                        <View style={styles.searchContainer}>
                            <MaterialIcon name="search" size={20} color="#94A3B8" />
                            <TextInput
                                style={styles.searchInput}
                                placeholder="Search term..."
                                placeholderTextColor="#94A3B8"
                                value={termSearch}
                                onChangeText={setTermSearch}
                            />
                        </View>

                        {loadingTerms ? (
                            <ActivityIndicator style={{ marginTop: 20 }} color="#3B82F6" />
                        ) : (
                            <FlatList
                                data={filteredTerms}
                                renderItem={renderTermItem}
                                keyExtractor={(item) => item.id.toString()}
                                contentContainerStyle={styles.listContent}
                                ListEmptyComponent={
                                    <Text style={styles.emptyText}>No academic terms found</Text>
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
    textAreaContainer: {
        height: 110,
        paddingVertical: 14,
        justifyContent: "flex-start",
    },
    textArea: {
        height: 82,
    },
    dropdownContainer: {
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
    dropdownPlaceholder: {
        flex: 1,
        fontSize: 16,
        color: "#94A3B8",
    },
    dropdownSelected: {
        color: "#F8FAFC",
    },
    helperText: {
        fontSize: 12,
        color: "#64748B",
        marginTop: 8,
    },
    infoBox: {
        flexDirection: "row",
        alignItems: "flex-start",
        backgroundColor: "#1E3A5F",
        borderRadius: 12,
        padding: 16,
        gap: 12,
        marginBottom: 8,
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
        opacity: 0.5,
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
    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.7)",
        justifyContent: "flex-end",
    },
    modalContent: {
        backgroundColor: "#0F172A",
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        height: "75%",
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
    listContent: {
        paddingBottom: 20,
    },
    listItem: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#1E293B",
        padding: 12,
        borderRadius: 12,
        marginBottom: 10,
        gap: 12,
    },
    listItemAvatar: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: "#334155",
        justifyContent: "center",
        alignItems: "center",
    },
    listItemAvatarText: {
        color: "#F8FAFC",
        fontSize: 14,
        fontWeight: "600",
    },
    listItemInfo: {
        flex: 1,
    },
    listItemName: {
        fontSize: 16,
        fontWeight: "500",
        color: "#F8FAFC",
    },
    listItemSub: {
        fontSize: 13,
        color: "#94A3B8",
        marginTop: 2,
    },
    emptyText: {
        textAlign: "center",
        color: "#94A3B8",
        marginTop: 40,
        fontSize: 16,
    },
});
