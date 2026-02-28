import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    Modal,
    Pressable,
    RefreshControl,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";

import SearchBar from "@/components/common/SearchBar";
import CustomAlert from "@/components/ui/CustomAlert";
import Header from "@/components/ui/Header";
import KeyboardAwareScreen from "@/components/ui/KeyboardAwareScreen";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import ScreenLayout from "@/components/ui/Screenlayout";
import { showToast } from "@/components/ui/Toast";
import UserListCard from "@/components/UserListCard";

import { clearContentError, clearContentMessage, deleteContent, getCourseContent, uploadContent } from "@/redux/common/coursecontentSlice";
import { getInstructorCourses } from "@/redux/common/coursesSlice";

export default function CourseContent() {
    const dispatch = useDispatch();
    const router = useRouter();

    // ── Redux state ────────────────────────────────────────────────────────────
    const { instructorCourses, loading: coursesLoading } = useSelector((state) => state.courses);
    const { contents, loading: contentLoading, error: contentError, message: contentMessage } =
        useSelector((state) => state.courseContent);

    // ── Local state ────────────────────────────────────────────────────────────
    const [selectedCourse, setSelectedCourse] = useState(null);
    const [isCourseModalVisible, setIsCourseModalVisible] = useState(false);
    const [courseSearchQuery, setCourseSearchQuery] = useState("");

    // Form state
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [youtubeLink, setYoutubeLink] = useState("");
    const [isUploading, setIsUploading] = useState(false);

    // Alert state
    const [isDeleteAlertVisible, setIsDeleteAlertVisible] = useState(false);
    const [deletingContentId, setDeletingContentId] = useState(null);

    // ── Data Fetching ──────────────────────────────────────────────────────────
    useEffect(() => {
        dispatch(getInstructorCourses());
    }, [dispatch]);

    const onRefresh = useCallback(() => {
        dispatch(getInstructorCourses());
        if (selectedCourse) {
            dispatch(getCourseContent(selectedCourse.id));
        }
    }, [dispatch, selectedCourse]);

    useFocusEffect(
        useCallback(() => {
            if (selectedCourse) {
                dispatch(getCourseContent(selectedCourse.id));
            }
        }, [selectedCourse, dispatch])
    );

    // ── Feedback Handling ──────────────────────────────────────────────────────
    useEffect(() => {
        if (contentMessage) {
            showToast.success("Success", contentMessage);
            dispatch(clearContentMessage());

            // Clear form if it was an upload success
            if (isUploading) {
                setTitle("");
                setDescription("");
                setYoutubeLink("");
                setIsUploading(false);
            }
        }
        if (contentError) {
            showToast.error("Error", contentError);
            dispatch(clearContentError());
            setIsUploading(false);
        }
    }, [contentMessage, contentError, dispatch, isUploading]);

    // ── Handlers ───────────────────────────────────────────────────────────────
    const handleUpload = async () => {
        if (!selectedCourse) {
            showToast.error("Validation Error", "Please select a course first");
            return;
        }
        if (!title.trim() || !youtubeLink.trim()) {
            showToast.error("Validation Error", "Title and YouTube link are required");
            return;
        }

        setIsUploading(true);
        try {
            await dispatch(uploadContent({
                courseId: selectedCourse.id,
                title: title.trim(),
                description: description.trim(),
                videoUrl: youtubeLink.trim()
            })).unwrap();
        } catch (err) {
            // Error handled by useEffect
        }
    };

    const handleDeletePress = (contentId) => {
        setDeletingContentId(contentId);
        setIsDeleteAlertVisible(true);
    };

    const confirmDelete = async () => {
        if (!deletingContentId) return;
        try {
            await dispatch(deleteContent(deletingContentId)).unwrap();
            setIsDeleteAlertVisible(false);
        } catch (err) {
            // Error handled by useEffect
        }
    };

    // ── Derived Data ───────────────────────────────────────────────────────────
    const filteredCourses = (instructorCourses || []).filter(course => {
        const query = courseSearchQuery.toLowerCase();
        return course.title?.toLowerCase().includes(query) || course.code?.toLowerCase().includes(query);
    });

    // ── Render Helpers ───────────────────────────────────────────────────────────
    const renderCourseItem = ({ item }) => (
        <UserListCard
            name={item.title}
            email={item.code}
            leftIcon="book-outline"
            accentColor="#3B82F6"
            theme="dark"
            onIconPress={() => {
                setSelectedCourse(item);
                setIsCourseModalVisible(false);
            }}
            iconName="chevron-forward"
            iconColor="#94A3B8"
        />
    );

    const renderContentItem = ({ item }) => (
        <View style={styles.contentItemWrapper}>
            <UserListCard
                name={item.title}
                email={item.description || "No description provided"}
                leftIcon="logo-youtube"
                accentColor="#FF0000"
                theme="dark"
                iconName="trash-outline"
                iconColor="#EF4444"
                onIconPress={() => handleDeletePress(item.id)}
            />
        </View>
    );

    return (
        <ScreenLayout contentPadding={false}>
            <Header title="Manage Content" />

            <KeyboardAwareScreen
                backgroundColor="#0F172A"
                refreshControl={
                    <RefreshControl
                        refreshing={contentLoading || coursesLoading}
                        onRefresh={onRefresh}
                        tintColor="#3B82F6"
                        colors={["#3B82F6"]}
                    />
                }
            >
                <View style={styles.scrollContent}>
                    {/* Course Selection */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>SELECT COURSE</Text>
                        <Pressable
                            style={styles.selector}
                            onPress={() => setIsCourseModalVisible(true)}
                        >
                            <MaterialIcon name="school" size={22} color="#3B82F6" />
                            <Text style={[styles.selectorText, !selectedCourse && styles.placeholder]}>
                                {selectedCourse ? `${selectedCourse.code} - ${selectedCourse.title}` : "Choose a course..."}
                            </Text>
                            <MaterialIcon name="expand-more" size={24} color="#64748B" />
                        </Pressable>
                    </View>

                    {selectedCourse ? (
                        <>
                            {/* Current Content */}
                            <View style={styles.section}>
                                <View style={styles.sectionHeaderRow}>
                                    <Text style={styles.sectionTitle}>CURRENT VIDEOS</Text>
                                    <View style={styles.badge}>
                                        <Text style={styles.badgeText}>{contents.length} Total</Text>
                                    </View>
                                </View>

                                {contentLoading && contents.length === 0 ? (
                                    <ActivityIndicator color="#3B82F6" style={{ marginVertical: 20 }} />
                                ) : contents.length > 0 ? (
                                    <View style={styles.listContainer}>
                                        {contents.map(content => (
                                            <View key={content.id}>
                                                {renderContentItem({ item: content })}
                                            </View>
                                        ))}
                                    </View>
                                ) : (
                                    <View style={styles.emptyState}>
                                        <MaterialIcon name="video-library" size={40} color="#334155" />
                                        <Text style={styles.emptyText}>No content uploaded yet</Text>
                                    </View>
                                )}
                            </View>

                            {/* Add New Content Form */}
                            <View style={styles.section}>
                                <Text style={styles.sectionTitle}>ADD NEW MATERIAL</Text>

                                <View style={styles.formCard}>
                                    <View style={styles.inputGroup}>
                                        <Text style={styles.label}>Material Title</Text>
                                        <TextInput
                                            style={styles.input}
                                            placeholder="e.g. Week 1: Introduction"
                                            placeholderTextColor="#64748B"
                                            value={title}
                                            onChangeText={setTitle}
                                        />
                                    </View>

                                    <View style={styles.inputGroup}>
                                        <Text style={styles.label}>Description (Optional)</Text>
                                        <TextInput
                                            style={[styles.input, styles.textArea]}
                                            placeholder="Brief overview..."
                                            placeholderTextColor="#64748B"
                                            value={description}
                                            onChangeText={setDescription}
                                            multiline
                                            numberOfLines={3}
                                        />
                                    </View>

                                    <View style={styles.inputGroup}>
                                        <Text style={styles.label}>YouTube URL</Text>
                                        <TextInput
                                            style={styles.input}
                                            placeholder="https://youtu.be/..."
                                            placeholderTextColor="#64748B"
                                            value={youtubeLink}
                                            onChangeText={setYoutubeLink}
                                            autoCapitalize="none"
                                        />
                                    </View>

                                    <Pressable
                                        style={[styles.publishButton, (!title || !youtubeLink || isUploading) && styles.disabledButton]}
                                        onPress={handleUpload}
                                        disabled={!title || !youtubeLink || isUploading}
                                    >
                                        {isUploading ? (
                                            <ActivityIndicator color="#fff" size="small" />
                                        ) : (
                                            <>
                                                <MaterialIcon name="cloud-upload" size={20} color="#fff" />
                                                <Text style={styles.publishButtonText}>Publish Content</Text>
                                            </>
                                        )}
                                    </Pressable>
                                </View>
                            </View>
                        </>
                    ) : (
                        <View style={styles.onboardingState}>
                            <MaterialIcon name="touch-app" size={60} color="#1E293B" />
                            <Text style={styles.onboardingText}>Please select a course to manage its content</Text>
                        </View>
                    )}

                </View>
            </KeyboardAwareScreen>

            {/* Course Selection Modal */}
            <Modal
                visible={isCourseModalVisible}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setIsCourseModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Select Course</Text>
                            <Pressable onPress={() => setIsCourseModalVisible(false)}>
                                <MaterialIcon name="close" size={24} color="#F8FAFC" />
                            </Pressable>
                        </View>

                        <SearchBar
                            placeholder="Search your courses..."
                            value={courseSearchQuery}
                            onChangeText={setCourseSearchQuery}
                        />

                        {coursesLoading ? (
                            <ActivityIndicator color="#3B82F6" style={{ marginTop: 20 }} />
                        ) : (
                            <FlatList
                                data={filteredCourses}
                                renderItem={renderCourseItem}
                                keyExtractor={(item) => item.id.toString()}
                                contentContainerStyle={styles.modalList}
                                ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
                                ListEmptyComponent={
                                    <Text style={styles.emptyText}>No courses found</Text>
                                }
                            />
                        )}
                    </View>
                </View>
            </Modal>

            <CustomAlert
                visible={isDeleteAlertVisible}
                title="Delete Content"
                message="Are you sure you want to delete this material? This action cannot be undone."
                confirmText="Delete"
                cancelText="Cancel"
                onConfirm={confirmDelete}
                onCancel={() => setIsDeleteAlertVisible(false)}
                type="danger"
            />
        </ScreenLayout>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollContent: {
        paddingTop: 20,
    },
    section: {
        marginBottom: 24,
        paddingHorizontal: 16,
    },
    sectionTitle: {
        fontSize: 12,
        fontWeight: "700",
        color: "#64748B",
        letterSpacing: 1,
        marginBottom: 12,
    },
    sectionHeaderRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 12,
    },
    selector: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#1E293B",
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: "#334155",
        gap: 12,
    },
    selectorText: {
        flex: 1,
        fontSize: 15,
        color: "#F8FAFC",
        fontWeight: "500",
    },
    placeholder: {
        color: "#64748B",
    },
    badge: {
        backgroundColor: "#1E3A8A",
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    badgeText: {
        fontSize: 11,
        fontWeight: "700",
        color: "#93C5FD",
    },
    listContainer: {
        gap: 12,
    },
    contentItemWrapper: {
        marginBottom: 12,
    },
    formCard: {
        backgroundColor: "#1E293B",
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: "#334155",
    },
    inputGroup: {
        marginBottom: 16,
    },
    label: {
        fontSize: 14,
        fontWeight: "500",
        color: "#94A3B8",
        marginBottom: 8,
    },
    input: {
        backgroundColor: "#0F172A",
        borderRadius: 8,
        padding: 12,
        color: "#F8FAFC",
        fontSize: 15,
        borderWidth: 1,
        borderColor: "#334155",
    },
    textArea: {
        height: 80,
        textAlignVertical: "top",
    },
    publishButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#3B82F6",
        borderRadius: 12,
        paddingVertical: 14,
        gap: 8,
        marginTop: 8,
    },
    disabledButton: {
        opacity: 0.5,
    },
    publishButtonText: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "600",
    },
    emptyState: {
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 40,
        backgroundColor: "#0F172A",
        borderRadius: 16,
        borderWidth: 1,
        borderColor: "#1E293B",
        borderStyle: "dashed",
    },
    emptyText: {
        color: "#475569",
        marginTop: 12,
        fontSize: 15,
    },
    onboardingState: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingTop: 100,
        paddingHorizontal: 40,
    },
    onboardingText: {
        textAlign: "center",
        color: "#475569",
        fontSize: 16,
        marginTop: 20,
        lineHeight: 24,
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
        marginBottom: 16,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: "600",
        color: "#F8FAFC",
    },
    modalList: {
        paddingTop: 16,
        paddingBottom: 20,
    },
});