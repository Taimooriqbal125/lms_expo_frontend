import { QuickCard } from "@/components/admin/QuickCard";
import StatsCard from "@/components/common/StatsCard";
import CustomAlert from "@/components/ui/CustomAlert";
import ScreenLayout from "@/components/ui/Screenlayout";
import UserListCard from "@/components/UserListCard";
import { getGlobalStats } from "@/redux/admin/globalStatsSlice";
import { logout } from "@/redux/auth/authSlice";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { useDispatch, useSelector } from "react-redux";

export default function index() {
  const dispatch = useDispatch();
  const { user, roleName } = useSelector((state) => state.auth);
  const { stats, loading } = useSelector((state) => state.globalStats);

  useEffect(() => {
    dispatch(getGlobalStats());
  }, [dispatch]);

  const onRefresh = () => {
    dispatch(getGlobalStats());
  };

  const timeAgo = (dateString) => {
    if (!dateString) return "";
    const now = new Date();
    const then = new Date(dateString);
    const seconds = Math.floor((now - then) / 1000);

    if (seconds < 60) return "Just now";
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  const [isAlertVisible, setIsAlertVisible] = useState(false);

  const handleLogout = () => {
    setIsAlertVisible(true);
  };

  const confirmLogout = async () => {
    setIsAlertVisible(false);
    try {
      await dispatch(logout()).unwrap();
      router.replace("/(auth)/login");
    } catch (error) {
      // Logout failure is rare, but if it happens, we might still want to redirect
      // or just stay on page. Global handler might show toast.
    }
  };

  return (
    <ScreenLayout>
      <CustomAlert
        visible={isAlertVisible}
        title="Confirm Logout"
        message="Are you sure you want to log out of your session?"
        onCancel={() => setIsAlertVisible(false)}
        onConfirm={confirmLogout}
        confirmText="Logout"
      />
      <View style={{ marginBottom: 20 }}>
        {/* Header  */}
        <UserListCard
          name={user?.name || `${user?.firstName} ${user?.lastName}` || "Administrator"}
          email={user?.email || "admin@example.com"}
          role={roleName || "Admin"}
          iconName="log-out-outline"
          onIconPress={handleLogout}
          roleBgColor="#F1F5F9"
          roleTextColor="#64748B"
          avatarUri={user?.profileImageUrl || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=687&q=80"}
        />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20 }}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={onRefresh}
            tintColor="#3B82F6"
            colors={["#3B82F6"]}
          />
        }
      >
        {loading && !stats ? (
          <ActivityIndicator size="large" color="#3B82F6" style={{ marginTop: 20 }} />
        ) : (
          <>
            <View style={{ flexDirection: "row", gap: 16 }}>
              <StatsCard
                title="STUDENTS"
                value={stats?.stats?.totalStudents || 0}
                change="+8.2%"
                bgColor="#0F172A"
                bottomIndicators={[
                  { width: 20, height: 18, opacity: 0.3 },
                  { width: 30, height: 28, opacity: 0.6 },
                  { width: 25, height: 18, opacity: 0.7 },
                  { width: 40, height: 16, opacity: 0.4 },
                ]}
              />
              <StatsCard
                title="INSTRUCTORS"
                value={stats?.stats?.totalInstructors || 0}
                change="+2.5%"
                bgColor="green"
                bottomIndicators={[
                  { width: 20, height: 18, opacity: 0.3 },
                  { width: 30, height: 20, opacity: 0.4 },
                  { width: 25, height: 28, opacity: 0.6 },
                  { width: 40, height: 18, opacity: 0.7 },
                ]}
              />
            </View>
            <View style={{ flexDirection: "row", gap: 16, marginTop: 16 }}>
              <StatsCard
                title="SOCIETIES"
                value={stats?.stats?.totalSocieties || 0}
                change="Active"
                bgColor="purple"
              />
              <StatsCard
                title="EVENTS"
                value={stats?.stats?.totalEvents || 0}
                change="Recent"
                bottomIndicators={[
                  { width: 20, height: 18, opacity: 0.3 },
                  { width: 30, height: 28, opacity: 0.4 },
                  { width: 25, height: 18, opacity: 0.6 },
                  { width: 40, height: 16, opacity: 0.3 },
                ]}
                bgColor="#0F172A"
              />
            </View>
          </>
        )}

        <Text style={[styles.text, { marginTop: 24 }]}>Quick Actions</Text>
        <View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.quickActionsContainer}
          >
            <QuickCard
              label="Create Term"
              handlePress={() => router.push("CreateTerm")}
              iconColor="#1E7AFF"
              accessibilityLabel="Create new item"
              iconName="calendar"
            />
            <QuickCard
              label="Create Department"
              handlePress={() => router.push("CreateDepartment")}
              iconColor="#1E7AFF"
              accessibilityLabel="Edit existing item"
              iconName="business"
            />
            <QuickCard
              label="Create Program"
              handlePress={() => router.push("CreateProgram")}
              iconColor="#1E7AFF"
              accessibilityLabel="Delete item"
              iconName="school"
            />
            <QuickCard
              label="Create Society"
              handlePress={() => router.push("CreateSociety")}
              iconColor="#1E7AFF"
              accessibilityLabel="View details"
              iconName="people"
            />
            <QuickCard
              label="Create Event"
              handlePress={() => router.push("CreateEvent")}
              iconColor="#1E7AFF"
              accessibilityLabel="View details"
              iconName="calendar"
            />
          </ScrollView>
        </View>

        <Text style={[styles.text, { marginTop: 24 }]}>
          Recent Activity
        </Text>
        <View style={{ gap: 12, marginBottom: 10 }}>
          {stats?.recentUsers?.length > 0 ? (
            stats.recentUsers.map((item) => (
              <UserListCard
                key={item.id}
                name={item.firstName}
                email={item.email}
                timestamp={timeAgo(item.createdAt)}
                accentColor={item.email.includes("student") ? "#10B981" : "#3B82F6"}
                leftIcon={item.email.includes("student") ? "person-add" : "shield-checkmark"}
              />
            ))
          ) : (
            <Text style={styles.emptyText}>No recent activity found</Text>
          )}
        </View>
      </ScrollView>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  text: {
    fontSize: 18,
    fontWeight: "bold",
    color: "white",
    marginVertical: 8,
  },
  quickActionsContainer: {
    flexDirection: "row",
    gap: 8,
    paddingVertical: 8,
  },
  emptyText: {
    color: "#94A3B8",
    textAlign: "center",
    marginTop: 10,
    fontStyle: "italic",
  },
});
