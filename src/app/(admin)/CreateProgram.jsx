import { MaterialIcon } from "@/components/ui/MaterialIcon";
import ScreenLayout from "@/components/ui/Screenlayout";
import { showToast } from "@/components/ui/Toast";
import { getAllDepartments } from "@/redux/admin/departmentSlice";
import { clearProgramErrors, clearProgramMessage, clearSelectedProgram, createProgram, getAllPrograms, getProgramById, updateProgram } from "@/redux/admin/programSlice";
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
    View
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useDispatch, useSelector } from "react-redux";
import Header from "@/components/ui/Header";

export default function CreateProgram() {
    const insets = useSafeAreaInsets();
    const dispatch = useDispatch();
    const { id } = useLocalSearchParams();
    const isEditMode = !!id;

    const { departments, loading: loadingDepartments } = useSelector((state) => state.department);
    const { programs, selectedProgram, loading: creating, error, message } = useSelector((state) => state.program);

    const [programCode, setProgramCode] = useState("");
    const [programName, setProgramName] = useState("");
    const [durationYears, setDurationYears] = useState("");
    const [selectedDepartment, setSelectedDepartment] = useState(null);

    const [isModalVisible, setIsModalVisible] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");

    useEffect(() => {
        dispatch(getAllPrograms());    // Updates the Program Slice
        if (isEditMode) {
            dispatch(getProgramById(id));
        }

        return () => {
            dispatch(clearSelectedProgram());
        };
    }, [dispatch, isEditMode, id]);

    // Pre-populate data in Edit Mode
    useEffect(() => {
        if (isEditMode) {
            const prog = selectedProgram || (programs?.length > 0 ? programs.find(p => p.id.toString() === id.toString()) : null);

            if (prog) {
                setProgramCode(prog.code || "");
                setProgramName(prog.name || "");
                setDurationYears(prog.durationYears?.toString() || "");

                // Match the department from the list
                if (departments?.length > 0 && prog.departmentId) {
                    const dept = departments.find(d => d.id === prog.departmentId);
                    if (dept) {
                        setSelectedDepartment(dept);
                    }
                }
            }
        }
    }, [isEditMode, id, programs, selectedProgram, departments]);

    useEffect(() => {
        if (error) {
            showToast.error("Error", typeof error === 'string' ? error : error.message || "Something went wrong");
            dispatch(clearProgramErrors());
        }
    }, [error, dispatch]);

    useEffect(() => {
        if (message && !creating) {
            const timer = setTimeout(() => {
                dispatch(clearProgramMessage());
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [message, creating, dispatch]);

    const handleSaveProgram = async () => {
        if (!programCode || !programName || !durationYears || !selectedDepartment) {
            showToast.error("Validation Error", "Please fill in all fields");
            return;
        }

        const programData = {
            name: programName,
            code: programCode,
            departmentId: selectedDepartment.id,
            durationYears: parseInt(durationYears, 10),
        };

        try {
            if (isEditMode) {
                await dispatch(updateProgram({ id: id, updatedData: programData })).unwrap();
                showToast.success("Success", "Program updated successfully!");
            } else {
                await dispatch(createProgram(programData)).unwrap();
                showToast.success("Success", "Program created successfully!");
            }

            dispatch(getAllPrograms());
            dispatch(getAllDepartments());
            router.back();
        } catch (err) {
            console.error("Program save flow error:", err);
        }
    };

    const filteredDepartments = (departments || []).filter(dept => {
        const name = (dept.name || "").toLowerCase();
        const code = (dept.code || "").toLowerCase();
        const query = searchQuery?.toLowerCase() || "";
        return name.includes(query) || code.includes(query);
    });

    const renderDepartmentItem = ({ item }) => (
        <Pressable
            style={styles.listItem}
            onPress={() => {
                setSelectedDepartment(item);
                setIsModalVisible(false);
            }}
        >
            <View style={styles.listIconContainer}>
                <MaterialIcon name="business" size={20} color="#F8FAFC" />
            </View>
            <View style={styles.listInfo}>
                <Text style={styles.listTitle}>{item.name}</Text>
                <Text style={styles.listSubtitle}>{item.code}</Text>
            </View>
            {selectedDepartment?.id === item.id && (
                <MaterialIcon name="check-circle" size={24} color="#3B82F6" />
            )}
        </Pressable>
    );

    return (
        <ScreenLayout contentPadding={false}>
            {/* Header */}
            <Header title={isEditMode ? "Edit Program" : "Add Program"} />
            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Program Code Input */}
                <View style={styles.inputWrapper}>
                    <Text style={styles.label}>Program Code</Text>
                    <View style={styles.inputContainer}>
                        <TextInput
                            style={styles.input}
                            placeholder="e.g., BSSE, BSCS"
                            placeholderTextColor="#94A3B8"
                            value={programCode}
                            onChangeText={setProgramCode}
                            autoCapitalize="characters"
                        />
                    </View>
                </View>

                {/* Program Name Input */}
                <View style={styles.inputWrapper}>
                    <Text style={styles.label}>Program Name</Text>
                    <View style={styles.inputContainer}>
                        <TextInput
                            style={styles.input}
                            placeholder="e.g., BS Software Engineering"
                            placeholderTextColor="#94A3B8"
                            value={programName}
                            onChangeText={setProgramName}
                        />
                    </View>
                </View>

                {/* Department Selection */}
                <View style={styles.inputWrapper}>
                    <Text style={styles.label}>Department</Text>
                    <Pressable
                        style={styles.selectionContainer}
                        onPress={() => setIsModalVisible(true)}
                    >
                        <MaterialIcon name="business" size={20} color="#94A3B8" />
                        <Text style={[styles.selectionPlaceholder, selectedDepartment && styles.selectedText]}>
                            {selectedDepartment ? selectedDepartment.name : "Select a department..."}
                        </Text>
                        <MaterialIcon name="keyboard-arrow-down" size={24} color="#94A3B8" />
                    </Pressable>
                </View>

                {/* Duration Selection (Chips) */}
                <View style={styles.inputWrapper}>
                    <Text style={styles.label}>Program Level & Duration</Text>
                    <View style={styles.chipsRow}>
                        {[
                            { label: "Undergrad", duration: 4, sub: "4 Years" },
                            { label: "Postgrad", duration: 2, sub: "2 Years" },
                            { label: "PhD / Research", duration: 3, sub: "3 Years" },
                        ].map((option) => (
                            <Pressable
                                key={option.duration}
                                style={[
                                    styles.chip,
                                    durationYears === option.duration.toString() && styles.activeChip,
                                ]}
                                onPress={() => setDurationYears(option.duration.toString())}
                            >
                                <Text
                                    style={[
                                        styles.chipLabel,
                                        durationYears === option.duration.toString() && styles.activeChipText,
                                    ]}
                                >
                                    {option.label}
                                </Text>
                                <Text
                                    style={[
                                        styles.chipSub,
                                        durationYears === option.duration.toString() && styles.activeChipText,
                                    ]}
                                >
                                    {option.sub}
                                </Text>
                            </Pressable>
                        ))}
                    </View>
                </View>

                {/* Info Box */}
                <View style={styles.infoBox}>
                    <MaterialIcon name="info" size={20} color="#3B82F6" />
                    <Text style={styles.infoText}>
                        Select the appropriate program level. Undergraduate programs are typically 4 years,
                        while Postgraduate (MS/MPhil) are 2 years.
                    </Text>
                </View>
            </ScrollView>

            {/* Bottom Buttons */}
            <View style={[styles.bottomContainer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
                <Pressable
                    style={[
                        styles.createButton,
                        (creating || !programCode || !programName || !durationYears || !selectedDepartment) && styles.buttonDisabled,
                    ]}
                    onPress={handleSaveProgram}
                    disabled={creating || !programCode || !programName || !durationYears || !selectedDepartment}
                >
                    {creating ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <>
                            <MaterialIcon name={isEditMode ? "save" : "add"} size={20} color="#fff" />
                            <Text style={styles.createButtonText}>
                                {isEditMode ? "Update Program" : "Create Program"}
                            </Text>
                        </>
                    )}
                </Pressable>

                <Pressable style={styles.cancelButton} onPress={() => router.back()}>
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                </Pressable>
            </View>

            {/* Department Selection Modal */}
            <Modal
                visible={isModalVisible}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setIsModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Select Department</Text>
                            <Pressable onPress={() => setIsModalVisible(false)}>
                                <MaterialIcon name="close" size={24} color="#F8FAFC" />
                            </Pressable>
                        </View>

                        <View style={styles.searchContainer}>
                            <MaterialIcon name="search" size={20} color="#94A3B8" />
                            <TextInput
                                style={styles.searchInput}
                                placeholder="Search departments..."
                                placeholderTextColor="#94A3B8"
                                value={searchQuery}
                                onChangeText={setSearchQuery}
                            />
                        </View>

                        {loadingDepartments ? (
                            <ActivityIndicator style={{ marginTop: 20 }} color="#3B82F6" />
                        ) : (
                            <FlatList
                                data={filteredDepartments}
                                renderItem={renderDepartmentItem}
                                keyExtractor={(item) => item.id.toString()}
                                contentContainerStyle={styles.listContainer}
                                ListEmptyComponent={
                                    <Text style={styles.emptyText}>No departments found</Text>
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
    selectionContainer: {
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
    selectionPlaceholder: {
        flex: 1,
        fontSize: 16,
        color: "#94A3B8",
    },
    selectedText: {
        color: "#F8FAFC",
    },
    chipsRow: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 10,
    },
    chip: {
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 12,
        backgroundColor: "#1E293B",
        borderWidth: 1,
        borderColor: "#334155",
        alignItems: "center",
        justifyContent: "center",
        minWidth: 100,
    },
    activeChip: {
        backgroundColor: "#3B82F6",
        borderColor: "#3B82F6",
    },
    chipLabel: {
        fontSize: 15,
        fontWeight: "600",
        color: "#F8FAFC",
        marginBottom: 2,
    },
    chipSub: {
        fontSize: 12,
        color: "#94A3B8",
    },
    activeChipText: {
        color: "#FFFFFF",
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
    listContainer: {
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
    listIconContainer: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: "#334155",
        justifyContent: "center",
        alignItems: "center",
    },
    listInfo: {
        flex: 1,
    },
    listTitle: {
        fontSize: 16,
        fontWeight: "500",
        color: "#F8FAFC",
    },
    listSubtitle: {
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
