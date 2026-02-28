import { useCallback, useEffect, useState } from 'react'
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import { useDispatch, useSelector } from 'react-redux'

import AdminHeader from '@/components/common/AdminHeader'
import SearchBar from '@/components/common/SearchBar'
import CourseCard from '@/components/students/CourseCard'
import AdminSocietyButton from '@/components/ui/AdminSocietyButton'
import ScreenLayout from '@/components/ui/Screenlayout'
import { showToast } from '@/components/ui/Toast'
import {
  clearCourseError,
  getInstructorCourses,
  hydrateInstructorCourses,
} from '@/redux/common/coursesSlice'
import { useFocusEffect, useRouter } from 'expo-router'

export default function courses() {
  const dispatch = useDispatch()
  const router = useRouter()
  const { instructorCourses, loading, error, fromCache, isStale } = useSelector(
    (state) => state.courses
  )
  const [searchQuery, setSearchQuery] = useState('')
  const [isOffline, setIsOffline] = useState(false)
  const [isRefreshing, setIsRefreshing] = useState(false)

  // ── Step 1: Hydrate from cache ONCE on mount (prevents blank screen) ──
  useEffect(() => {
    dispatch(hydrateInstructorCourses())
  }, [dispatch])

  // ── Step 2: Fetch from API every time the tab comes into focus ──
  useFocusEffect(
    useCallback(() => {
      dispatch(getInstructorCourses())
    }, [dispatch])
  )

  // ── Handle errors from the slice ──
  useEffect(() => {
    if (!error) return

    const msg = typeof error === 'string' ? error : ''

    if (msg.toLowerCase().includes('offline') || msg.toLowerCase().includes('no internet')) {
      setIsOffline(true)
      dispatch(clearCourseError())
      return
    }

    if (
      msg.toLowerCase().includes('not logged in') ||
      msg.toLowerCase().includes('not loggedin')
    ) {
      dispatch(clearCourseError())
      return
    }

    showToast.error('Error', msg || 'Something went wrong.')
    dispatch(clearCourseError())
  }, [error, dispatch])

  // ── Clear offline flag when a fresh API response arrives ──
  // Use !fromCache alone: works even when the instructor has 0 courses.
  useEffect(() => {
    if (!fromCache) {
      setIsOffline(false)
    }
  }, [fromCache])

  // ── Pull-to-refresh ──
  const onRefresh = useCallback(async () => {
    setIsRefreshing(true)
    await dispatch(getInstructorCourses())
    setIsRefreshing(false)
  }, [dispatch])

  const filteredCourses = (instructorCourses || []).filter((course) => {
    const query = searchQuery.toLowerCase()
    return (
      course.title?.toLowerCase().includes(query) ||
      course.code?.toLowerCase().includes(query)
    )
  })

  const renderCourseItem = ({ item }) => (
    <View style={styles.cardWrapper}>
      <CourseCard
        title={item.title}
        description={item.description}
        code={item.code}
        credits={item.creditHours}
        department={item.department}
        academicTerm={item.academicTerm}
        enrollText="Manage"
        onCoursePress={() => {
          router.push({
            pathname: '/(instructor)/(tabs)/create',
            params: { id: item.id },
          })
        }}
        dark={true}
      />
    </View>
  )

  // Full-screen spinner only when there is genuinely no data yet
  const showInitialSpinner = loading && instructorCourses.length === 0

  return (
    <ScreenLayout contentPadding={false}>
      <View style={styles.headerContainer}>
        <AdminHeader title="My Courses" showAdd={false} />
        <SearchBar
          placeholder="Search courses"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        <AdminSocietyButton
          title="Course Content"
          subtitle="Manage and Add Course Content"
          iconName="assignment"
          onPress={() => router.push('/CourseContent')}
        />
        <AdminSocietyButton
          title="Course Enrollments"
          subtitle="Manage and Add Course Enrollments"
          iconName="assignment-ind"
          onPress={() => router.push('/CourseEnrollments')}
        />
      </View>

      {/* ── Offline banner ── */}
      {isOffline && (
        <View style={styles.offlineBanner}>
          <Text style={styles.bannerText}>📡 You're offline — showing cached courses</Text>
        </View>
      )}

      {/* ── Stale-data banner (online but TTL exceeded) ── */}
      {!isOffline && isStale && instructorCourses.length > 0 && (
        <View style={[styles.offlineBanner, styles.staleBanner]}>
          <Text style={styles.bannerText}>⚠️ Data may be outdated — pull down to refresh</Text>
        </View>
      )}

      {showInitialSpinner ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#3B82F6" />
        </View>
      ) : (
        <FlatList
          data={filteredCourses}
          renderItem={renderCourseItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={onRefresh}
              tintColor="#3B82F6"
              colors={['#3B82F6']}
            />
          }
          ListEmptyComponent={
            <View style={styles.centerContainer}>
              <Text style={styles.emptyText}>
                {searchQuery ? 'No matching courses found' : 'No courses assigned yet'}
              </Text>
            </View>
          }
        />
      )}
    </ScreenLayout>
  )
}

const styles = StyleSheet.create({
  headerContainer: {
    paddingHorizontal: 16,
    paddingTop: 8,
    backgroundColor: '#0F172A',
  },
  listContent: {
    padding: 16,
    paddingBottom: 40,
    gap: 16,
  },
  cardWrapper: {
    marginBottom: 4,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 100,
  },
  emptyText: {
    color: '#94A3B8',
    fontSize: 16,
    textAlign: 'center',
  },
  offlineBanner: {
    backgroundColor: '#B45309',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginHorizontal: 16,
    marginVertical: 6,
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