import DepartmentCard from "@/components/admin/DepartmentCard";
import AdminHeader from "@/components/common/AdminHeader";
import SearchBar from "@/components/common/SearchBar";
import AdminSocietyButton from "@/components/ui/AdminSocietyButton";
import CustomAlert from "@/components/ui/CustomAlert";
import KeyboardAwareScreen from "@/components/ui/KeyboardAwareScreen";
import ScreenLayout from "@/components/ui/Screenlayout";
import { showToast } from "@/components/ui/Toast";
import { getAllDepartments } from "@/redux/admin/departmentSlice";
import { deleteProgram } from "@/redux/admin/programSlice";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { FlatList, Image, Modal, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useDispatch, useSelector } from "react-redux";


export default function department() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { departments, loading } = useSelector((state) => state.department);

  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");

  // HOD Modal State
  const [isHODModalVisible, setIsHODModalVisible] = useState(false);
  const [selectedHOD, setSelectedHOD] = useState(null);

  // Program Deletion State
  const [isProgramDeleteAlertVisible, setIsProgramDeleteAlertVisible] = useState(false);
  const [programToDelete, setProgramToDelete] = useState(null);

  useEffect(() => {
    dispatch(getAllDepartments());
  }, [dispatch]);

  const onRefresh = () => {
    dispatch(getAllDepartments());
  };

  const handleHODPress = (hodData) => {
    setSelectedHOD(hodData);
    setIsHODModalVisible(true);
  };

  const filters = [
    { id: "all", label: "All" },
    { id: "engineering", label: "Engineering" },
    { id: "science", label: "Science" },
    { id: "arts", label: "Arts" },
  ];

  const filteredDepartments = (departments || []).filter(dept => {
    const name = dept.name || "";
    const code = dept.code || "";

    const matchesSearch =
      name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      code.toLowerCase().includes(searchQuery.toLowerCase());

    if (activeFilter === "All") return matchesSearch;

    return matchesSearch && name.toLowerCase().includes(activeFilter.toLowerCase());
  });

  const renderHODModal = () => (
    <Modal
      animationType="slide"
      transparent={true}
      visible={isHODModalVisible}
      onRequestClose={() => setIsHODModalVisible(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>HOD Details</Text>
            <TouchableOpacity onPress={() => setIsHODModalVisible(false)}>
              <Ionicons name="close" size={24} color="#F8FAFC" />
            </TouchableOpacity>
          </View>

          {selectedHOD && (
            <View style={styles.hodDetailContainer}>
              <View style={styles.hodAvatarContainer}>
                {selectedHOD?.profileImageUrl ? (
                  <Image
                    source={{ uri: selectedHOD.profileImageUrl }}
                    style={styles.hodAvatar}
                  />
                ) : (
                  <Ionicons name="person-circle" size={80} color="#3B82F6" />
                )}
              </View>

              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Full Name</Text>
                <Text style={styles.detailValue}>
                  {selectedHOD ? `${selectedHOD.firstName} ${selectedHOD.lastName}` : "Not Available"}
                </Text>
              </View>

              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Email Address</Text>
                <Text style={styles.detailValue}>{selectedHOD?.email || "N/A"}</Text>
              </View>

              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Role</Text>
                <Text style={styles.detailValue}>Head of Department</Text>
              </View>

              <TouchableOpacity
                style={styles.closeModalButton}
                onPress={() => setIsHODModalVisible(false)}
              >
                <Text style={styles.closeModalButtonText}>Close Profile</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );

  const handleProgramDelete = (progId) => {
    setProgramToDelete(progId);
    setIsProgramDeleteAlertVisible(true);
  };

  const confirmProgramDelete = async () => {
    if (programToDelete) {
      try {
        await dispatch(deleteProgram(programToDelete)).unwrap();
        showToast.success("Success", "Program deleted successfully");
        dispatch(getAllDepartments()); // Refresh list to reflect changes
        setProgramToDelete(null);
        setIsProgramDeleteAlertVisible(false);
      } catch (error) {
        // Error is handled globally by ErrorHandler via Redux
        setProgramToDelete(null);
        setIsProgramDeleteAlertVisible(false);
      }
    }
  };

  const cancelProgramDelete = () => {
    setProgramToDelete(null);
    setIsProgramDeleteAlertVisible(false);
  };

  return (
    <ScreenLayout contentPadding={false}>
      <KeyboardAwareScreen
        backgroundColor="#0F172A"
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={onRefresh}
            tintColor="#3B82F6"
            colors={["#3B82F6"]}
          />
        }
      >
        {/* Search Header */}
        <View style={styles.headerContainer}>
          <AdminHeader
            title="Departments"
            showAdd={true}
            onAddPress={() => router.push("/CreateDepartment")}
          />
          <View style={{}}>
              <AdminSocietyButton
            title="Assign Instructor"
            subtitle="Manage and Assign Instructor to the Courses"
            iconName="event"
            onPress={() => router.push("/AssignCourse")}
          />
          </View>
          <View style={styles.searchBar}>

            <SearchBar
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search departments or HODs"
            />
          </View>
        

          {/* Filter Chips */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.filtersContainer}
            contentContainerStyle={styles.filtersContent}
          >
            {filters.map((filter) => (
              <Pressable
                key={filter.id}
                onPress={() => setActiveFilter(filter.label)}
                style={[
                  styles.filterChip,
                  activeFilter === filter.label && styles.activeFilterChip
                ]}
              >
                <Text style={[
                  styles.filterText,
                  activeFilter === filter.label && styles.activeFilterText
                ]}>
                  {filter.label}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {/* Department List */}

        <FlatList
          data={filteredDepartments}
          renderItem={({ item }) => (
            <DepartmentCard
              departmentName={item.name}
              departmentCode={item.code}
              hodName={item.hod
                ? `${item.hod.firstName} ${item.hod.lastName}`
                : `ID: ${item.hodUserId || "Not Assigned"}`
              }
              programs={item.programs?.map(p => ({
                id: p.id,
                title: p.name,
                level: "Degree",
                duration: `${p.durationYears} Years`
              })) || []}
              onHODPress={() => handleHODPress(item.hod)}
              onPress={() => router.push(`(admin)/CreateDepartment?id=${item.id}`)}
              onProgramPress={(prog) => router.push(`(admin)/CreateProgram?id=${prog.id}`)}
              onProgramDeletePress={(progId) => handleProgramDelete(progId)}
              status={item.status}
            />
          )}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContent}
          scrollEnabled={false} // Since KeyboardAwareScreen handles scrolling
          ListEmptyComponent={
            !loading && (
              <View style={styles.emptyContainer}>
                <Ionicons name="search-outline" size={60} color="#94A3B8" />
                <Text style={styles.emptyText}>No departments found</Text>
                <Text style={styles.emptySubText}>Try adjusting your search or filters</Text>
              </View>
            )
          }
        />
        {renderHODModal()}
        <CustomAlert
          visible={isProgramDeleteAlertVisible}
          title="Delete Program"
          message="Are you sure you want to delete this program? This action cannot be undone."
          onCancel={cancelProgramDelete}
          onConfirm={confirmProgramDelete}
          confirmText="Delete"
          confirmButtonColor="#EF4444"
        />
      </KeyboardAwareScreen>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 20,
    backgroundColor: "#0F172A",
  },
  addButton: {
    backgroundColor: '#3B82F6',
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitleContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  mainTitle: {
    fontSize: 28,
    fontWeight: "700",
    color: "#F8FAFC",
    textAlign: "flex-start",
    marginBottom: 20,
  },
  searchBar: {
    marginBlock:10
  },
  filtersContainer: {
    flexDirection: 'row',
  },
  filtersContent: {
    paddingRight: 16,
    gap: 8,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2C2C2E',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderColor: '#2C2C2E',
    borderWidth: 1,
  },
  activeFilterChip: {
    backgroundColor: '#3B82F6',
  },
  filterText: {
    fontSize: 14,
    fontWeight: '500',
    color: 'white',
  },
  activeFilterText: {
    color: '#FFF',
  },
  listContent: {
    paddingBottom: 20,
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: 60,
    paddingHorizontal: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#94A3B8',
    marginTop: 16,
  },
  emptySubText: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 8,
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#2C2C2E',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    minHeight: '50%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: 'white',
  },
  hodDetailContainer: {
    alignItems: 'center',
  },
  hodAvatarContainer: {
    marginBottom: 20,
    width: 80,
    height: 80,
    borderRadius: 40,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  hodAvatar: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  detailItem: {
    width: '100%',
    marginBottom: 16,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  detailLabel: {
    fontSize: 12,
    color: 'white',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  closeModalButton: {
    backgroundColor: '#3B82F6',
    width: '100%',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 24,
  },
  closeModalButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
