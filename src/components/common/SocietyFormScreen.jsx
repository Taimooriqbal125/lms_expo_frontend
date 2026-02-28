import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    Image,
    Modal,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";
import { useDispatch, useSelector } from "react-redux";

import Header from '@/components/ui/Header';
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import ScreenLayout from "@/components/ui/Screenlayout";
import { showToast } from "@/components/ui/Toast";
import { getAllInstructors } from "@/redux/admin/instructorSlice";
import {
    clearSocietyMessage,
    createSociety,
    getAllSocieties,
    updateSociety
} from "@/redux/common/societySlice";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function SocietyFormScreen() {
    const insets = useSafeAreaInsets();
    const dispatch = useDispatch();
    const { id } = useLocalSearchParams();
    const isEditMode = !!id;

    const { instructors, loading: loadingInstructors } = useSelector((state) => state.instructor);
    const { societies, loading: saving, error, message } = useSelector((state) => state.society);

    const [societyName, setSocietyName] = useState("");
    const [description, setDescription] = useState("");
    const [selectedIncharge, setSelectedIncharge] = useState(null);
    const [isActive, setIsActive] = useState(true);
    const [selectedImage, setSelectedImage] = useState(null);

    const [isModalVisible, setIsModalVisible] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");

    useEffect(() => {
        dispatch(getAllInstructors());
    }, [dispatch]);

    // Pre-populate data in Edit Mode
    useEffect(() => {
        if (isEditMode && societies.length > 0) {
            const society = societies.find(s => s.id.toString() === id.toString());
            if (society) {
                setSocietyName(society.name || "");
                setDescription(society.description || "");
                setIsActive(society.isActive);

                // Match the Incharge from instructors list
                if (instructors.length > 0 && society.inchargeUserId) {
                    const incharge = instructors.find(ins => ins.userId === society.inchargeUserId);
                    if (incharge) {
                        setSelectedIncharge(incharge);
                    }
                }

                // Set existing logo if available
                if (society.logoUrl && !selectedImage) {
                    setSelectedImage({ uri: society.logoUrl });
                }
            }
        }
    }, [isEditMode, id, societies, instructors]);

    useEffect(() => {
        if (message && !saving) {
            const timer = setTimeout(() => {
                dispatch(clearSocietyMessage());
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [message, saving, dispatch]);

    const pickImage = async () => {
        // Request permission
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            showToast.error("Permission Denied", "Sorry, we need camera roll permissions to make this work!");
            return;
        }

        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
        });

        if (!result.canceled) {
            setSelectedImage(result.assets[0]);
        }
    };

    const handleSaveSociety = async () => {
        if (!societyName || !description || !selectedIncharge) {
            showToast.error("Validation Error", "Please fill in all fields and select an incharge.");
            return;
        }

        let payload;

        // Check if we need to upload an image
        if (selectedImage && selectedImage.uri && !selectedImage.uri.startsWith('http')) {
            const formData = new FormData();
            formData.append("name", societyName);
            formData.append("description", description);
            // Note: FormData values are always strings. Backend must parse them.
            formData.append("inchargeUserId", String(selectedIncharge.userId));
            formData.append("isActive", String(isActive));

            // Local image file selected
            const uri = selectedImage.uri;
            const filename = uri.split('/').pop();
            const match = /\.(\w+)$/.exec(filename);
            const type = match ? `image/${match[1]}` : `image`;

            formData.append('logoUrl', {
                uri: Platform.OS === 'ios' ? uri.replace('file://', '') : uri,
                name: filename,
                type: type,
            });
            payload = formData;
        } else {
            // No new image, send JSON to preserve types (Int, Boolean)
            payload = {
                name: societyName,
                description: description,
                inchargeUserId: selectedIncharge.userId,
                isActive: isActive,
            };
        }

        try {
            if (isEditMode) {
                await dispatch(updateSociety({ id, updatedData: payload })).unwrap();
                showToast.success("Success", "Society updated successfully!");
            } else {
                await dispatch(createSociety(payload)).unwrap();
                showToast.success("Success", "Society created successfully!");
            }

            dispatch(getAllSocieties());
            router.back();
        } catch (err) {
            console.error("Society save flow error:", err);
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
                setSelectedIncharge(item);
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
            {selectedIncharge?.userId === item.userId && (
                <MaterialIcon name="check-circle" size={24} color="#3B82F6" />
            )}
        </Pressable>
    );

    return (
        <ScreenLayout contentPadding={false}>
            {/* Header */}
            <Header title={isEditMode ? "Edit Society" : "Create Society"} />
            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Logo Selection UI */}
                <View style={styles.imageSelectionContainer}>
                    <TouchableOpacity
                        onPress={pickImage}
                        style={styles.imagePicker}
                    >
                        {selectedImage ? (
                            <Image source={{ uri: selectedImage.uri }} style={styles.previewImage} />
                        ) : (
                            <View style={styles.imagePlaceholder}>
                                <MaterialIcon name="add-a-photo" size={32} color="#94A3B8" />
                                <Text style={styles.imagePlaceholderText}>Add Logo</Text>
                            </View>
                        )}
                    </TouchableOpacity>
                    {selectedImage && (
                        <TouchableOpacity
                            style={styles.removeImageButton}
                            onPress={() => setSelectedImage(null)}
                        >
                            <MaterialIcon name="cancel" size={24} color="#EF4444" />
                        </TouchableOpacity>
                    )}
                </View>

                {/* Society Name Input */}
                <View style={styles.inputWrapper}>
                    <Text style={styles.label}>Society Name</Text>
                    <View style={styles.inputContainer}>
                        <TextInput
                            style={styles.input}
                            placeholder="e.g., Robotics Club, Arts Society"
                            placeholderTextColor="#94A3B8"
                            value={societyName}
                            onChangeText={setSocietyName}
                        />
                    </View>
                </View>

                {/* Description Input */}
                <View style={styles.inputWrapper}>
                    <Text style={styles.label}>Description</Text>
                    <View style={[styles.inputContainer, styles.textAreaContainer]}>
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            placeholder="What is this society about?"
                            placeholderTextColor="#94A3B8"
                            value={description}
                            onChangeText={setDescription}
                            multiline={true}
                            numberOfLines={4}
                            textAlignVertical="top"
                        />
                    </View>
                </View>

                {/* Incharge Selection */}
                <View style={styles.inputWrapper}>
                    <Text style={styles.label}>Society Incharge</Text>
                    <Pressable
                        style={styles.hodContainer}
                        onPress={() => setIsModalVisible(true)}
                    >
                        <MaterialIcon name="search" size={20} color="#94A3B8" />
                        <Text style={[styles.hodPlaceholder, selectedIncharge && styles.selectedHODText]}>
                            {selectedIncharge ? getInstructorName(selectedIncharge) : "Search for an instructor..."}
                        </Text>
                        <View style={styles.hodAvatarPlaceholder}>
                            <Text style={styles.instructorAvatarText}>
                                {getInstructorInitials(selectedIncharge)}
                            </Text>
                        </View>
                    </Pressable>
                    <Text style={styles.helperText}>
                        Assign a staff member as the society incharge.
                    </Text>
                </View>

                {/* Status Toggle */}
                <View style={styles.statusContainer}>
                    <View style={styles.statusTextContainer}>
                        <Text style={styles.statusTitle}>Society Status</Text>
                        <Text style={styles.statusSubtitle}>
                            Set society as active or inactive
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
                        Societies will be visible to students in the mobile app once set to "Active".
                    </Text>
                </View>
            </ScrollView>

            {/* Bottom Buttons */}
            <View style={[styles.bottomContainer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
                <Pressable
                    style={[
                        styles.createButton,
                        (saving || loadingInstructors || !selectedIncharge || !societyName || !description) && styles.buttonDisabled,
                    ]}
                    onPress={handleSaveSociety}
                    disabled={saving || loadingInstructors || !selectedIncharge || !societyName || !description}
                >
                    {saving ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <>
                            <MaterialIcon name={isEditMode ? "save" : "add"} size={20} color="#fff" />
                            <Text style={styles.createButtonText}>
                                {isEditMode ? "Update Society" : "Create Society"}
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
                            <Text style={styles.modalTitle}>Select Incharge</Text>
                            <Pressable onPress={() => setIsModalVisible(false)}>
                                <MaterialIcon name="close" size={24} color="#F8FAFC" />
                            </Pressable>
                        </View>

                        <View style={styles.modalSearchContainer}>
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
    imageSelectionContainer: {
        alignItems: 'center',
        marginBottom: 30,
        position: 'relative',
    },
    imagePicker: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: "#1E293B",
        borderWidth: 2,
        borderColor: "#334155",
        borderStyle: 'dashed',
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
    },
    previewImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    imagePlaceholder: {
        alignItems: 'center',
        gap: 8,
    },
    imagePlaceholderText: {
        color: '#94A3B8',
        fontSize: 14,
        fontWeight: '500',
    },
    removeImageButton: {
        position: 'absolute',
        top: 0,
        right: '35%',
        backgroundColor: '#0F172A',
        borderRadius: 12,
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
        minHeight: 52,
        justifyContent: "center",
    },
    textAreaContainer: {
        paddingVertical: 12,
    },
    input: {
        fontSize: 16,
        color: "#F8FAFC",
    },
    textArea: {
        minHeight: 100,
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
    modalSearchContainer: {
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