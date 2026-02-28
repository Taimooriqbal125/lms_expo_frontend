import { QuickCard } from '@/components/admin/QuickCard'
import StatsCard from '@/components/common/StatsCard'
import Header from '@/components/students/Header'
import CustomAlert from '@/components/ui/CustomAlert'
import ScreenLayout from '@/components/ui/Screenlayout'
import { showToast } from '@/components/ui/Toast'
import UserListCard from '@/components/UserListCard'
import {
  clearStatsError,
  getGlobalStats,
  hydrateGlobalStats,
} from '@/redux/admin/globalStatsSlice'
import { logout } from '@/redux/auth/authSlice'
import { useRouter } from 'expo-router'
import { useCallback, useEffect, useState } from 'react'
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import { useDispatch, useSelector } from 'react-redux'

export default function index() {
  const dispatch = useDispatch()
  const router = useRouter()
  const { user } = useSelector((state) => state.auth)
  const { stats, loading, error, fromCache, isStale } = useSelector(
    (state) => state.globalStats
  )

  const [showLogoutAlert, setShowLogoutAlert] = useState(false)
  // Track whether we are offline (set when the "offline" error comes back)
  const [isOffline, setIsOffline] = useState(false)
  // Separate refresh state so the spinner only shows on first load (no data yet)
  const [isRefreshing, setIsRefreshing] = useState(false)

  // ── Step 1: hydrate from AsyncStorage instantly (no blank screen) ──
  // ── Step 2: then fire the real API call                           ──
  useEffect(() => {
    const bootstrap = async () => {
      await dispatch(hydrateGlobalStats())
      dispatch(getGlobalStats())
    }
    bootstrap()
  }, [dispatch])

  // ── Handle errors from the slice ──
  useEffect(() => {
    if (!error) return

    const msg = typeof error === 'string' ? error : ''

    // "offline" rejection → set offline flag, show gentle toast only once
    if (msg.toLowerCase().includes('offline') || msg.toLowerCase().includes('no internet')) {
      setIsOffline(true)
      // Don't show a disruptive toast; the inline banner is enough
      dispatch(clearStatsError())
      return
    }

    // Auth errors – let the auth flow handle it silently
    if (msg.toLowerCase().includes('not logged in') || msg.toLowerCase().includes('not loggedin')) {
      dispatch(clearStatsError())
      return
    }

    // All other real errors → toast + clear
    showToast.error('Error', msg || 'Something went wrong.')
    dispatch(clearStatsError())
  }, [error, dispatch])

  // When we get fresh data, clear the offline flag
  useEffect(() => {
    if (stats && !fromCache) {
      setIsOffline(false)
    }
  }, [stats, fromCache])

  // ── Pull-to-refresh ──
  const onRefresh = useCallback(async () => {
    setIsRefreshing(true)
    await dispatch(getGlobalStats())
    setIsRefreshing(false)
  }, [dispatch])

  const handlelogout = () => setShowLogoutAlert(true)

  const confirmLogout = async () => {
    setShowLogoutAlert(false)
    await dispatch(logout())
    showToast.success('Logged Out', 'Successfully logged out from your account')
    router.replace('/login')
  }

  const timeAgo = (dateString) => {
    if (!dateString) return ''
    const now = new Date()
    const then = new Date(dateString)
    const seconds = Math.floor((now - then) / 1000)
    if (seconds < 60) return 'Just now'
    const minutes = Math.floor(seconds / 60)
    if (minutes < 60) return `${minutes}m ago`
    const hours = Math.floor(minutes / 60)
    if (hours < 24) return `${hours}h ago`
    const days = Math.floor(hours / 24)
    return `${days}d ago`
  }

  // Show full-screen spinner only on very first load (no cached data yet)
  const showInitialSpinner = loading && !stats

  return (
    <ScreenLayout>
      <Header
        title="Good Morning,"
        subtitle={`Prof: ${user?.firstName + ' ' + user?.lastName || 'Instructor'}`}
        onPress={handlelogout}
      />

      {/* ── Offline banner ── */}
      {isOffline && (
        <View style={styles.offlineBanner}>
          <Text style={styles.bannerText}>📡 You're offline — showing cached data</Text>
        </View>
      )}

      {/* ── Stale-data banner (only when online but cache is old) ── */}
      {!isOffline && isStale && stats && (
        <View style={[styles.offlineBanner, styles.staleBanner]}>
          <Text style={styles.bannerText}>⚠️ Data may be outdated — pull down to refresh</Text>
        </View>
      )}

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            tintColor="#3B82F6"
            colors={['#3B82F6']}
          />
        }
      >
        {showInitialSpinner ? (
          <ActivityIndicator size="large" color="#3B82F6" style={{ marginTop: 20 }} />
        ) : (
          <View style={{ flexDirection: 'column', gap: 16 }}>
            <View style={{ flexDirection: 'row', gap: 16, flexWrap: 'wrap', width: '100%' }}>
              <StatsCard
                title="STUDENTS"
                value={stats?.stats?.totalStudents || 0}
                change="+8.2%"
                bgColor="#419103ff"
                bottomIndicators={[
                  { width: 80, height: 28, opacity: 0.3 },
                  { width: 70, height: 32, opacity: 0.6 },
                  { width: 80, height: 39, opacity: 0.7 },
                  { width: 70, height: 28, opacity: 0.4 },
                ]}
              />
            </View>
            <View style={{ flexDirection: 'row', gap: 16, flexWrap: 'wrap' }}>
              <StatsCard
                title="Societies"
                value={stats?.stats?.totalSocieties || 0}
                change="Active"
                bgColor="#ac1ca0ff"
                bottomIndicators={[
                  { width: 20, height: 18, opacity: 0.3 },
                  { width: 30, height: 28, opacity: 0.6 },
                  { width: 25, height: 18, opacity: 0.7 },
                  { width: 40, height: 16, opacity: 0.4 },
                ]}
              />
              <StatsCard
                title="Total Events"
                value={stats?.stats?.totalEvents || 0}
                change="Live"
                bgColor="#0f7cdcff"
                bottomIndicators={[
                  { width: 20, height: 18, opacity: 0.3 },
                  { width: 30, height: 28, opacity: 0.6 },
                  { width: 25, height: 18, opacity: 0.7 },
                  { width: 40, height: 16, opacity: 0.4 },
                ]}
              />
            </View>
          </View>
        )}

        <Text style={styles.text}>Quick Actions</Text>

        <View style={{ flexDirection: 'row', gap: 16, flexWrap: 'wrap' }}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.quickActionsContainer}
          >
            <QuickCard
              label="Create Course"
              handlePress={() => router.navigate('CreateCourse')}
              iconColor="#1E7AFF"
              accessibilityLabel="Create new course"
              iconName="book-outline"
            />
            <QuickCard
              label="Course Content"
              handlePress={() => router.navigate('CourseContent')}
              iconColor="#8B5CF6"
              accessibilityLabel="Manage content"
              iconName="easel-outline"
            />
            <QuickCard
              label="Enrollments"
              handlePress={() => router.navigate('CourseEnrollments')}
              iconColor="#F59E0B"
              accessibilityLabel="Manage enrollments"
              iconName="documents-outline"
            />
            <QuickCard
              label="Create Event"
              handlePress={() => router.navigate('CreateEvent')}
              iconColor="#10B981"
              accessibilityLabel="Create event"
              iconName="calendar-number-outline"
            />
          </ScrollView>
        </View>

        <View>
          <Text style={[styles.text, { marginTop: 24 }]}>Recent Users (Global)</Text>
          <View style={{ gap: 12, marginBottom: 20 }}>
            {stats?.recentUsers?.length > 0 ? (
              stats.recentUsers.map((item) => (
                <UserListCard
                  key={item.id}
                  name={`${item.firstName} ${item.lastName}`}
                  email={item.email}
                  timestamp={timeAgo(item.createdAt)}
                  accentColor={item.email.includes('student') ? '#10B981' : '#3B82F6'}
                  leftIcon={item.email.includes('student') ? 'person-add' : 'shield-checkmark'}
                />
              ))
            ) : (
              <Text style={styles.emptyText}>No recent activity found</Text>
            )}
          </View>
        </View>
      </ScrollView>

      <CustomAlert
        visible={showLogoutAlert}
        title="Logout Confirmation"
        message="Are you sure you want to logout? You will need to login again to access your dashboard."
        onCancel={() => setShowLogoutAlert(false)}
        onConfirm={confirmLogout}
        confirmText="Logout"
        confirmButtonColor="#EF4444"
      />
    </ScreenLayout>
  )
}

const styles = StyleSheet.create({
  quickActionsContainer: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 8,
  },
  text: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
    marginVertical: 8,
    marginTop: 20,
  },
  emptyText: {
    color: '#9CA3AF',
    textAlign: 'center',
    marginTop: 8,
  },
  offlineBanner: {
    backgroundColor: '#B45309',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginHorizontal: 16,
    marginBottom: 8,
  },
  staleBanner: {
    backgroundColor: '#92400E',
  },
  bannerText: {
    color: '#FEF3C7',
    fontSize: 13,
    fontWeight: '500',
    textAlign: 'center',
  },
})