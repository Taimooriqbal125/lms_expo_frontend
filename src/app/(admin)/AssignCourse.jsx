import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';

import SearchBar from '@/components/common/SearchBar';
import CustomAlert from '@/components/ui/CustomAlert';
import Header from '@/components/ui/Header';
import { MaterialIcon } from '@/components/ui/MaterialIcon';
import ScreenLayout from '@/components/ui/Screenlayout';
import { showToast } from '@/components/ui/Toast';

import { clearInstructorError, getAllInstructors } from '@/redux/admin/instructorSlice';
import { assignInstructor, clearCourseError, clearCourseMessage, getAllCourses, removeInstructor } from '@/redux/common/coursesSlice';

import UserListCard from '@/components/UserListCard';

export default function AssignCourse() {
    const insets = useSafeAreaInsets();
    const dispatch = useDispatch();
    const router = useRouter();

    const { courses, loading: courseLoading, message: courseMessage, error: courseError } = useSelector((state) => state.courses);
    const { instructors, loading: instructorLoading, error: instructorError } = useSelector((state) => state.instructor);

    const [selectedCourse, setSelectedCourse] = useState(null);
    const [selectedInstructor, setSelectedInstructor] = useState(null);

    const [isCourseModalVisible, setIsCourseModalVisible] = useState(false);
    const [isInstructorModalVisible, setIsInstructorModalVisible] = useState(false);
    const [courseSearchQuery, setCourseSearchQuery] = useState('');
    const [instructorSearchQuery, setInstructorSearchQuery] = useState('');
    const [isAssigning, setIsAssigning] = useState(false);

    // Alert State
    const [isDeleteAlertVisible, setIsDeleteAlertVisible] = useState(false);
    const [removingInstructorId, setRemovingInstructorId] = useState(null);

    useEffect(() => {
        dispatch(getAllCourses());
        dispatch(getAllInstructors());
    }, [dispatch]);

    // Handle Redux Feedback
    useEffect(() => {
        if (courseMessage) {
            showToast.success('Success', courseMessage);
            dispatch(clearCourseMessage());
        }
        if (courseError) {
            showToast.error('Error', courseError);
            dispatch(clearCourseError());
        }
        if (instructorError) {
            showToast.error('Error', instructorError);
            dispatch(clearInstructorError());
        }
    }, [courseMessage, courseError, instructorError, dispatch]);

    const handleAssignInstructor = async () => {
        if (!selectedCourse || !selectedInstructor) {
            showToast.error('Validation Error', 'Please select both course and instructor');
            return;
        }

        setIsAssigning(true);
        try {
            await dispatch(assignInstructor({
                courseId: selectedCourse.id,
                instructorUserId: selectedInstructor.userId,
            })).unwrap();

            // Refresh course data to show updated instructors
            await dispatch(getAllCourses()).unwrap();
            setSelectedInstructor(null);
        } catch (err) {
            // Error handled by useEffect
        } finally {
            setIsAssigning(false);
        }
    };

    const handleRemoveInstructor = (instructorUserId) => {
        setRemovingInstructorId(instructorUserId);
        setIsDeleteAlertVisible(true);
    };

    const confirmRemoveInstructor = async () => {
        if (!removingInstructorId || !selectedCourse) return;

        try {
            await dispatch(removeInstructor({
                courseId: selectedCourse.id,
                instructorUserId: removingInstructorId,
            })).unwrap();

            // Refresh course data
            await dispatch(getAllCourses()).unwrap();
            showToast.success('Success', 'Instructor removed successfully');
        } catch (err) {
            // Error handled by useEffect
        } finally {
            setIsDeleteAlertVisible(false);
            setRemovingInstructorId(null);
        }
    };

    // Auto-sync selectedCourse with the latest data from Redux courses array
    useEffect(() => {
        if (selectedCourse && courses?.length > 0) {
            const updated = courses.find(c => c.id === selectedCourse.id);
            if (updated) {
                setSelectedCourse(updated);
            }
        }
    }, [courses]);

    const filteredCourses = (courses || []).filter((course) => {
        const title = course.title?.toLowerCase() || '';
        const code = course.code?.toLowerCase() || '';
        const query = courseSearchQuery.toLowerCase();
        return title.includes(query) || code.includes(query);
    });

    const filteredInstructors = (instructors || []).filter((instructor) => {
        const user = instructor.user || instructor;
        const fullName = `${user.firstName || ''} ${user.lastName || ''}`.toLowerCase();
        const query = instructorSearchQuery.toLowerCase();

        // Exclude instructors already assigned to the selected course
        // Check both direct id/userId and nested user.id/user.userId
        const instructorId = instructor.userId || instructor.id || user.id || user.userId;
        const isAlreadyAssigned = selectedCourse?.instructors?.some(ins => {
            const insUser = ins.user || ins;
            const insId = ins.userId || ins.id || insUser.id || insUser.userId;
            return insId === instructorId;
        });

        return fullName.includes(query) && !isAlreadyAssigned;
    });

    const renderCourseItem = ({ item }) => (
        <Pressable
            onPress={() => {
                setSelectedCourse(item);
                setIsCourseModalVisible(false);
            }}
        >
            <UserListCard
                name={item.code}
                email={item.title}
                leftIcon="book-outline"
                accentColor="#3B82F6"
                theme="dark"
                iconName={selectedCourse?.id === item.id ? "checkmark-circle" : null}
                iconColor="#3B82F6"
            />
        </Pressable>
    );

    const renderInstructorItem = ({ item }) => {
        const user = item.user || item;
        const isSelected = (item.userId || item.id || user.userId || user.id) === (selectedInstructor?.userId || selectedInstructor?.id || selectedInstructor?.user?.userId || selectedInstructor?.user?.id);

        return (
            <Pressable
                onPress={() => {
                    setSelectedInstructor(item);
                    setIsInstructorModalVisible(false);
                }}
            >
                <UserListCard
                    name={`${user.firstName} ${user.lastName}`}
                    email={user.email || item.email}
                    avatarUri={user.profileImageUrl}
                    theme="dark"
                    iconName={isSelected ? "checkmark-circle" : null}
                    iconColor="#3B82F6"
                />
            </Pressable>
        );
    };

    return (
        <ScreenLayout contentPadding={false}>
            <Header title="Faculty Assignments" />

            <ScrollView
                style={styles.container}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Step 1: Select Course */}
                <View style={styles.section}>
                    <View style={styles.stepHeader}>
                        <View style={styles.stepNumber}><Text style={styles.stepNumberText}>1</Text></View>
                        <Text style={styles.stepTitle}>SELECT COURSE</Text>
                    </View>

                    <Pressable
                        style={styles.selectButton}
                        onPress={() => setIsCourseModalVisible(true)}
                    >
                        <MaterialIcon name="search" size={20} color="#94A3B8" />
                        <Text style={[styles.selectButtonText, selectedCourse && styles.selectedText]}>
                            {selectedCourse ? `${selectedCourse.code} ${selectedCourse.title}` : "Search and select course"}
                        </Text>
                        <MaterialIcon name="expand-more" size={20} color="#94A3B8" />
                    </Pressable>
                </View>

                {/* Selected Course Details & Current Instructors */}
                {selectedCourse && (
                    <View style={styles.section}>
                        <View style={styles.courseDetailsCard}>
                            <View style={styles.courseCardHeader}>
                                <View>
                                    <Text style={styles.courseCodeText}>{selectedCourse.code}</Text>
                                    <Text style={styles.courseTitleText}>{selectedCourse.title}</Text>
                                </View>
                                <View style={styles.codeIconBadge}>
                                    <MaterialIcon name="book" size={20} color="#3B82F6" />
                                </View>
                            </View>
                            <View style={styles.infoRow}>
                                <MaterialIcon name="business" size={16} color="#94A3B8" />
                                <Text style={styles.infoItemText}>{selectedCourse.department?.name || "N/A"}</Text>
                                <View style={styles.divider} />
                                <MaterialIcon name="school" size={16} color="#94A3B8" />
                                <Text style={styles.infoItemText}>{selectedCourse.creditHours} Credits</Text>
                            </View>
                        </View>

                        <View style={styles.currentFacultyHeader}>
                            <Text style={styles.subSectionTitle}>CURRENT FACULTY</Text>
                            <View style={styles.countBadge}>
                                <Text style={styles.countText}>{selectedCourse.instructors?.length || 0} Assigned</Text>
                            </View>
                        </View>

                        {selectedCourse.instructors?.map((faculty, index) => {
                            const user = faculty.user || faculty;
                            return (
                                <UserListCard
                                    key={user.id || index}
                                    name={`${user.firstName} ${user.lastName}`}
                                    email={user.email}
                                    avatarUri={user.profileImageUrl}
                                    theme="dark"
                                    iconName="trash-outline"
                                    onIconPress={() => handleRemoveInstructor(user.id)}
                                />
                            );
                        })}
                    </View>
                )}

                {/* Step 2: Assign New Instructor */}
                <View style={styles.section}>
                    <View style={styles.stepHeader}>
                        <View style={styles.stepNumber}><Text style={styles.stepNumberText}>2</Text></View>
                        <Text style={styles.stepTitle}>ASSIGN NEW INSTRUCTOR</Text>
                    </View>

                    <Pressable
                        style={styles.selectButton}
                        onPress={() => setIsInstructorModalVisible(true)}
                        disabled={!selectedCourse}
                    >
                        <MaterialIcon name="person-add" size={20} color="#94A3B8" />
                        <Text style={[styles.selectButtonText, selectedInstructor && styles.selectedText]}>
                            {selectedInstructor ? `${selectedInstructor.user?.firstName || selectedInstructor.firstName} ${selectedInstructor.user?.lastName || selectedInstructor.lastName}` : "Search available faculty..."}
                        </Text>
                        <MaterialIcon name="expand-more" size={20} color="#94A3B8" />
                    </Pressable>

                    <View style={styles.infoBox}>
                        <MaterialIcon name="info" size={18} color="#3B82F6" />
                        <Text style={styles.infoBoxText}>
                            Faculty already assigned to this course are excluded from the search results.
                        </Text>
                    </View>
                </View>
            </ScrollView>

            {/* Bottom Assignment Button */}
            <View style={[styles.bottomContainer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
                <Pressable
                    style={[
                        styles.assignButton,
                        (!selectedCourse || !selectedInstructor || isAssigning) && styles.buttonDisabled,
                    ]}
                    onPress={handleAssignInstructor}
                    disabled={!selectedCourse || !selectedInstructor || isAssigning}
                >
                    {isAssigning ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <>
                            <MaterialIcon name="person-add" size={24} color="#fff" />
                            <Text style={styles.assignButtonText}>Assign to Course</Text>
                        </>
                    )}
                </Pressable>
            </View>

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
                            value={courseSearchQuery}
                            onChangeText={setCourseSearchQuery}
                            placeholder="Search courses..."
                        />

                        {courseLoading ? (
                            <ActivityIndicator style={{ marginTop: 20 }} color="#3B82F6" />
                        ) : (
                            <FlatList
                                data={filteredCourses}
                                keyExtractor={(item, index) => (item.id || index).toString()}
                                renderItem={renderCourseItem}
                                contentContainerStyle={styles.listContent}
                                ListEmptyComponent={<Text style={styles.emptyText}>No courses found</Text>}
                            />
                        )}
                    </View>
                </View>
            </Modal>

            {/* Instructor Selection Modal */}
            <Modal
                visible={isInstructorModalVisible}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setIsInstructorModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Select Faculty</Text>
                            <Pressable onPress={() => setIsInstructorModalVisible(false)}>
                                <MaterialIcon name="close" size={24} color="#F8FAFC" />
                            </Pressable>
                        </View>

                        <SearchBar
                            value={instructorSearchQuery}
                            onChangeText={setInstructorSearchQuery}
                            placeholder="Search faculty..."
                        />

                        {instructorLoading ? (
                            <ActivityIndicator style={{ marginTop: 20 }} color="#3B82F6" />
                        ) : (
                            <FlatList
                                data={filteredInstructors}
                                keyExtractor={(item, index) => (item.userId || item.id || index).toString()}
                                renderItem={renderInstructorItem}
                                contentContainerStyle={styles.listContent}
                                ListEmptyComponent={<Text style={styles.emptyText}>No available faculty found</Text>}
                            />
                        )}
                    </View>
                </View>
            </Modal>

            <CustomAlert
                visible={isDeleteAlertVisible}
                title="Remove Instructor"
                message="Are you sure you want to remove this instructor from the course?"
                onCancel={() => {
                    setIsDeleteAlertVisible(false);
                    setRemovingInstructorId(null);
                }}
                onConfirm={confirmRemoveInstructor}
                confirmText="Remove"
                confirmButtonColor="#EF4444"
            />
        </ScreenLayout>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0F172A',
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: 40,
    },
    section: {
        marginBottom: 24,
    },
    stepHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
        gap: 12,
    },
    stepNumber: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: '#3B82F6',
        justifyContent: 'center',
        alignItems: 'center',
    },
    stepNumberText: {
        color: '#FFF',
        fontSize: 14,
        fontWeight: '700',
    },
    stepTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: '#94A3B8',
        letterSpacing: 1,
    },
    selectButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1E293B',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#334155',
        paddingHorizontal: 16,
        height: 56,
        gap: 12,
    },
    selectButtonText: {
        flex: 1,
        fontSize: 16,
        color: '#64748B',
    },
    selectedText: {
        color: '#F8FAFC',
    },
    courseDetailsCard: {
        backgroundColor: '#1E293B',
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: '#334155',
        marginBottom: 16,
    },
    courseCardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    courseCodeText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#3B82F6',
        textTransform: 'uppercase',
    },
    courseTitleText: {
        fontSize: 18,
        fontWeight: '700',
        color: '#F8FAFC',
        marginTop: 2,
    },
    codeIconBadge: {
        padding: 8,
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        borderRadius: 10,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    infoItemText: {
        fontSize: 14,
        color: '#94A3B8',
    },
    divider: {
        width: 4,
        height: 4,
        borderRadius: 2,
        backgroundColor: '#334155',
    },
    currentFacultyHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    subSectionTitle: {
        fontSize: 12,
        fontWeight: '700',
        color: '#64748B',
        letterSpacing: 0.5,
    },
    countBadge: {
        backgroundColor: '#334155',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
    },
    countText: {
        fontSize: 11,
        fontWeight: '700',
        color: '#F8FAFC',
    },
    infoBox: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        borderRadius: 12,
        padding: 12,
        marginTop: 16,
        gap: 10,
    },
    infoBoxText: {
        flex: 1,
        fontSize: 13,
        color: '#94A3B8',
        lineHeight: 18,
    },
    bottomContainer: {
        paddingHorizontal: 20,
        paddingTop: 12,
        backgroundColor: '#0F172A',
        borderTopWidth: 1,
        borderTopColor: '#1E293B',
    },
    assignButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#3B82F6',
        borderRadius: 12,
        height: 56,
        gap: 10,
    },
    buttonDisabled: {
        opacity: 0.5,
    },
    assignButtonText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#FFFFFF',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#0F172A',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        height: '80%',
        padding: 24,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#F8FAFC',
    },
    listContent: {
        paddingTop: 12,
        paddingBottom: 40,
        gap: 12,
    },
    emptyText: {
        textAlign: 'center',
        color: '#64748B',
        marginTop: 40,
        fontSize: 16,
    },
});