import { Redirect } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { useSelector } from "react-redux";

export default function Index() {
  const { isAuthenticated, loading, roleName, isInitialized } = useSelector((state) => state.auth);
  const role = roleName?.toLowerCase();

  

  // Wait for auth initialization
  if (!isInitialized || loading) {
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

  // Not authenticated → Go to login
  if (!isAuthenticated) {
    return <Redirect href="/(auth)/login" />;
  }

  // Authenticated → Redirect based on role
  if (role === "instructor") {
    return <Redirect href="/(instructor)/(tabs)" />;
  } else if (role === "admin") {
    return <Redirect href="/(admin)/(tabs)" />;
  }

  // Default: students
  return <Redirect href="/(students)/(tabs)" />;
}