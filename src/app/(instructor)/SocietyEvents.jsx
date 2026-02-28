import EventCard from '@/components/admin/EventCard'
import CustomAlert from '@/components/ui/CustomAlert'
import Header from '@/components/ui/Header'
import KeyboardAwareScreen from '@/components/ui/KeyboardAwareScreen'
import ScreenLayout from '@/components/ui/Screenlayout'
import { showToast } from '@/components/ui/Toast'
import { deleteEvent, getAllSocieties, getEventsBySociety } from '@/redux/common/societySlice'
import { Ionicons } from '@expo/vector-icons'
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router'
import { useCallback, useState } from 'react'
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, TextInput, View } from 'react-native'
import { useDispatch, useSelector } from 'react-redux'

export default function SocietyEventsScreen({ isInstructor = true }) {
  const router = useRouter();
  const { societyId } = useLocalSearchParams();
  const dispatch = useDispatch();
  const { events, societies, loading } = useSelector((state) => state.society);

  const [searchQuery, setSearchQuery] = useState("");
  const [isDeleteAlertVisible, setIsDeleteAlertVisible] = useState(false);
  const [eventToDelete, setEventToDelete] = useState(null);

  useFocusEffect(
    useCallback(() => {
      if (societyId) {
        dispatch(getEventsBySociety(societyId));
      } else {
        // If no ID passed, we still need societies to show correctly (for tags etc.)
        dispatch(getAllSocieties(isInstructor ? { inchargeUserId: 'me' } : {}));
      }
    }, [dispatch, societyId])
  );

  const onRefresh = () => {
    if (societyId) {
      dispatch(getEventsBySociety(societyId));
    } else {
      dispatch(getAllSocieties(isInstructor ? { inchargeUserId: 'me' } : {}));
    }
  };

  const filteredEvents = (events || []).filter(event => {
    return event.title?.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const currentSocietyName = societies?.find(s => s.id == (societyId || events[0]?.societyId))?.name || 'Society Event';

  const handleDeletePress = (eventId) => {
    setEventToDelete(eventId);
    setIsDeleteAlertVisible(true);
  };

  const confirmDelete = () => {
    if (eventToDelete) {
      dispatch(deleteEvent(eventToDelete))
        .unwrap()
        .then(() => {
          showToast.success('Success', 'Event deleted successfully');
          setIsDeleteAlertVisible(false);
          setEventToDelete(null);
        })
        .catch((error) => {
          showToast.error('Error', error || 'Failed to delete event');
          setIsDeleteAlertVisible(false);
          setEventToDelete(null);
        });
    }
  };

  const cancelDelete = () => {
    setIsDeleteAlertVisible(false);
    setEventToDelete(null);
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
        {/* Header */}
        <Header title="Society Events" />
        {!isInstructor && (
          <View style={{ paddingHorizontal: 16, paddingBottom: 10, alignItems: 'flex-end' }}>
            <Pressable onPress={() => router.push("(admin)/CreateEvent")}>
              <Text style={{ color: '#007AFF', fontWeight: '600' }}>Add Event</Text>
            </Pressable>
          </View>
        )}
        {/* Search Header */}
        <View style={styles.headerContainer}>
          {/* Search Bar */}
          <View style={styles.searchBar}>
            <Ionicons name="search-outline" size={20} color="#94A3B8" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search events by name..."
              placeholderTextColor="#94A3B8"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>

        <View style={styles.listContainer}>
          <FlatList
            data={filteredEvents}
            renderItem={({ item }) => (
              <View style={styles.cardContainer}>
                <EventCard
                  title={item.title}
                  date={new Date(item.eventDate).toLocaleDateString()}
                  tag={currentSocietyName}
                  image={item.posterUrl}
                  time={item.eventTime}
                  showActions={true}
                  showDelete={true}
                  onPressManage={() => router.push(
                    isInstructor
                      ? `(instructor)/CreateEvent?id=${item.id}`
                      : `(admin)/CreateEvent?id=${item.id}`
                  )}
                  onPressDelete={() => handleDeletePress(item.id)}
                />
              </View>
            )}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.listContent}
            scrollEnabled={false}
            ListEmptyComponent={
              !loading && (
                <View style={styles.emptyContainer}>
                  <Ionicons name="search-outline" size={60} color="#94A3B8" />
                  <Text style={styles.emptyText}>No events found</Text>
                  <Text style={styles.emptySubText}>Try adjusting your search or filters</Text>
                </View>
              )
            }
          />
        </View>

        <CustomAlert
          visible={isDeleteAlertVisible}
          title="Delete Event"
          message="Are you sure you want to delete this event? This action cannot be undone."
          onCancel={cancelDelete}
          onConfirm={confirmDelete}
          confirmText="Delete"
        />
      </KeyboardAwareScreen>
    </ScreenLayout>
  )
}

const styles = StyleSheet.create({
  headerContainer: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 20,
    backgroundColor: "#0F172A",
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 52,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#334155',
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    color: '#F8FAFC',
  },
  filtersContainer: {
    flexDirection: 'row',
  },
  listContainer: {
    paddingHorizontal: 16,
  },
  listContent: {
    paddingBottom: 20,
  },
  cardContainer: {
    marginBottom: 16,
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
})