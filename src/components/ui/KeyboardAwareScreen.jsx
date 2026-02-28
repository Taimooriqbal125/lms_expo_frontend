import { KeyboardAvoidingView, Platform, ScrollView } from "react-native";

export default function KeyboardAwareScreen({
  children,
  style,
  backgroundColor = "#0F172A",
  refreshControl,
  bounces,
  ...props
}) {
  return (
    <KeyboardAvoidingView
      style={[{ flex: 1, backgroundColor }, style]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 10}
      {...props}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        style={{ flex: 1, backgroundColor }}
        refreshControl={refreshControl}
        bounces={bounces ?? (refreshControl ? true : false)}
      >
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
