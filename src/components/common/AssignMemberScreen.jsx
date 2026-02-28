import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Image,
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';

import RoleCard from '@/components/admin/RoleCard';
import AdminSocietyButton from '@/components/ui/AdminSocietyButton';
import Header from '@/components/ui/Header';
import { MaterialIcon } from '@/components/ui/MaterialIcon';
import ScreenLayout from '@/components/ui/Screenlayout';
import { showToast } from '@/components/ui/Toast';
import { getAllStudents } from '@/redux/admin/studentSlice';
import { assignCabinetMember, getAllPositions, getAllSocieties } from '@/redux/common/societySlice';
import { useRouter } from 'expo-router';

export default function AssignMemberScreen({ isInstructor = false }) {
    const insets = useSafeAreaInsets();
    const dispatch = useDispatch();
    const router = useRouter();

    const { societies, positions, loading: societyLoading } = useSelector((state) => state.society);
    const { students, loading: studentLoading } = useSelector((state) => state.student);

    // Dynamic data source based on role
    const societyList = societies;

    const [selectedSociety, setSelectedSociety] = useState(null);
    const [selectedStudent, setSelectedStudent] = useState(null);
    const [selectedPosition, setSelectedPosition] = useState(null);

    const [isSocietyModalVisible, setIsSocietyModalVisible] = useState(false);
    const [isStudentModalVisible, setIsStudentModalVisible] = useState(false);
    const [societySearchQuery, setSocietySearchQuery] = useState("");
    const [studentSearchQuery, setStudentSearchQuery] = useState("");
    const [assigning, setAssigning] = useState(false);

    useEffect(() => {
        dispatch(getAllSocieties(isInstructor ? { inchargeUserId: 'me' } : {}));

        dispatch(getAllStudents());
        dispatch(getAllPositions());
    }, [dispatch, isInstructor]);

    // Auto-select society if instructor has only one
    useEffect(() => {
        if (isInstructor && societyList?.length === 1 && !selectedSociety) {
            setSelectedSociety(societyList[0]);
        }
    }, [isInstructor, societyList, selectedSociety]);

    const handleConfirmAssignment = async () => {
        if (!selectedSociety || !selectedStudent || !selectedPosition) {
            showToast.error('Validation Error', 'Please select society, student, and position');
            return;
        }

        setAssigning(true);
        try {
            await dispatch(assignCabinetMember({
                societyId: selectedSociety.id,
                userId: selectedStudent.userId,
                positionId: selectedPosition.id
            })).unwrap();

            showToast.success('Success', 'Cabinet member assigned successfully!');

            // Reset form
            // Don't reset society if instructor only has one
            if (!isInstructor || societyList.length > 1) {
                setSelectedSociety(null);
            }
            setSelectedStudent(null);
            setSelectedPosition(null);
        } catch (error) {
            showToast.error('Error', error || 'Failed to assign cabinet member');
        } finally {
            setAssigning(false);
        }
    };

    const filteredSocieties = (societyList || []).filter(society => {
        const name = society.name?.toLowerCase() || "";
        const query = societySearchQuery?.toLowerCase() || "";
        return name.includes(query);
    });

    const filteredStudents = (students || []).filter(student => {
        const firstName = student.user?.firstName?.toLowerCase() || "";
        const lastName = student.user?.lastName?.toLowerCase() || "";
        const fullName = `${firstName} ${lastName}`.trim();
        const agNo = student.agNo?.toLowerCase() || "";
        const query = studentSearchQuery?.toLowerCase() || "";
        return fullName.includes(query) || agNo.includes(query);
    });

    const renderSocietyItem = ({ item }) => (
        <Pressable
            style={styles.listItem}
            onPress={() => {
                setSelectedSociety(item);
                setIsSocietyModalVisible(false);
            }}
        >
            {item.logoUrl ? (
                <Image source={{ uri: item.logoUrl }} style={styles.itemLogo} />
            ) : (
                <View style={styles.itemLogoPlaceholder}>
                    <MaterialIcon name="groups" size={24} color="#F8FAFC" />
                </View>
            )}
            <View style={styles.itemInfo}>
                <Text style={styles.itemName}>{item.name}</Text>
                {item.description && (
                    <Text style={styles.itemDescription} numberOfLines={1}>
                        {item.description}
                    </Text>
                )}
            </View>
            {selectedSociety?.id === item.id && (
                <MaterialIcon name="check-circle" size={24} color="#3B82F6" />
            )}
        </Pressable>
    );

    const renderStudentItem = ({ item }) => (
        <Pressable
            style={styles.studentCard}
            onPress={() => {
                setSelectedStudent(item);
                setIsStudentModalVisible(false);
            }}
        >
            <View style={styles.studentAvatar}>
                <MaterialIcon name="person" size={24} color="#3B82F6" />
            </View>
            <View style={styles.studentInfo}>
                <Text style={styles.studentName}>
                    {item.user?.firstName} {item.user?.lastName}
                </Text>
                <Text style={styles.studentId}>ID: {item.agNo}</Text>
                <Text style={styles.studentDepartment}>
                    {item.department?.name || 'N/A'}
                </Text>
            </View>
            {selectedStudent?.userId === item.userId && (
                <MaterialIcon name="check-circle" size={24} color="#3B82F6" />
            )}
        </Pressable>
    );

    const renderPositionItem = (position) => (
        <Pressable
            key={position.id}
            onPress={() => setSelectedPosition(position)}
            style={{ marginBottom: 12 }}
        >
            <RoleCard
                title={position.name}
                count={selectedPosition?.id === position.id ? "✓" : position.displayOrder}
                iconColor={selectedPosition?.id === position.id ? "#3B82F6" : "#64748B"}
                textColor={selectedPosition?.id === position.id ? "#3B82F6" : "#f5f9ffff"}
            />
        </Pressable>
    );

    return (
        <ScreenLayout contentPadding={false}>
            <Header title="Assign Cabinet Member" />
            <View style={{ paddingHorizontal: 16 }}>
                <AdminSocietyButton
                    title="View All Members"
                    subtitle="View all members of the society"
                    iconName="people"
                    onPress={() => router.push(isInstructor ? "/(instructor)/SocietyMembers" : "/(admin)/SocietyMembers")}
                />

                {!isInstructor && (
                    <AdminSocietyButton
                        title="Add new Cabinet Position"
                        subtitle="Add new cabinet position to the society"
                        iconName="people"
                        onPress={() => router.push("/AddCabinetPosition")}
                    />
                )}
            </View>
            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Step 1: Select Society */}
                <View style={styles.section}>
                    <View style={styles.stepHeader}>
                        <View style={styles.stepNumber}>
                            <Text style={styles.stepNumberText}>1</Text>
                        </View>
                        <Text style={styles.stepTitle}>Select Society</Text>
                    </View>

                    {/* If instructor has only 1 society, show it as selected and disabled */}
                    {isInstructor && societyList?.length === 1 && selectedSociety ? (
                        <View style={[styles.selectButton, { opacity: 0.8 }]}>
                            <MaterialIcon name="groups" size={20} color="#94A3B8" />
                            <Text style={[styles.selectButtonText, styles.selectedText]}>
                                {selectedSociety.name}
                            </Text>
                            <MaterialIcon name="lock" size={16} color="#94A3B8" />
                        </View>
                    ) : (
                        <Pressable
                            style={styles.selectButton}
                            onPress={() => setIsSocietyModalVisible(true)}
                        >
                            <MaterialIcon name="groups" size={20} color="#94A3B8" />
                            <Text style={[styles.selectButtonText, selectedSociety && styles.selectedText]}>
                                {selectedSociety ? selectedSociety.name : "Search and select society"}
                            </Text>
                            <MaterialIcon name="expand-more" size={20} color="#94A3B8" />
                        </Pressable>
                    )}
                </View>

                {/* Step 2: Select Student */}
                <View style={styles.section}>
                    <View style={styles.stepHeader}>
                        <View style={styles.stepNumber}>
                            <Text style={styles.stepNumberText}>2</Text>
                        </View>
                        <Text style={styles.stepTitle}>Select Student</Text>
                    </View>
                    <Pressable
                        style={styles.selectButton}
                        onPress={() => setIsStudentModalVisible(true)}
                    >
                        <MaterialIcon name="person" size={20} color="#94A3B8" />
                        <Text style={[styles.selectButtonText, selectedStudent && styles.selectedText]}>
                            {selectedStudent
                                ? `${selectedStudent.user?.firstName} ${selectedStudent.user?.lastName} - ${selectedStudent.agNo}`
                                : "Search by name or student ID"}
                        </Text>
                        <MaterialIcon name="expand-more" size={20} color="#94A3B8" />
                    </Pressable>

                    {selectedStudent && (
                        <View style={styles.selectedStudentCard}>
                            <View style={styles.studentAvatar}>
                                <MaterialIcon name="person" size={24} color="#3B82F6" />
                            </View>
                            <View style={styles.studentInfo}>
                                <Text style={styles.studentName}>
                                    {selectedStudent.user?.firstName} {selectedStudent.user?.lastName}
                                </Text>
                                <Text style={styles.studentId}>ID: {selectedStudent.agNo}</Text>
                                <Text style={styles.studentDepartment}>
                                    {selectedStudent.department?.name || 'N/A'}
                                </Text>
                            </View>
                            <Pressable onPress={() => setSelectedStudent(null)}>
                                <MaterialIcon name="close" size={20} color="#94A3B8" />
                            </Pressable>
                        </View>
                    )}
                </View>

                {/* Step 3: Cabinet Position */}
                <View style={styles.section}>
                    <View style={styles.stepHeader}>
                        <View style={styles.stepNumber}>
                            <Text style={styles.stepNumberText}>3</Text>
                        </View>
                        <Text style={styles.stepTitle}>Cabinet Position</Text>
                    </View>
                    {(positions || []).map(renderPositionItem)}
                </View>

                {/* Info Box */}
                <View style={styles.infoBox}>
                    <MaterialIcon name="info" size={20} color="#3B82F6" />
                    <Text style={styles.infoText}>
                        {isInstructor
                            ? "Assigning members requires Instructor privileges."
                            : "Assignment requires admin authentication"}
                    </Text>
                </View>
            </ScrollView>

            {/* Bottom Button */}
            <View style={[styles.bottomContainer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
                <Pressable
                    style={[
                        styles.confirmButton,
                        (!selectedSociety || !selectedStudent || !selectedPosition || assigning) && styles.buttonDisabled,
                    ]}
                    onPress={handleConfirmAssignment}
                    disabled={!selectedSociety || !selectedStudent || !selectedPosition || assigning}
                >
                    {assigning ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <>
                            <MaterialIcon name="check" size={20} color="#fff" />
                            <Text style={styles.confirmButtonText}>Confirm Assignment</Text>
                        </>
                    )}
                </Pressable>
            </View>

            {/* Society Selection Modal */}
            <Modal
                visible={isSocietyModalVisible}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setIsSocietyModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Select Society</Text>
                            <Pressable onPress={() => setIsSocietyModalVisible(false)}>
                                <MaterialIcon name="close" size={24} color="#F8FAFC" />
                            </Pressable>
                        </View>

                        <View style={styles.searchContainer}>
                            <MaterialIcon name="search" size={20} color="#94A3B8" />
                            <TextInput
                                style={styles.searchInput}
                                placeholder="Search societies"
                                placeholderTextColor="#94A3B8"
                                value={societySearchQuery}
                                onChangeText={setSocietySearchQuery}
                            />
                        </View>

                        {societyLoading ? (
                            <ActivityIndicator style={{ marginTop: 20 }} color="#3B82F6" />
                        ) : (
                            <FlatList
                                data={filteredSocieties}
                                renderItem={renderSocietyItem}
                                keyExtractor={(item) => item.id.toString()}
                                contentContainerStyle={styles.listContent}
                                ListEmptyComponent={
                                    <Text style={styles.emptyText}>No societies found</Text>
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
                            <Text style={styles.modalTitle}>Select Student</Text>
                            <Pressable onPress={() => setIsStudentModalVisible(false)}>
                                <MaterialIcon name="close" size={24} color="#F8FAFC" />
                            </Pressable>
                        </View>

                        <View style={styles.searchContainer}>
                            <MaterialIcon name="search" size={20} color="#94A3B8" />
                            <TextInput
                                style={styles.searchInput}
                                placeholder="Search by name or student ID"
                                placeholderTextColor="#94A3B8"
                                value={studentSearchQuery}
                                onChangeText={setStudentSearchQuery}
                            />
                        </View>

                        {studentLoading ? (
                            <ActivityIndicator style={{ marginTop: 20 }} color="#3B82F6" />
                        ) : (
                            <FlatList
                                data={filteredStudents}
                                renderItem={renderStudentItem}
                                keyExtractor={(item) => item.userId.toString()}
                                contentContainerStyle={styles.listContent}
                                ListEmptyComponent={
                                    <Text style={styles.emptyText}>No students found</Text>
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
    section: {
        marginBottom: 24,
    },
    stepHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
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
        fontWeight: '600',
    },
    stepTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#F8FAFC',
    },
    selectButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1E293B',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#334155',
        paddingHorizontal: 16,
        height: 52,
        gap: 12,
    },
    selectButtonText: {
        flex: 1,
        fontSize: 15,
        color: '#94A3B8',
    },
    selectedText: {
        color: '#F8FAFC',
    },
    selectedStudentCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1E293B',
        padding: 12,
        borderRadius: 12,
        marginTop: 12,
        gap: 12,
    },
    studentAvatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#334155',
        justifyContent: 'center',
        alignItems: 'center',
    },
    studentInfo: {
        flex: 1,
    },
    studentName: {
        fontSize: 16,
        fontWeight: '600',
        color: '#F8FAFC',
        marginBottom: 2,
    },
    studentId: {
        fontSize: 13,
        color: '#94A3B8',
        marginBottom: 2,
    },
    studentDepartment: {
        fontSize: 12,
        color: '#64748B',
    },
    positionCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#1E293B',
        padding: 16,
        borderRadius: 12,
        marginBottom: 12,
    },
    positionLeft: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 12,
        flex: 1,
    },
    positionTextContainer: {
        flex: 1,
    },
    positionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#F8FAFC',
        marginBottom: 4,
    },
    positionDescription: {
        fontSize: 13,
        color: '#94A3B8',
        lineHeight: 18,
    },
    radioButton: {
        width: 24,
        height: 24,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: '#94A3B8',
        justifyContent: 'center',
        alignItems: 'center',
    },
    radioButtonSelected: {
        borderColor: '#3B82F6',
    },
    radioButtonInner: {
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: '#3B82F6',
    },
    infoBox: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        backgroundColor: '#1E3A5F',
        borderRadius: 12,
        padding: 16,
        gap: 12,
    },
    infoText: {
        flex: 1,
        fontSize: 14,
        color: '#BBF7D0',
        lineHeight: 20,
    },
    bottomContainer: {
        paddingHorizontal: 20,
        paddingTop: 12,
        backgroundColor: '#0F172A',
    },
    confirmButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#3B82F6',
        borderRadius: 12,
        height: 52,
        gap: 8,
        marginBottom: 12,
    },
    buttonDisabled: {
        opacity: 0.7,
    },
    confirmButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#FFFFFF',
    },
    // Modal Styles
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.7)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#0F172A',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        height: '80%',
        padding: 20,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: '600',
        color: '#F8FAFC',
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1E293B',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#334155',
        paddingHorizontal: 16,
        height: 52,
        marginBottom: 16,
        gap: 12,
    },
    searchInput: {
        flex: 1,
        fontSize: 16,
        color: '#F8FAFC',
    },
    listContent: {
        paddingBottom: 20,
    },
    listItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1E293B',
        padding: 12,
        borderRadius: 12,
        marginBottom: 10,
        gap: 12,
    },
    itemLogo: {
        width: 44,
        height: 44,
        borderRadius: 22,
    },
    itemLogoPlaceholder: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#334155',
        justifyContent: 'center',
        alignItems: 'center',
    },
    itemInfo: {
        flex: 1,
    },
    itemName: {
        fontSize: 16,
        fontWeight: '500',
        color: '#F8FAFC',
    },
    itemDescription: {
        fontSize: 13,
        color: '#94A3B8',
    },
    studentCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1E293B',
        padding: 12,
        borderRadius: 12,
        marginBottom: 10,
        gap: 12,
    },
    emptyText: {
        textAlign: 'center',
        color: '#94A3B8',
        marginTop: 40,
        fontSize: 16,
    },
    eventsBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#3B82F6',
        borderRadius: 16,
        padding: 16,
        marginTop: 16,
    },
    eventsBannerContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        flex: 1,
    },
    eventsIconContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    eventsTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#fff',
    },
    eventsSubtitle: {
        fontSize: 13,
        color: '#E0F2FE',
        marginTop: 2,
    },
});
