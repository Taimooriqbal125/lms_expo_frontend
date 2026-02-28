import EventCard from '@/components/admin/EventCard';
import SocietyCards from '@/components/students/SocietyCards';
import CustomAlert from '@/components/ui/CustomAlert';
import ScreenLayout from '@/components/ui/Screenlayout';
import { showToast } from '@/components/ui/Toast';
import { clearSocietyErrors, clearSocietyMessage, getAllEvents, getAllSocieties, getMyJoinedSocieties, joinSociety, leaveSociety } from '@/redux/common/societySlice';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';

const categories = ['All', 'My Societies', 'Popular', 'Active'];

// Helper to format date for EventCard (e.g., "2024-10-15T00:00:00.000Z" -> "Oct 15")
const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

export default function societies() {
  const router = useRouter();
  const dispatch = useDispatch();

  const { societies = [], events = [], myJoinedSocieties = [], loading, message, error } = useSelector((state) => state.society || {});
  const { user } = useSelector((state) => state.auth);

  const [activeCategory, setActiveCategory] = useState('All');
  const [refreshing, setRefreshing] = useState(false);
  const [confirmLeaveVisible, setConfirmLeaveVisible] = useState(false);
  const [pendingLeaveId, setPendingLeaveId] = useState(null);

  const fetchAllData = async () => {
    await Promise.all([
      dispatch(getAllSocieties()),
      dispatch(getAllEvents()),
      dispatch(getMyJoinedSocieties())
    ]);
  };

  useEffect(() => {
    fetchAllData();
  }, [dispatch]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchAllData();
    setRefreshing(false);
  };

  useEffect(() => {
    if (message) {
      showToast.success('Success', message);
      dispatch(clearSocietyMessage());
      dispatch(getMyJoinedSocieties()); // Refresh memberships
    }
    if (error) {
      showToast.error('Error', error);
      dispatch(clearSocietyErrors());
    }
  }, [message, error, dispatch]);

  const handleJoin = (societyId) => {
    dispatch(joinSociety(societyId));
  };

  const handleLeave = (societyId) => {
    setPendingLeaveId(societyId);
    setConfirmLeaveVisible(true);
  };

  const confirmLeave = () => {
    if (pendingLeaveId) {
      dispatch(leaveSociety(pendingLeaveId));
      setConfirmLeaveVisible(false);
      setPendingLeaveId(null);
    }
  };

  // Filtering Logic
  const filteredSocieties = societies.filter((society) => {
    if (activeCategory === 'All') return society.isActive;

    // "My Societies" — check if society.id exists in the memberships list
    if (activeCategory === 'My Societies') {
      return society.isActive && myJoinedSocieties.some(m => m.societyId === society.id);
    }

    // Popular: Societies with more than 5 members (adjust threshold as needed)
    if (activeCategory === 'Popular') {
      return society.isActive && (society._count?.members >= 5 || society.members?.length >= 5);
    }

    // Active: Societies with at least one event
    if (activeCategory === 'Active') {
      return society.isActive && (society._count?.events > 0);
    }

    return society.isActive;
  });

  if (loading && societies.length === 0) {
    return (
      <ScreenLayout contentPadding={false}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3B82F6" />
        </View>
      </ScreenLayout>
    );
  }

  return (
    <ScreenLayout contentPadding={false}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        style={styles.container}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#3B82F6"
            colors={['#3B82F6']}
          />
        }
      >
        {/* Header Section */}
        <View style={styles.header}>
          <View>
            <Text style={styles.portalText}>SOCIETIES</Text>
            <Text style={styles.dashboardTitle}>Campus Life</Text>
          </View>

        </View>

        {/* Categories Bar */}
        <View style={styles.categoriesWrapper}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesContent}
          >
            {categories.map((cat) => (
              <Pressable
                key={cat}
                onPress={() => setActiveCategory(cat)}
                style={[
                  styles.categoryPill,
                  activeCategory === cat && styles.activeCategoryPill
                ]}
              >
                <Text style={[
                  styles.categoryText,
                  activeCategory === cat && styles.activeCategoryText
                ]}>
                  {cat}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {/* Upcoming Events Section */}
        {events && events.length > 0 && (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Upcoming Events</Text>
              <Pressable onPress={() => router.push('/AllEvents')}>
                <Text style={styles.seeAllText}>See all</Text>
              </Pressable>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.eventsScroll}
              contentContainerStyle={styles.eventsContent}
            >
              {events.map((event) => (
                <EventCard
                  key={event.id}
                  title={event.title}
                  date={formatDate(event.eventDate)}
                  time={event.eventTime}
                  tag={event.society?.name || 'Social'}
                  image={event.posterUrl}
                  variant="overlay"
                />
              ))}
            </ScrollView>
          </>
        )}

        {/* Browse Societies Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Browse Societies</Text>
        </View>

        <View style={styles.societiesGrid}>
          {filteredSocieties.length > 0 ? (
            filteredSocieties.map((society) => {
              // Check membership: Does this society's ID exist in myJoinedSocieties?
              const isJoined = myJoinedSocieties.some(m => m.societyId === society.id);

              return (
                <SocietyCards
                  key={society.id}
                  title={society.name}
                  description={society.description}
                  imageUri={society.logoUrl}
                  isMember={isJoined}
                  onActionPress={() => !isJoined && handleJoin(society.id)}
                  onLeavePress={() => isJoined && handleLeave(society.id)}
                  onPress={() => router.push({
                    pathname: '/SocietyDetail',
                    params: { id: society.id }
                  })}
                />
              );
            })
          ) : (
            <View style={styles.emptyContainer}>
              <Ionicons name="information-circle-outline" size={48} color="#94A3B8" />
              <Text style={styles.emptyText}>No societies found</Text>
            </View>
          )}
        </View>

        {/* Extra spacing at bottom for tab bar */}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Confirmation Alert */}
      <CustomAlert
        visible={confirmLeaveVisible}
        title="Leave Society"
        message="Are you sure you want to leave this society? You will lose any membership privileges."
        confirmText="Leave"
        confirmButtonColor="#EF4444"
        onConfirm={confirmLeave}
        onCancel={() => {
          setConfirmLeaveVisible(false);
          setPendingLeaveId(null);
        }}
      />
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#1E293B',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  badge: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EF4444',
    borderWidth: 1.5,
    borderColor: '#0F172A',
  },
  categoriesWrapper: {
    paddingBottom: 16,
  },
  categoriesContent: {
    paddingHorizontal: 20,
    gap: 8,
  },
  categoryPill: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
  },
  activeCategoryPill: {
    backgroundColor: '#3B82F6',
    borderColor: '#3B82F6',
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#94A3B8',
  },
  activeCategoryText: {
    color: '#F8FAFC',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 24,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#3B82F6',
  },
  eventsScroll: {
    paddingLeft: 20,
  },
  eventsContent: {
    paddingRight: 40,
    gap: 16,
  },
  societiesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 20,
    justifyContent: 'space-between',
  },
  emptyContainer: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    color: '#94A3B8',
    marginTop: 12,
    fontSize: 16,
  },
});