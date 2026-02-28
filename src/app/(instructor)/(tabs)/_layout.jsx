import { Tabs } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { theme } from "../../../utils/theme";

export default function InstructorTabNavigator() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          borderTopWidth: 1,
          height: 64 + insets.bottom,
          paddingBottom: insets.bottom,
        },
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textSecondary,
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: "500",
        },
      }}
    >
      {/* LEFT */}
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
            <MaterialIcon name="menu-book" size={size} color={color} />
          ),
        }}
      />

      {/* CENTER + BUTTON */}
      <Tabs.Screen
        name="create"
        options={{
          title: "",
          tabBarButton: (props) => (
            <View style={styles.plusWrapper}>
              <Pressable
                {...props}
                style={({ pressed }) => [
                  styles.plusButton,
                  pressed && { opacity: 0.85 },
                ]}
              >
                <MaterialIcon name="add" size={28} color="#fff" />
              </Pressable>
            </View>
          ),
        }}
      />

      {/* RIGHT */}
      <Tabs.Screen
        name="societies"
        options={{
          title: "Societies",
          tabBarIcon: ({ color, size }) => (
            <MaterialIcon name="event" size={size} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="students"
        options={{
          title: "Students",
          tabBarIcon: ({ color, size }) => (
            <MaterialIcon name="bar-chart" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  plusWrapper: {
    position: "absolute",
    top: -32, // 👈 float above tab bar
    alignSelf: "center",
  },
  plusButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: theme.colors.primary,
    justifyContent: "center",
    alignItems: "center",
    elevation: 6, // Android shadow
    shadowColor: "#000", // iOS shadow
    shadowOpacity: 0.2,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 4 },
  },
});
