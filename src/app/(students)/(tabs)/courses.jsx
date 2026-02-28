import CourseCard from '@/components/students/CourseCard';
import { MaterialIcon } from '@/components/ui/MaterialIcon';
import ScreenLayout from '@/components/ui/Screenlayout';
import { showToast } from '@/components/ui/Toast';
import { clearStatsError, getMySummary } from '@/redux/admin/globalStatsSlice';
import { clearCourseError, clearCourseMessage, getDepartmentCourses } from '@/redux/common/coursesSlice';
import { enrollStudent, getMyEnrollments, resetEnrollmentState } from '@/redux/common/enrollmentSlice';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, TextInput, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';



export default function courses() {
  const dispatch = useDispatch();
  const router = useRouter();
  // Redux State
  const { departmentCourses, loading: coursesLoading, message: coursesMessage, error: coursesError } = useSelector((state) => state.courses);
  const { enrollments, isLoading: enrollmentLoading, isSuccess: enrollmentSuccess, isError: enrollmentError, message: enrollmentMessage } = useSelector((state) => state.enrollment);
  const { user } = useSelector((state) => state.auth);
  const { summary, loading: summaryLoading, error: summaryError } = useSelector((state) => state.globalStats);
  // Local State
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('Catalog');
  const [refreshing, setRefreshing] = useState(false);

  // Initial Data Fetch
  const fetchAllData = async () => {
    await Promise.all([
      dispatch(getDepartmentCourses()),
      dispatch(getMyEnrollments()),
      dispatch(getMySummary())
    ]);
  };

  useEffect(() => {
    fetchAllData();
  }, [dispatch]);

  // Handle Feedback (Success/Error)
  useEffect(() => {
    if (coursesMessage) {
      showToast.success('Success', coursesMessage);
      dispatch(clearCourseMessage());
    }
    if (coursesError) {
      showToast.error('Error', coursesError);
      dispatch(clearCourseError());
    }
    if (summaryError) {
      showToast.error('Error', summaryError);
      dispatch(clearStatsError());
    }
  }, [coursesMessage, coursesError, summaryError, dispatch]);

  useEffect(() => {
    if (enrollmentSuccess && enrollmentMessage) {
      showToast.success('Enrolled', enrollmentMessage);
      dispatch(resetEnrollmentState());
      dispatch(getMyEnrollments()); // Refresh enrollments list
    }
    if (enrollmentError && enrollmentMessage) {
      showToast.error('Enrollment Failed', enrollmentMessage);
      dispatch(resetEnrollmentState());
    }
  }, [enrollmentSuccess, enrollmentError, enrollmentMessage, dispatch]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchAllData();
    setRefreshing(false);
  };

  const handleEnroll = (courseId) => {
    // Basic data required for enrollment according to service
    const enrollmentData = {
      courseId: courseId,
      studentUserId: user?.id,
      academicTermId: 1, // Defaulting to 1 for now, in a real app this would be state-driven
    };
    showToast.success('Enrolling', 'Enrolled successfully');
    dispatch(enrollStudent(enrollmentData));
  };

  // Filtering Logic
  const filteredData = (activeTab === 'Catalog' ? (departmentCourses || []) : (enrollments || [])).filter(item => {
    // item in enrollments might have a nested course object if following typical Prisma patterns
    const courseObj = item.course || item;
    const matchesSearch = (courseObj.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      courseObj.code?.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesSearch;
  });

  // Render for the 'Catalog' tab
  const renderCatalogItem = ({ item }) => {
    const isEnrolled = enrollments.some(e => (e.courseId == item.id) || (e.course?.id == item.id));

    return (
      <CourseCard
        title={item.title}
        description={item.description}
        code={item.code}
        credits={item.creditHours || item.credits}
        department={item.department}
        academicTerm={item.academicTerm}
        students={item.students}
        thumbnailUri={item.thumbnailUrl}
        onEnrollPress={() => !isEnrolled && handleEnroll(item.id)}
        enrollText={isEnrolled ? "Enrolled" : "+ Enroll"}
        isEnrolled={isEnrolled}
        dark={true}
      />
    );
  };

  // Render for the 'My Enrollments' tab
  const renderEnrollmentItem = ({ item }) => {
    const courseObj = item.course; // Enrollments always have a course object
    if (!courseObj) return null;

    return (
      <CourseCard
        title={courseObj.title}
        description={courseObj.description}
        code={courseObj.code}
        credits={courseObj.creditHours || courseObj.credits}
        onCoursePress={() => router.push({ pathname: '/CourseDetails', params: { courseId: courseObj.id } })}
        enrollText="View My Courses" // Specific text for enrolled courses
        isEnrolled={true}
        dark={true}
      />
    );
  };

  const isLoading = (coursesLoading || enrollmentLoading || summaryLoading) && !refreshing;

  return (
    <ScreenLayout contentPadding={false}>
      <View style={styles.container}>
        <View style={styles.header}>
          <View>
            <Text style={styles.portalText}>Student</Text>
            <Text style={styles.dashboardTitle}>Courses</Text>
          </View>
          <View style={{ flexDirection: 'row' }}>
            <Pressable onPress={() => router.push('/(students)/(tabs)/course-content')}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <MaterialIcon name="my-library-books" size={20} color="#94A3B8" />
                <Text style={{ fontSize: 12, color: "#94A3B8" }}>Course Content</Text>
              </View>
            </Pressable>
          </View>
        </View>
        <View style={styles.searchWrapper}>
          <View style={styles.searchContainer}>
            <MaterialIcon name="search" size={20} color="#94A3B8" />
            <TextInput
              style={styles.searchInput}
              placeholder="Find Courses"
              placeholderTextColor="#94A3B8"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>

        <View style={styles.tabsWrapper}>
          <View style={styles.tabsContainer}>
            <Pressable
              style={[styles.tab, activeTab === 'Catalog' && styles.activeTab]}
              onPress={() => setActiveTab('Catalog')}
            >
              <Text style={[styles.tabText, activeTab === 'Catalog' && styles.activeTabText]}>Catalog</Text>
            </Pressable>
            <Pressable
              style={[styles.tab, activeTab === 'My Enrollments' && styles.activeTab]}
              onPress={() => setActiveTab('My Enrollments')}
            >
              <Text style={[styles.tabText, activeTab === 'My Enrollments' && styles.activeTabText]}>My Enrollments</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            {activeTab === 'Catalog' ? 'Available Courses' : 'Your Enrolled Courses'}
          </Text>
          <View style={styles.departmentBadge}>
            <Text style={styles.departmentText}>{summary?.student?.department?.toUpperCase() || 'DEPARTMENT'}</Text>
          </View>
        </View>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#3B82F6" />
          </View>
        ) : (
          <FlatList
            data={filteredData}
            renderItem={activeTab === 'Catalog' ? renderCatalogItem : renderEnrollmentItem}
            keyExtractor={(item, index) => (item.id || index).toString()}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor="#3B82F6"
                colors={['#3B82F6']}
              />
            }
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>
                  {activeTab === 'Catalog' ? 'No courses available right now' : "You haven't enrolled in any courses yet"}
                </Text>
              </View>
            }
          />
        )}
      </View>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 20,
    marginBottom: 24,
  },
  portalText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#3B82F6',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  dashboardTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: '#F8FAFC',
    marginTop: -4,
  },
  searchWrapper: {
    paddingHorizontal: 20,
    marginTop: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 48,
    borderWidth: 1,
    borderColor: '#334155',
  },
  searchInput: {
    flex: 1,
    color: '#F8FAFC',
    fontSize: 15,
    marginLeft: 8,
  },
  tabsWrapper: {
    paddingHorizontal: 20,
    marginTop: 16,
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 4,
    borderWidth: 1,
    borderColor: '#334155',
  },
  tab: {
    flex: 1,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
  },
  activeTab: {
    backgroundColor: '#FFFFFF',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#94A3B8',
  },
  activeTabText: {
    color: '#0F172A',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 24,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  departmentBadge: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#3B82F6',
  },
  departmentText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#3B82F6',
    letterSpacing: 0.5,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
    gap: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingTop: 60,
    paddingHorizontal: 40,
  },
  emptyText: {
    color: '#94A3B8',
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
  },
});