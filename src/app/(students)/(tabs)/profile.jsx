import ProfileCard from '@/components/students/ProfileCard';
import CustomAlert from '@/components/ui/CustomAlert';
import ScreenLayout from '@/components/ui/Screenlayout';
import { logout } from '@/redux/auth/authSlice';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';

export default function ProfileScreen() {
  const dispatch = useDispatch();
  const { user, roleName } = useSelector((state) => state.auth);
  const [isAlertVisible, setIsAlertVisible] = useState(false);

  const handleLogout = () => {
    setIsAlertVisible(true);
  };

  const confirmLogout = async () => {
    setIsAlertVisible(false);
    try {
      await dispatch(logout()).unwrap();
      router.replace('/(auth)/login');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <ScreenLayout>
      <CustomAlert
        visible={isAlertVisible}
        title="Confirm Logout"
        message="Are you sure you want to log out?"
        onCancel={() => setIsAlertVisible(false)}
        onConfirm={confirmLogout}
        confirmText="Logout"
      />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>My Profile</Text>
        </View>

        {/* Profile Card */}
        <ProfileCard
          name={user?.name || `${user?.firstName} ${user?.lastName}` || "Student Name"}
          id={user?.id || "ID-000-000"}
          programCode={user?.program?.code || "N/A"}
          department={user?.department?.name || "Department"}
          avatarUri={user?.profileImageUrl}
        />

        {/* Account Settings Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>

          <TouchableOpacity style={styles.menuItem}>
            <View style={[styles.iconBox, { backgroundColor: 'rgba(59, 130, 246, 0.1)' }]}>
              <Ionicons name="person-outline" size={22} color="#3B82F6" />
            </View>
            <View style={styles.menuTextContainer}>
              <Text style={styles.menuTitle}>Edit Profile</Text>
              <Text style={styles.menuSubtitle}>Update your personal details</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#334155" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={handleLogout}>
            <View style={[styles.iconBox, { backgroundColor: 'rgba(239, 68, 68, 0.1)' }]}>
              <Ionicons name="log-out-outline" size={22} color="#EF4444" />
            </View>
            <View style={styles.menuTextContainer}>
              <Text style={[styles.menuTitle, { color: '#EF4444' }]}>Logout</Text>
              <Text style={styles.menuSubtitle}>Sign out of your account</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#334155" />
          </TouchableOpacity>
        </View>

        {/* Support Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Support</Text>
          <TouchableOpacity style={styles.menuItem}>
            <View style={[styles.iconBox, { backgroundColor: 'rgba(148, 163, 184, 0.1)' }]}>
              <Ionicons name="help-circle-outline" size={22} color="#94A3B8" />
            </View>
            <View style={styles.menuTextContainer}>
              <Text style={styles.menuTitle}>Help & FAQ</Text>
              <Text style={styles.menuSubtitle}>Get assistance</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#334155" />
          </TouchableOpacity>
        </View>

      </ScrollView>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 30,
  },
  header: {
    marginVertical: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: '#F8FAFC',
  },
  section: {
    marginTop: 32,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#3B82F6',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 16,
    marginLeft: 4,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    padding: 16,
    borderRadius: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  menuTextContainer: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  menuSubtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
});