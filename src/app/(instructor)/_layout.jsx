import { Redirect, Slot, Stack } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { useSelector } from "react-redux";

export default function InstructorLayout() {
  const { isAuthenticated, loading, roleName } = useSelector((state) => state.auth);
  const role = roleName?.toLowerCase();

  // Loading state
  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#0F172A",
        }}
      >
        <ActivityIndicator size="large" color="#3B82F6" />
      </View>
    );
  }

  // Not logged in → Go to login
  if (!isAuthenticated) {
    return <Redirect href="/(auth)/login" />;
  }

  // Wrong role → Go to students
  if (role === "admin") {
    return <Redirect href="/(admin)/(tabs)" />;
  } else if (role !== "instructor") {
    return <Redirect href="/(students)/(tabs)" />;
  }

  // Render instructor screens
  return <Stack screenOptions={{ headerShown: false }} initialRouteName="(tabs)">
  <Stack.Screen name="(tabs)" />
  <Stack.Screen name="CreateEvent" />
  <Stack.Screen name="CourseContent" /> 
  <Stack.Screen name="CourseEnrollments" /> 
  </Stack>
}
