import MemberCard from '@/components/admin/MemberCard';
import CustomAlert from '@/components/ui/CustomAlert';
import Header from '@/components/ui/Header';
import KeyboardAwareScreen from '@/components/ui/KeyboardAwareScreen';
import ScreenLayout from '@/components/ui/Screenlayout';
import { showToast } from '@/components/ui/Toast';
import UserListCard from '@/components/UserListCard';
import { getAllSocieties, getSocietyMembers, removeMemberFromSociety } from '@/redux/common/societySlice';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';

export default function SocietyMemberScreen({ isInstructor = false }) {
    const router = useRouter();
    const dispatch = useDispatch();

    const { societies, members, loading } = useSelector((state) => state.society);

    // Dynamic data source
    const societyList = societies;

    const [isSocietyDropdownOpen, setIsSocietyDropdownOpen] = useState(false);
    const [selectedSociety, setSelectedSociety] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");

    // Deletion state
    const [alertVisible, setAlertVisible] = useState(false);
    const [memberToRemove, setMemberToRemove] = useState(null);
    const [isRemoving, setIsRemoving] = useState(false);

    // Initial fetch of societies
    useEffect(() => {
        dispatch(getAllSocieties(isInstructor ? { inchargeUserId: 'me' } : {}));
    }, [dispatch, isInstructor]);

    // Set default selected society when societies are loaded
    useEffect(() => {
        if (societyList.length > 0 && !selectedSociety) {
            setSelectedSociety(societyList[0]);
        }
    }, [societyList, selectedSociety]);

    // Fetch members when selected society changes
    useEffect(() => {
        if (selectedSociety) {
            dispatch(getSocietyMembers(selectedSociety.id));
        }
    }, [selectedSociety, dispatch]);

    // Filter members
    const cabinetMembers = members
        .filter(m => m.position)
        .sort((a, b) => (a.position?.displayOrder || 99) - (b.position?.displayOrder || 99));

    const generalMembers = members
        .filter(m => !m.position)
        .filter(m => {
            const fullName = `${m.user.firstName} ${m.user.lastName}`.toLowerCase();
            const studentId = m.user.student?.agNo?.toLowerCase() || "";
            const query = searchQuery.toLowerCase();
            return fullName.includes(query) || studentId.includes(query);
        });

    const getRoleColor = (roleName) => {
        const name = roleName?.toLowerCase() || "";
        if (name.includes("president")) return "#F59E0B"; // Gold
        if (name.includes("vice")) return "#9CA3AF"; // Silver
        if (name.includes("secretary")) return "#D97706"; // Bronze
        return "#3B82F6"; // Blue default
    };

    const getCrownColor = (roleName) => {
        const name = roleName?.toLowerCase() || "";
        if (name.includes("vice")) return "#C0C0C0";
        if (name.includes("secretary")) return "#CD7F32";
        return "#FFD700";
    }

    const formatDate = (dateString) => {
        if (!dateString) return "";
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    const confirmRemoveMember = (member) => {
        setMemberToRemove(member);
        setAlertVisible(true);
    };

    const handleRemoveMember = async () => {
        if (!memberToRemove || !selectedSociety) return;

        setIsRemoving(true);
        try {
            await dispatch(removeMemberFromSociety({
                societyId: selectedSociety.id,
                userId: memberToRemove.userId
            })).unwrap();

            showToast.success("Success", "Member removed successfully");
            setAlertVisible(false);
            setMemberToRemove(null);
        } catch (error) {
            showToast.error("Error", error || "Failed to remove member");
        } finally {
            setIsRemoving(false);
        }
    };

    return (
        <ScreenLayout contentPadding={false}>
            <Header
                title="Society Members"
                subtitle="Manage members"
                iconName="people"
            />

            <KeyboardAwareScreen
                backgroundColor="#0F172A"
            >
                <View style={styles.scrollContent}>

                    {/* Active Society Section */}
                    <View style={styles.dropdownContainer}>
                        <Text style={styles.label}>ACTIVE SOCIETY</Text>
                        <Pressable
                            onPress={() => setIsSocietyDropdownOpen(!isSocietyDropdownOpen)}
                            style={styles.dropdown}
                            disabled={isInstructor && societyList.length === 1}
                        >
                            <Text style={styles.dropdownText}>
                                {selectedSociety ? selectedSociety.name : "Select Society"}
                            </Text>
                            {!(isInstructor && societyList.length === 1) && (
                                <Ionicons name={isSocietyDropdownOpen ? "chevron-up" : "chevron-down"} size={20} color="#94A3B8" />
                            )}
                        </Pressable>
                        {isSocietyDropdownOpen && (
                            <View style={styles.dropdownList}>
                                {societyList.map(s => (
                                    <Pressable
                                        key={s.id}
                                        onPress={() => { setSelectedSociety(s); setIsSocietyDropdownOpen(false); }}
                                        style={styles.dropdownItem}
                                    >
                                        <Text style={styles.dropdownItemText}>{s.name}</Text>
                                    </Pressable>
                                ))}
                            </View>
                        )}
                    </View>

                    {loading && !members.length ? (
                        <ActivityIndicator size="large" color="#3B82F6" style={{ marginTop: 20 }} />
                    ) : (
                        <>
                            {/* Cabinet Members Section */}
                            {cabinetMembers.length > 0 && (
                                <>
                                    <View style={styles.sectionHeader}>
                                        <Text style={styles.sectionTitle}>Cabinet Members</Text>
                                    </View>

                                    <ScrollView
                                        horizontal
                                        showsHorizontalScrollIndicator={false}
                                        contentContainerStyle={styles.cabinetContainer}
                                    >
                                        {cabinetMembers.map(m => (
                                            <MemberCard
                                                key={m.id}
                                                name={`${m.user.firstName} ${m.user.lastName}`}
                                                role={m.position.name}
                                                id={m.user.student?.agNo || `#${m.user.id}`}
                                                avatarUri={m.user.profileImageUrl}
                                                crownColor={getCrownColor(m.position.name)}
                                                roleColor={getRoleColor(m.position.name)}
                                                onRemove={() => confirmRemoveMember(m)}
                                            />
                                        ))}
                                    </ScrollView>
                                </>
                            )}

                            {/* General Members Section */}
                            <View style={styles.sectionHeader}>
                                <Text style={styles.sectionTitle}>General Members</Text>
                                <Text style={styles.countText}>{generalMembers.length} Total</Text>
                            </View>

                            {/* Search Bar */}
                            <View style={styles.searchBar}>
                                <Ionicons name="search" size={20} color="#94A3B8" />
                                <TextInput
                                    style={styles.searchInput}
                                    placeholder="Search by name or student ID..."
                                    placeholderTextColor="#94A3B8"
                                    value={searchQuery}
                                    onChangeText={setSearchQuery}
                                />
                            </View>

                            {/* General Members List */}
                            <View style={styles.generalListContainer}>
                                {generalMembers.length > 0 ? (
                                    generalMembers.map(m => (
                                        <UserListCard
                                            key={m.id}
                                            name={`${m.user.firstName} ${m.user.lastName}`}
                                            email={`${m.user.student?.agNo || 'No ID'}  •  Joined ${formatDate(m.createdAt || new Date())}`}
                                            avatarUri={m.user.profileImageUrl}
                                            iconName="trash-outline"
                                            iconColor="#EF4444"
                                            onIconPress={() => confirmRemoveMember(m)}
                                        />
                                    ))
                                ) : (
                                    <Text style={styles.emptyText}>No members found</Text>
                                )}
                            </View>
                        </>
                    )}

                </View>
            </KeyboardAwareScreen>

            <CustomAlert
                visible={alertVisible}
                title="Remove Member"
                message={`Are you sure you want to remove ${memberToRemove?.user?.firstName || 'this member'} from the society?`}
                onCancel={() => {
                    setAlertVisible(false);
                    setMemberToRemove(null);
                }}
                onConfirm={handleRemoveMember}
                confirmText={isRemoving ? "Removing..." : "Remove"}
                confirmButtonColor="#EF4444"
            />
        </ScreenLayout>
    )
}

const styles = StyleSheet.create({
    scrollContent: {
        padding: 16,
        paddingBottom: 40,
    },
    dropdownContainer: {
        marginBottom: 24,
        zIndex: 10,
    },
    label: {
        fontSize: 12,
        fontWeight: '600',
        color: '#94A3B8',
        marginBottom: 8,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    dropdown: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#1E293B',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 14,
        borderWidth: 1,
        borderColor: '#334155',
    },
    dropdownText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#F8FAFC',
    },
    dropdownList: {
        position: 'absolute',
        top: '100%',
        left: 0,
        right: 0,
        backgroundColor: '#1E293B',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#334155',
        marginTop: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
        elevation: 8,
        overflow: 'hidden',
    },
    dropdownItem: {
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#334155',
    },
    dropdownItemText: {
        fontSize: 15,
        color: '#F8FAFC',
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
        marginTop: 8,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#F8FAFC',
    },
    editRolesText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#3B82F6',
    },
    cabinetContainer: {
        gap: 16,
        paddingBottom: 24,
    },
    countText: {
        fontSize: 14,
        color: '#94A3B8',
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1E293B',
        borderRadius: 12,
        paddingHorizontal: 16,
        height: 48,
        borderWidth: 1,
        borderColor: '#334155',
        marginBottom: 16,
        gap: 12,
    },
    searchInput: {
        flex: 1,
        fontSize: 15,
        color: '#F8FAFC',
    },
    generalListContainer: {
        gap: 12,
    },
    emptyText: {
        color: '#94A3B8',
        textAlign: 'center',
        marginTop: 20,
        fontStyle: 'italic',
    }
});