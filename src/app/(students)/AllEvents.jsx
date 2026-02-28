import EventCard from '@/components/admin/EventCard';
import Header from '@/components/ui/Header';
import ScreenLayout from '@/components/ui/Screenlayout';
import { getAllEvents, getAllSocieties } from '@/redux/common/societySlice';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { FlatList, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';

export default function AllEvents() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { events, societies, loading } = useSelector((state) => state.society);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedSocietyId, setSelectedSocietyId] = useState('All');

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([
      dispatch(getAllEvents()),
      dispatch(getAllSocieties())
    ]);
    setRefreshing(false);
  };

  useEffect(() => {
    dispatch(getAllEvents());
    dispatch(getAllSocieties());
  }, [dispatch]);

  const filteredEvents = selectedSocietyId === 'All'
    ? events
    : events.filter(event => event.societyId === selectedSocietyId);

  const formatDate = (dateString) => {
    if (!dateString) return 'TBA';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const renderEventItem = ({ item }) => (
    <View style={styles.cardContainer}>
      <EventCard
        title={item.title}
        date={formatDate(item.eventDate)}
        time={item.eventTime}
        tag={item.society?.name || 'Social'}
        image={item.posterUrl}
        variant="standard"
      />
    </View>
  );

  return (
    <ScreenLayout contentPadding={false}>
      <View style={styles.container}>
        {/* Header */}
        <Header title="All Events" />
        {/* Filter Bar */}
        <View style={styles.filterBar}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterScroll}
          >
            <TouchableOpacity
              style={[
                styles.filterTab,
                selectedSocietyId === 'All' && styles.activeFilterTab
              ]}
              onPress={() => setSelectedSocietyId('All')}
            >
              <Text style={[
                styles.filterTabText,
                selectedSocietyId === 'All' && styles.activeFilterTabText
              ]}>All</Text>
            </TouchableOpacity>

            {societies.map((society) => (
              <TouchableOpacity
                key={society.id}
                style={[
                  styles.filterTab,
                  selectedSocietyId === society.id && styles.activeFilterTab
                ]}
                onPress={() => setSelectedSocietyId(society.id)}
              >
                <Text style={[
                  styles.filterTabText,
                  selectedSocietyId === society.id && styles.activeFilterTabText
                ]}>
                  {society.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <FlatList
          data={filteredEvents}
          renderItem={renderEventItem}
          keyExtractor={(item) => item.id.toString()}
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
            !loading && (
              <View style={styles.emptyContainer}>
                <Ionicons name="calendar-outline" size={64} color="#334155" />
                <Text style={styles.emptyText}>No upcoming events found</Text>
              </View>
            )
          }
        />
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 20,
    paddingBottom: 20,
    paddingHorizontal: 16,
    backgroundColor: '#1E293B',
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#0F172A',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  filterBar: {
    backgroundColor: '#1E293B',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  filterScroll: {
    paddingHorizontal: 16,
    gap: 8,
  },
  filterTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#334155',
  },
  activeFilterTab: {
    backgroundColor: '#3B82F6',
    borderColor: '#3B82F6',
  },
  filterTabText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#94A3B8',
  },
  activeFilterTabText: {
    color: '#FFFFFF',
  },
  listContent: {
    padding: 16,
    paddingBottom: 40,
  },
  cardContainer: {
    marginBottom: 20,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 100,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 16,
    color: '#94A3B8',
    fontWeight: '500',
  },
});