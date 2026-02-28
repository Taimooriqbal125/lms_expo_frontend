// src/components/ScreenLayout.js
import { useThemeColor } from "@/utils/use-theme-color";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ScreenLayout({
  children,
  style,
  bgColor,
  edges = ["top"],
  contentPadding = true,
}) {
  const themeBackground = useThemeColor({}, "background");
  const backgroundColor = bgColor || "#0F172A";

  return (
    <SafeAreaView
      style={[
        styles.container,
        {
          backgroundColor,
        },
      ]}
      edges={edges}
    >
      <View
        style={[
          styles.content,
          contentPadding && styles.contentPadding,
          { backgroundColor },
          style,
        ]}
      >
        {children}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0F172A",
  },
  content: {
    flex: 1,
  },
  contentPadding: {
    paddingHorizontal: 16,
    paddingTop: 10, // Reduced top padding to let headers manage space
  },
});
