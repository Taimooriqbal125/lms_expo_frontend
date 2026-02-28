import { Tabs } from "expo-router";

import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { theme } from "../../../utils/theme";
export default function AdminTabsLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneContainerStyle: { backgroundColor: "#0F172A" },
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          borderTopWidth: 1,
          height: 60 + insets.bottom,
          paddingBottom: insets.bottom + 8,
          paddingTop: 0,
        },
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textSecondary,
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: "500",
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Dashboard",
          tabBarIcon: ({ color, size }) => (
            <MaterialIcon name="dashboard" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="department"
        options={{
          title: "Departments",
          tabBarIcon: ({ color, size }) => (
            <MaterialIcon name="business" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="society"
        options={{
          title: "Societies",
          tabBarIcon: ({ color, size }) => (
            <MaterialIcon name="school" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="users"
        options={{
          title: "Users",
          tabBarIcon: ({ color, size }) => (
            <MaterialIcon name="people" size={size} color={color} />
          ),
        }}
      />

    </Tabs>
  );
}
