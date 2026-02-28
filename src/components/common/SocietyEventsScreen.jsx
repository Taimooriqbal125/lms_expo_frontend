import EventCard from '@/components/admin/EventCard'
import CustomAlert from '@/components/ui/CustomAlert'
import Header from '@/components/ui/Header'
import KeyboardAwareScreen from '@/components/ui/KeyboardAwareScreen'
import ScreenLayout from '@/components/ui/Screenlayout'
import { showToast } from '@/components/ui/Toast'
import { deleteEvent, getAllEvents, getAllSocieties } from '@/redux/common/societySlice'
import { Ionicons } from '@expo/vector-icons'
import { useRouter } from 'expo-router'
import { useEffect, useState } from 'react'
import { FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import { useDispatch, useSelector } from 'react-redux'

export default function SocietyEventsScreen({ isInstructor = false }) {
  const dispatch = useDispatch();
  const { events, societies, loading } = useSelector((state) => state.society);

  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [isDeleteAlertVisible, setIsDeleteAlertVisible] = useState(false);
  const [eventToDelete, setEventToDelete] = useState(null);

  useEffect(() => {
    dispatch(getAllEvents());
    dispatch(getAllSocieties());
  }, [dispatch]);

  // Build filter options from societies
  const filters = [
    { id: "all", label: "All" },
    ...(societies || []).map(society => ({
      id: society.id.toString(),
      label: society.name
    }))
  ];

  const filteredEvents = (events || []).filter(event => {
    const matchesSearch = event.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.description?.toLowerCase().includes(searchQuery.toLowerCase());

    if (activeFilter === "All") return matchesSearch;

    // Filter by society name
    return matchesSearch && event.society?.name === activeFilter;
  });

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

  const router = useRouter();

  return (
    <ScreenLayout contentPadding={false}>
      <KeyboardAwareScreen backgroundColor="#0F172A">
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
              placeholder="Search events"
              placeholderTextColor="#94A3B8"
              value={searchQuery}
              onChangeText={setSearchQuery}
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

        <View style={styles.listContainer}>
          <FlatList
            data={filteredEvents}
            renderItem={({ item }) => (
              <View style={styles.cardContainer}>
                <EventCard
                  title={item.title}
                  date={new Date(item.eventDate).toLocaleDateString()}
                  tag={item.society?.name || 'N/A'}
                  image={item.posterUrl}
                  time={item.eventTime}
                  showActions={true}
                  showDelete={!isInstructor}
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