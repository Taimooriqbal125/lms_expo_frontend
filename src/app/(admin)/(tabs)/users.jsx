import CustomAlert from '@/components/ui/CustomAlert';
import ScreenLayout from '@/components/ui/Screenlayout';
import { showToast } from "@/components/ui/Toast";
import UserListCard from '@/components/UserListCard';
import { deleteInstructor, getAllInstructors } from '@/redux/admin/instructorSlice';
import { deleteStudent, getAllStudents } from '@/redux/admin/studentSlice';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';

export default function Users() {
  const router = useRouter();
  const dispatch = useDispatch();
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [isDeleteAlertVisible, setIsDeleteAlertVisible] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);

  const { students, loading: studentsLoading } = useSelector((state) => state.student);
  const { instructors, loading: instructorsLoading } = useSelector((state) => state.instructor);

  const loading = studentsLoading || instructorsLoading;

  useEffect(() => {
    dispatch(getAllStudents());
    dispatch(getAllInstructors());
  }, [dispatch]);

  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await Promise.all([
        dispatch(getAllStudents()).unwrap(),
        dispatch(getAllInstructors()).unwrap(),
      ]);
    } catch (error) {
      console.error("Refresh error:", error);
    } finally {
      setRefreshing(false);
    }
  };

  const tabs = ["All", "Students", "Instructors"];

  // Normalize and merge data
  const mergedUsers = useMemo(() => {
    const studentList = students.map(s => ({
      id: `s-${s.userId}`,
      originalId: s.userId,
      name: `${s.user.firstName} ${s.user.lastName}`,
      email: s.user.email,
      studentId: s.agNo,
      role: "STUDENT",
      roleBg: "#F1F5F9",
      roleText: "#64748B",
      avatarUri: s.user.profileImageUrl,
      program: s.program?.code,
      department: s.department?.code,
      type: 'student'
    }));

    const instructorList = instructors.map(i => {
      const isHod = !!i.isHod;
      return {
        id: `i-${i.id}`,
        originalId: i.id,
        name: `${i.firstName} ${i.lastName}`,
        email: i.email,
        employeeId: i.employeeNo,
        role: isHod ? "HOD" : "INSTRUCTOR",
        roleBg: isHod ? "#DBEAFE" : "#F1F5F9",
        roleText: isHod ? "#3B82F6" : "#64748B",
        avatarUri: i.profileImageUrl,
        department: i.department?.code,
        isHod: !!i.isHod, // Keep track of HOD status
        type: 'instructor'
      };
    });

    return [...studentList, ...instructorList];
  }, [students, instructors]);

  const filteredUsers = mergedUsers.filter(user => {
    // Tab Filter
    if (activeTab === "Students" && user.type !== 'student') return false;
    if (activeTab === "Instructors" && user.type !== 'instructor') return false;

    // Search Filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const matchesName = user.name.toLowerCase().includes(query);
      const matchesEmail = user.email.toLowerCase().includes(query);
      const matchesId = user.studentId?.toLowerCase().includes(query) || user.employeeId?.toLowerCase().includes(query);
      return matchesName || matchesEmail || matchesId;
    }

    return true;
  });

  const handleDeletePress = (user) => {
    setUserToDelete(user);
    setIsDeleteAlertVisible(true);
  };

  const confirmDelete = async () => {
    if (!userToDelete) return;

    try {
      if (userToDelete.type === 'student') {
        await dispatch(deleteStudent(userToDelete.originalId)).unwrap();
      } else if (userToDelete.type === 'instructor') {
        await dispatch(deleteInstructor(userToDelete.originalId)).unwrap();
      }
      showToast.success("Success", "User deleted successfully");
      setIsDeleteAlertVisible(false);
      setUserToDelete(null);
    } catch (error) {
      // Handled globally
      setIsDeleteAlertVisible(false);
      setUserToDelete(null);
    }
  };

  const cancelDelete = () => {
    setIsDeleteAlertVisible(false);
    setUserToDelete(null);
  };

  return (
    <ScreenLayout bgColor="#0F172A" contentPadding={false}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <Pressable onPress={() => router.back()} style={styles.iconButton}>
          <Ionicons name="chevron-back" size={24} color="#F8FAFC" />
        </Pressable>
        <Text style={styles.headerTitle}>User Management</Text>
        <Pressable style={styles.iconButton}>
          <Ionicons name="ellipsis-horizontal" size={24} color="#F8FAFC" />
        </Pressable>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color="#94A3B8" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by name, email, or ID..."
            placeholderTextColor="#94A3B8"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        {tabs.map(tab => (
          <Pressable
            key={tab}
            style={[styles.tab, activeTab === tab && styles.activeTab]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>{tab}</Text>
          </Pressable>
        ))}
      </View>

      {/* User List */}
      {loading && !mergedUsers.length ? (
        <ActivityIndicator size="large" color="#3B82F6" style={{ marginTop: 20 }} />
      ) : (
        <FlatList
          data={filteredUsers}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#3B82F6"
              colors={["#3B82F6"]}
            />
          }
          renderItem={({ item }) => (
            <View style={styles.cardWrapper}>
              <UserListCard
                name={item.name}
                email={item.type === 'student' ? `${item.studentId} • ${item.program || ''}` : `${item.employeeId} • ${item.department || ''}`}
                role={item.role}
                roleBgColor={item.roleBg}
                roleTextColor={item.roleText}
                avatarUri={item.avatarUri}
                onIconPress={() => handleDeletePress(item)}
                theme="dark"
                iconName="trash"
              />
            </View>
          )}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No users found</Text>
          }
        />
      )}
      <CustomAlert
        visible={isDeleteAlertVisible}
        title={userToDelete?.type === 'instructor' ? "⚠️ CAUTION: Delete Instructor" : "Delete User"}
        message={
          userToDelete?.type === 'instructor'
            ? `You are about to delete instructor ${userToDelete?.name}.\n\nIMPORTANT: If this instructor is currently assigned to any courses or acting as an HOD, the deletion will fail. Please remove them from all courses and department roles first.`
            : `Are you sure you want to delete ${userToDelete?.name}? This action cannot be undone.`
        }
        onCancel={cancelDelete}
        onConfirm={confirmDelete}
        confirmText="Delete"
        confirmButtonColor="#EF4444"
      />
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 16,
    backgroundColor: '#0F172A',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  iconButton: {
    padding: 4,
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 48,
    gap: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#F8FAFC',
  },
  tabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 8,
  },
  tab: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20, // Pill shape
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#334155',
  },
  activeTab: {
    backgroundColor: '#3B82F6',
    borderColor: '#3B82F6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 3,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#94A3B8',
  },
  activeTabText: {
    color: '#FFFFFF',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 20,
    gap: 12,
  },
  cardWrapper: {
    marginBottom: 0,
  },
  emptyText: {
    color: '#94A3B8',
    textAlign: 'center',
    marginTop: 20,
    fontStyle: 'italic',
  }
});