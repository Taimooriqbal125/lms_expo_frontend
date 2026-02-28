import { Redirect, Stack } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSelector } from "react-redux";


export default function StudentsLayout() {
  const insets = useSafeAreaInsets();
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

  // Wrong role → Go to instructor
  if (role === "instructor") {
    return <Redirect href="/(instructor)/(tabs)" />;
  } else if (role === "admin") {
    return <Redirect href="/(admin)/(tabs)" />;
  }


  return <Stack>
    <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
    <Stack.Screen name="MyCourse" options={{ headerShown: false }} />
    <Stack.Screen name="CampusEvent" options={{ headerShown: false }} />
    <Stack.Screen name="MySocieties" options={{ headerShown: false }} />
    <Stack.Screen name="AllEvents" options={{ headerShown: false }} />
    <Stack.Screen name="CourseDetails" options={{ headerShown: false }} />
  </Stack>
}
