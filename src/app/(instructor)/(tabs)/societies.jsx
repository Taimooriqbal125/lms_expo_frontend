import SocietyCard from '@/components/admin/SocietyCard'
import AdminHeader from '@/components/common/AdminHeader'
import SearchBar from '@/components/common/SearchBar'
import AdminSocietyButton from '@/components/ui/AdminSocietyButton'
import { MaterialIcon } from '@/components/ui/MaterialIcon'
import ScreenLayout from '@/components/ui/Screenlayout'
import { getAllSocieties } from '@/redux/common/societySlice'
import { useRouter } from 'expo-router'
import { useEffect, useState } from 'react'
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native'
import { useDispatch, useSelector } from 'react-redux'


export default function SocietiesScreen({ isInstructor = true }) {
  const router = useRouter();
  const dispatch = useDispatch();
  const { societies, loading } = useSelector((state) => state.society);
  const [searchQuery, setSearchQuery] = useState('');
  const { userId } = useSelector((state) => state.auth);
  useEffect(() => {
    dispatch(getAllSocieties({ inchargeUserId: userId }));
  }, [dispatch, userId]);

  const onRefresh = () => {
    dispatch(getAllSocieties({ inchargeUserId: userId }));
  };



  const filteredSocieties = societies?.filter(s =>
    s.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.description?.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  return (
    <ScreenLayout contentPadding={false}>
      {/* Header Section */}
      <View style={styles.header}>
        <AdminHeader
          title="Societies"
          showAdd={!isInstructor}
          onAddPress={() => router.push("/CreateSociety")}
        />

        {/* Search Bar */}
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search societies..."
        />


        <AdminSocietyButton
          title="Society Events"
          subtitle="Manage and schedule upcoming events"
          iconName="event"
          onPress={() => router.push({
            pathname: "/SocietyEvents",
            params: { societyId: societies[0]?.id }
          })}
        />
        <AdminSocietyButton
          title="Society Members"
          subtitle="Add or Manage members"
          iconName="people"
          onPress={() => router.navigate("/AssignMember")}
        />
      </View>

      {loading && societies.length === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3B82F6" />
        </View>
      ) : (
        <FlatList
          data={filteredSocieties}
          keyExtractor={(item) => item.id.toString()}
          numColumns={2}
          columnWrapperStyle={styles.columnWrapper}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={loading}
              onRefresh={onRefresh}
              tintColor="#3B82F6"
              colors={['#3B82F6']}
            />
          }
          renderItem={({ item }) => (
            <SocietyCard
              title={item.name}
              subtitle={item.incharge?.firstName + " " + item.incharge?.lastName}
              imageUri={item.logoUrl}
              isActive={item.isActive}
              onPress={() => router.push(`/CreateSociety?id=${item.id}`)}
              showDelete={!isInstructor}
              onPressDelete={() => handleDeletePress(item.id)}
            />
          )}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <MaterialIcon name="info-outline" size={48} color="#94A3B8" />
              <Text style={styles.emptyText}>No societies found</Text>
            </View>
          }
        />
      )}
    </ScreenLayout>
  )
}

const styles = StyleSheet.create({
  header: {
    padding: 16,
    paddingTop: 12,
    backgroundColor: '#0F172A',
  },


  listContent: {
    padding: 16,
    paddingTop: 8,
  },
  columnWrapper: {
    justifyContent: 'space-between',
    gap: 16,
    marginBottom: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0F172A',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 100,
    gap: 12,
  },
  emptyText: {
    color: '#94A3B8',
    fontSize: 16,
    fontWeight: '500',
  },
})
