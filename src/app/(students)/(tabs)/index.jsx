import ActivityCard from '@/components/students/ActivityCard';
import Header from '@/components/students/Header';
import ProfileCard from '@/components/students/ProfileCard';
import QuickLinkIcons from '@/components/students/QuickLinkIcons';
import SummaryCards from '@/components/students/SummaryCards';
import CustomAlert from '@/components/ui/CustomAlert';
import ScreenLayout from '@/components/ui/Screenlayout';
import { showToast } from '@/components/ui/Toast';
import { getMySummary } from '@/redux/admin/globalStatsSlice';
import { logout } from '@/redux/auth/authSlice';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';


export default function StudentDashboard() {
  const dispatch = useDispatch();
  const { summary, loading, error } = useSelector((state) => state.globalStats);
  const [refreshing, setRefreshing] = useState(false);
  const [isLogoutAlertVisible, setIsLogoutAlertVisible] = useState(false);

  useEffect(() => {
    dispatch(getMySummary());
  }, [dispatch]);

  const handleLogout = () => {
    setIsLogoutAlertVisible(true);
  };

  const confirmLogout = () => {
    setIsLogoutAlertVisible(false);
    dispatch(logout());
    showToast.success('Logged Out', 'You have been successfully signed out.');
  };
  const onRefresh = async () => {
    setRefreshing(true);
    await dispatch(getMySummary());
    setRefreshing(false);
  };

  // Helper to get initials or placeholder if needed
  const getInitials = (name) => {
    if (!name) return 'S';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  };

  const summaryData = summary || {};
  const academicStats = summaryData.stats || {
    coursesEnrolled: 0,
    societiesJoined: 0,
    totalCreditHours: 0
  };

  const studentInfo = summaryData.student || {};

  // Combine enrollments and memberships for "Recent Activity"
  const recentActivities = [
    ...(summaryData.enrollments || []).map(e => ({
      id: `enroll-${e.id}`,
      title: 'Course Enrolled',
      subtitle: `${e.course?.title} • ${e.status}`,
      icon: 'book',
      color: '#3B82F6',
      bgColor: 'rgba(59, 130, 246, 0.1)',
    })),
    ...(summaryData.memberships || []).map(m => ({
      id: `mem-${m.id}`,
      title: 'Joined Society',
      subtitle: `${m.society?.name} • ${m.position?.name}`,
      icon: 'people',
      color: '#10B981',
      bgColor: 'rgba(16, 185, 129, 0.1)',
      right: 'Active'
    }))
  ].sort((a, b) => b.id.localeCompare(a.id)).slice(0, 5);

  return (
    <ScreenLayout>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#3B82F6"
          />
        }
      >

        {/* Header Section */}
      <Header title="Dashboard" subtitle="Student Dashboard" onPress={handleLogout} />

        {loading && !refreshing ? (
          <View style={styles.loaderContainer}>
            <ActivityIndicator size="large" color="#3B82F6" />
          </View>
        ) : (
          <>
            {/* Profile Card */}
            <ProfileCard
              name={studentInfo.fullName || 'Loading...'}
              id={studentInfo.agNo || 'AG-0000-000'}
              programCode={studentInfo.program || 'N/A'}
              department={studentInfo.department || 'General'}
              avatarUri={studentInfo.profileImageUrl}
            />

            {/* Academic Summary */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Academic Summary</Text>
            </View>
            <View style={styles.summaryRow}>
              <SummaryCards value={academicStats.coursesEnrolled.toString()} label="Courses" />
              <SummaryCards value={academicStats.totalCreditHours.toString()} label="Credits" />
              <SummaryCards value={academicStats.societiesJoined.toString()} label="Societies" valueColor="#10B981" />
            </View>

            {/* Quick Links */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Quick Links</Text>
            </View>
            <View style={styles.quickLinksRow}>
              <QuickLinkIcons icon="book-outline" title="My Courses" ScreenName="/MyCourse" />
              <QuickLinkIcons icon="grid-outline" title="My Societies" ScreenName="/MySocieties" />
              <QuickLinkIcons icon="calendar-outline" title="Campus Events" ScreenName="/AllEvents" />
            </View>

            {/* Recent Activity */}
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionTitle}>Recent Activity</Text>
            </View>
            <View style={styles.activityList}>
              {recentActivities.length > 0 ? (
                recentActivities.map((activity) => (
                  <ActivityCard
                    key={activity.id}
                    title={activity.title}
                    subtitle={activity.subtitle}
                    iconName={activity.icon}
                    iconBgColor={activity.bgColor}
                    iconColor={activity.color}
                    rightContent={activity.right}
                  />
                ))
              ) : (
                <View style={styles.emptyActivity}>
                  <Text style={styles.emptyText}>No recent activity found.</Text>
                </View>
              )}
            </View>
          </>
        )}

      </ScrollView>

      <CustomAlert
        visible={isLogoutAlertVisible}
        title="Logout"
        message="Are you sure you want to logout? You will need to sign in again to access your portal."
        confirmText="Logout"
        confirmButtonColor="#EF4444"
        onCancel={() => setIsLogoutAlertVisible(false)}
        onConfirm={confirmLogout}
      />
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 30,
  },
  loaderContainer: {
    height: 300,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionHeader: {
    marginTop: 24,
    marginBottom: 16,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 28,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 12,
  },
  quickLinksRow: {
    flexDirection: 'row',
    backgroundColor: '#1E293B',
    borderRadius: 20,
    padding: 8,
    borderWidth: 1,
    borderColor: '#334155',
  },
  activityList: {
    marginTop: 4,
  },
  emptyActivity: {
    padding: 20,
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  emptyText: {
    color: '#94A3B8',
    fontSize: 14,
  }
});
