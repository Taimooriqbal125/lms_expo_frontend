import { Redirect, Slot,Stack } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { useSelector } from "react-redux";

export default function AdminLayout() {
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
  } else if (role !== "admin") {
    return <Redirect href="/(students)/(tabs)" />;
  }

  // Render admin screens
return (
    <Stack screenOptions={{ headerShown: false , contentStyle: { backgroundColor: "#000" },
    animation: 'fade',
}}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen 
        name="CreateDepartment" 
        options={{ 
          headerShown: false,
          title: "Create Department",
        }} 
      />
      <Stack.Screen 
        name="CreateTerm" 
        options={{ 
          headerShown: false,
          title: "Create Term",
        }} 
      />
      <Stack.Screen 
        name="CreateSociety" 
        options={{ 
          headerShown: false,
          title: "Create Society",
        }} 
      />
      <Stack.Screen 
        name="CreateEvent" 
        options={{ 
          headerShown: false,
          title: "Create Event",
        }} 
      />
      <Stack.Screen 
        name="AssignMember" 
        options={{ 
          headerShown: false,
          title: "Assign Member",
        }} 
      />
      <Stack.Screen 
        name="SocietyMembers" 
        options={{ 
          headerShown: false,
          title: "Society Members",
        }} 
      />
      <Stack.Screen 
        name="AddCabinetPosition" 
        options={{ 
          headerShown: false,
          title: "Add Cabinet Position",
        }} 
      />
      <Stack.Screen 
        name="SocietyEvents" 
        options={{ 
          headerShown: false,
          title: "Society Events",
        }} 
      />
    <Stack.Screen 
        name="AssignCourse" 
        options={{ 
          headerShown: false,
          title: "Assign Course",
        }} 
      />
    </Stack>
  );
}
