import { Tabs } from "expo-router";

import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { theme } from "../../../utils/theme";

export default function StudentTabNavigator() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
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
          title: "Home",
          tabBarIcon: ({ color, size }) => (
            <MaterialIcon name="home" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="courses"
        options={{
          title: "Courses",
          tabBarIcon: ({ color, size }) => (
            <MaterialIcon name="school" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="societies"
        options={{
          title: "Societies",
          tabBarIcon: ({ color, size }) => (
            <MaterialIcon name="people" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, size }) => (
            <MaterialIcon name="person" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
