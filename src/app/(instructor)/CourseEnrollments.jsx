import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    Modal,
    Pressable,
    RefreshControl,
    StyleSheet,
    Text,
    View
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

import { getAllStudents } from "@/redux/admin/studentSlice";
import { getInstructorCourses } from "@/redux/common/coursesSlice";
import { dropEnrollment, enrollStudent, resetEnrollmentState } from "@/redux/common/enrollmentSlice";

export default function CourseEnrollments() {
    const dispatch = useDispatch();
    const router = useRouter();

    // ── Redux state ────────────────────────────────────────────────────────────
    const { instructorCourses, loading: coursesLoading } = useSelector((state) => state.courses);
    const { students: allStudents, loading: studentsLoading } = useSelector((state) => state.student);
    const { isLoading: enrollLoading, isSuccess: enrollSuccess, isError: enrollError, message: enrollMessage } =
        useSelector((state) => state.enrollment);

    // ── Local state ────────────────────────────────────────────────────────────
    const [selectedCourse, setSelectedCourse] = useState(null);
    const [isCourseModalVisible, setIsCourseModalVisible] = useState(false);
    const [isStudentModalVisible, setIsStudentModalVisible] = useState(false);
    const [courseSearchQuery, setCourseSearchQuery] = useState("");
    const [enrolledSearchQuery, setEnrolledSearchQuery] = useState("");
    const [allStudentsSearchQuery, setAllStudentsSearchQuery] = useState("");
    const [isEnrolling, setIsEnrolling] = useState(false);

    // Alert state
    const [isDropAlertVisible, setIsDropAlertVisible] = useState(false);
    const [droppingEnrollmentId, setDroppingEnrollmentId] = useState(null);
    const [droppingStudentName, setDroppingStudentName] = useState("");

    // ── Data Fetching ──────────────────────────────────────────────────────────
    useEffect(() => {
        dispatch(getInstructorCourses());
        dispatch(getAllStudents());
    }, [dispatch]);

    const onRefresh = useCallback(() => {
        dispatch(getInstructorCourses());
        dispatch(getAllStudents());
    }, [dispatch]);

    // Update selected course data when instructorCourses updates (e.g., after drop/refresh)
    useEffect(() => {
        if (selectedCourse && instructorCourses.length > 0) {
            const updated = instructorCourses.find(c => c.id === selectedCourse.id);
            if (updated) setSelectedCourse(updated);
        }
    }, [instructorCourses]);

    // ── Feedback Handling ──────────────────────────────────────────────────────
    useEffect(() => {
        if (enrollSuccess) {
            showToast.success("Success", "Operation successful");
            dispatch(resetEnrollmentState());
            // Re-fetch to sync enrollment status in the list
            dispatch(getInstructorCourses());
        }
        if (enrollError) {
            showToast.error("Error", enrollMessage || "Action failed");
            dispatch(resetEnrollmentState());
        }
    }, [enrollSuccess, enrollError, enrollMessage, dispatch]);

    // ── Handlers ───────────────────────────────────────────────────────────────
    const handleEnrollStudent = async (student) => {
        if (!selectedCourse) return;
        setIsEnrolling(true);
        try {
            await dispatch(enrollStudent({
                courseId: selectedCourse.id,
                studentUserId: student.userId,
            })).unwrap();
            setIsStudentModalVisible(false);
        } catch (err) {
            // Error handled by useEffect
        } finally {
            setIsEnrolling(false);
        }
    };

    const handleDropPress = (student) => {
        if (!student.enrollmentId) {
            showToast.error("Error", "Invalid enrollment data");
            return;
        }
        setDroppingEnrollmentId(student.enrollmentId);
        setDroppingStudentName(`${student.firstName} ${student.lastName}`);
        setIsDropAlertVisible(true);
    };

    const confirmDrop = async () => {
        if (!droppingEnrollmentId) return;
        try {
            await dispatch(dropEnrollment(droppingEnrollmentId)).unwrap();
            setIsDropAlertVisible(false);
        } catch (err) {
            // Error handled by useEffect
            setIsDropAlertVisible(false);
        }
    };

    // ── Derived Data ───────────────────────────────────────────────────────────
    const filteredCourses = (instructorCourses || []).filter(course => {
        const query = courseSearchQuery.toLowerCase();
        return course.title?.toLowerCase().includes(query) || course.code?.toLowerCase().includes(query);
    });

    const enrolledStudents = (selectedCourse?.students || []).filter(student => {
        const query = enrolledSearchQuery.toLowerCase();
        const fullName = `${student.firstName} ${student.lastName}`.toLowerCase();
        return fullName.includes(query) || student.agNo?.toLowerCase().includes(query);
    });

    const filteredStudents = (allStudents || []).filter(student => {
        const query = allStudentsSearchQuery.toLowerCase();
        const fullName = `${student.firstName} ${student.lastName}`.toLowerCase();
        // Don't show students already enrolled
        const isAlreadyEnrolled = (selectedCourse?.students || []).some(s => s.id === student.id);
        return !isAlreadyEnrolled && (fullName.includes(query) || student.agNo?.toLowerCase().includes(query));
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
                setEnrolledSearchQuery(""); // Reset search when changing course
            }}
            iconName="arrow-up-right-box-outline"
            iconColor="#94A3B8"
        />
    );

    const renderStudentItem = ({ item }) => (
        <View style={styles.studentItemWrapper}>
            <UserListCard
                name={`${item.firstName} ${item.lastName}`}
                email={`${item.agNo || "No ID"} • ${item.email}`}
                avatarUri={item.profileImageUrl}
                theme="dark"
                iconName="person-remove-outline"
                iconColor="#EF4444"
                onIconPress={() => handleDropPress(item)}
            />
        </View>
    );

    const renderAllStudentItem = ({ item }) => (
        <View style={styles.studentItemWrapper}>
            <UserListCard
                name={`${item.user.firstName} ${item.user.lastName}`}
                email={`${item.agNo || "No ID"}`}
                avatarUri={item.user.profileImageUrl}
                theme="dark"
                iconName="person-add-outline"
                iconColor="#3B82F6"
                onIconPress={() => handleEnrollStudent(item)}
            />
        </View>
    );

    return (
        <ScreenLayout contentPadding={false}>
            <Header title="Course Enrollments" />

            <KeyboardAwareScreen
                backgroundColor="#0F172A"
                refreshControl={
                    <RefreshControl
                        refreshing={coursesLoading || enrollLoading}
                        onRefresh={onRefresh}
                        tintColor="#3B82F6"
                        colors={["#3B82F6"]}
                    />
                }
            >
                <View style={styles.scrollContent}>
                    {/* Course Selection */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>SELECT TAUGHT COURSE</Text>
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
                            {/* Enroll Section */}
                            <View style={styles.section}>
                                <View style={styles.sectionHeaderRow}>
                                    <Text style={styles.sectionTitle}>ENROLL NEW STUDENT</Text>
                                </View>
                                <Pressable
                                    style={[styles.selector, { borderColor: '#3B82F6', borderStyle: 'dashed' }]}
                                    onPress={() => setIsStudentModalVisible(true)}
                                >
                                    <MaterialIcon name="person-add" size={22} color="#3B82F6" />
                                    <Text style={styles.selectorText}>Search & Add Student...</Text>
                                    <MaterialIcon name="search" size={24} color="#3B82F6" />
                                </Pressable>
                            </View>

                            {/* Students List Section */}
                            <View style={styles.section}>
                                <View style={styles.sectionHeaderRow}>
                                    <Text style={styles.sectionTitle}>ENROLLED STUDENTS</Text>
                                    <View style={styles.badge}>
                                        <Text style={styles.badgeText}>{enrolledStudents.length} Students</Text>
                                    </View>
                                </View>

                                {/* Student Search */}
                                <View style={styles.searchBarContainer}>
                                    <SearchBar
                                        placeholder="Search enrolled students..."
                                        value={enrolledSearchQuery}
                                        onChangeText={setEnrolledSearchQuery}
                                    />
                                </View>

                                {coursesLoading && !selectedCourse ? (
                                    <ActivityIndicator color="#3B82F6" style={{ marginVertical: 20 }} />
                                ) : enrolledStudents.length > 0 ? (
                                    <View style={styles.listContainer}>
                                        {enrolledStudents.map(student => (
                                            <View key={student.id}>
                                                {renderStudentItem({ item: student })}
                                            </View>
                                        ))}
                                    </View>
                                ) : (
                                    <View style={styles.emptyState}>
                                        <MaterialIcon name="people-outline" size={40} color="#334155" />
                                        <Text style={styles.emptyText}>No students enrolled in this course</Text>
                                    </View>
                                )}
                            </View>
                        </>
                    ) : (
                        <View style={styles.onboardingState}>
                            <MaterialIcon name="person-search" size={60} color="#1E293B" />
                            <Text style={styles.onboardingText}>Please select a course to view enrolled students</Text>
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
                            <Text style={styles.modalTitle}>Select Taught Course</Text>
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
                                    <Text style={styles.emptyText}>No assigned courses found</Text>
                                }
                            />
                        )}
                    </View>
                </View>
            </Modal>

            {/* Student Selection Modal */}
            <Modal
                visible={isStudentModalVisible}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setIsStudentModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Enroll Student</Text>
                            <Pressable onPress={() => setIsStudentModalVisible(false)}>
                                <MaterialIcon name="close" size={24} color="#F8FAFC" />
                            </Pressable>
                        </View>

                        <Text style={styles.modalSubtitle}>Select a student to enroll in {selectedCourse?.code}</Text>

                        <SearchBar
                            placeholder="Search by name or AG No..."
                            value={allStudentsSearchQuery}
                            onChangeText={setAllStudentsSearchQuery}
                        />

                        {studentsLoading || isEnrolling ? (
                            <ActivityIndicator color="#3B82F6" style={{ marginTop: 20 }} />
                        ) : (
                            <FlatList
                                data={filteredStudents}
                                renderItem={renderAllStudentItem}
                                keyExtractor={(item) => item.userId.toString()}
                                contentContainerStyle={styles.modalList}
                                ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
                                ListEmptyComponent={
                                    <Text style={styles.emptyText}>No available students found</Text>
                                }
                            />
                        )}
                    </View>
                </View>
            </Modal>

            <CustomAlert
                visible={isDropAlertVisible}
                title="Drop Student"
                message={`Are you sure you want to drop ${droppingStudentName} from this course? This will remove their entire enrollment.`}
                confirmText="Drop Student"
                confirmButtonColor="#EF4444"
                cancelText="Cancel"
                onConfirm={confirmDrop}
                onCancel={() => setIsDropAlertVisible(false)}
            />
        </ScreenLayout>
    );
}

const styles = StyleSheet.create({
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
    searchBarContainer: {
        marginBottom: 16,
    },
    listContainer: {
        gap: 12,
    },
    studentItemWrapper: {
        marginBottom: 12,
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
    modalSubtitle: {
        fontSize: 16,
        fontWeight: "500",
        color: "#F8FAFC",
        marginBottom: 12,
    }
});