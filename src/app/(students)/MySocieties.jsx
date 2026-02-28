import SocietyCards from '@/components/students/SocietyCards';
import CustomAlert from '@/components/ui/CustomAlert';
import Header from '@/components/ui/Header';
import ScreenLayout from '@/components/ui/Screenlayout';
import { showToast } from '@/components/ui/Toast';
import { clearSocietyErrors, clearSocietyMessage, getMyJoinedSocieties, leaveSociety } from '@/redux/common/societySlice';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';


export default function MySocieties() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { myJoinedSocieties, loading, message, error } = useSelector((state) => state.society);
  const [refreshing, setRefreshing] = useState(false);
  const [confirmLeaveVisible, setConfirmLeaveVisible] = useState(false);
  const [pendingLeaveId, setPendingLeaveId] = useState(null);

  const fetchJoinedSocieties = async () => {
    await dispatch(getMyJoinedSocieties());
  };

  useEffect(() => {
    fetchJoinedSocieties();
  }, [dispatch]);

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

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchJoinedSocieties();
    setRefreshing(false);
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

  const renderSocietyItem = ({ item }) => {
    const society = item.society;
    if (!society) return null;

    return (
      <SocietyCards
        title={society.name}
        description={society.description}
        imageUri={society.logoUrl}
        isMember={true} // Since it's in MySocieties, they are definitely a member
        onPress={() => router.push({
          pathname: '/SocietyDetail',
          params: { id: society.id }
        })}
        onLeavePress={() => handleLeave(society.id)}
        onActionPress={() => { }}
      />
    );
  };

  return (
    <ScreenLayout contentPadding={false}>
      <View style={styles.container}>
        {/* Header */}
        <Header title="My Societies" />
        {loading && !refreshing ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#3B82F6" />
          </View>
        ) : (
          <FlatList
            data={myJoinedSocieties}
            renderItem={renderSocietyItem}
            keyExtractor={(item) => item.id.toString()}
            numColumns={2}
            columnWrapperStyle={styles.row}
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
                <Ionicons name="people-outline" size={64} color="#334155" />
                <Text style={styles.emptyText}>You haven't joined any societies yet.</Text>
                <TouchableOpacity
                  style={styles.browseButton}
                  onPress={() => router.push('/societies')}
                >
                  <Text style={styles.browseButtonText}>Browse Societies</Text>
                </TouchableOpacity>
              </View>
            }
          />
        )}
      </View>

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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: 16,
    paddingBottom: 40,
  },
  row: {
    justifyContent: 'space-between',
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
    textAlign: 'center',
    paddingHorizontal: 40,
  },
  browseButton: {
    marginTop: 24,
    backgroundColor: '#3B82F6',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  browseButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 16,
  },
});