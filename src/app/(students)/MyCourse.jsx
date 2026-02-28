import CourseCard from '@/components/students/CourseCard';
import { MaterialIcon } from '@/components/ui/MaterialIcon';
import ScreenLayout from '@/components/ui/Screenlayout';
import { showToast } from '@/components/ui/Toast';
import { getMyEnrollments, resetEnrollmentState } from '@/redux/common/enrollmentSlice';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, TextInput, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';

export default function MyCourse() {
  const dispatch = useDispatch();
  const { enrollments, isLoading, isError, message } = useSelector((state) => state.enrollment);

  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    dispatch(getMyEnrollments());
  }, [dispatch]);

  useEffect(() => {
    if (isError && message) {
      showToast.error('Error', message);
      dispatch(resetEnrollmentState());
    }
  }, [isError, message, dispatch]);

  const onRefresh = async () => {
    setRefreshing(true);
    await dispatch(getMyEnrollments());
    setRefreshing(false);
  };

  // Filter primarily by Course Code as requested
  const filteredEnrollments = (enrollments || []).filter(item => {
    const courseObj = item.course || item;
    const matchesCode = (courseObj.code?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      courseObj.title?.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCode;
  });

  const renderItem = ({ item }) => {
    const courseObj = item.course || item;
    return (
      <CourseCard
        title={courseObj.title}
        description={courseObj.description}
        code={courseObj.code}
        credits={courseObj.credits}
        thumbnailUri={courseObj.thumbnailUrl}
        isEnrolled={true}
        enrollText="Enrolled"
        dark={true}
        onEnrollPress={() => { }}
      />
    );
  };

  return (
    <ScreenLayout contentPadding={false}>
      <View style={styles.container}>
        {/* Custom Header matching Courses screen style */}
        <View style={styles.header}>
          <View>
            <Text style={styles.portalText}>Student</Text>
            <Text style={styles.dashboardTitle}>My Courses</Text>
          </View>
        </View>

        {/* Search Bar focused on Code filtering */}
        <View style={styles.searchWrapper}>
          <View style={styles.searchContainer}>
            <MaterialIcon name="search" size={20} color="#94A3B8" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search by Course Code"
              placeholderTextColor="#94A3B8"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Registered Courses</Text>
          <View style={styles.countBadge}>
            <Text style={styles.countText}>{enrollments?.length || 0} Total</Text>
          </View>
        </View>

        {isLoading && !refreshing ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#3B82F6" />
          </View>
        ) : (
          <FlatList
            data={filteredEnrollments}
            renderItem={renderItem}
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
                  {searchQuery ? 'No courses match your search code' : "You haven't enrolled in any courses yet"}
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
    marginBottom: 10,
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
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 14,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  countBadge: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#3B82F6',
  },
  countText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#3B82F6',
    letterSpacing: 0.5,
  },
  listContent: {
    paddingHorizontal: 14,
    paddingBottom: 40,
    gap: 12,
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