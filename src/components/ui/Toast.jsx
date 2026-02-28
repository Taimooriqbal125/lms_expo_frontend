import { StyleSheet, Text, View } from "react-native";
import Toast from "react-native-toast-message";
import { MaterialIcon } from "./MaterialIcon";

// Custom Toast Config
const toastConfig = {
  // Success Toast
  success: ({ text1, text2, props }) => (
    <View style={[styles.toastContainer, styles.successToast]}>
      <View style={styles.iconContainer}>
        <MaterialIcon name="check-circle" size={24} color="#22C55E" />
      </View>
      <View style={styles.textContainer}>
        {text1 && <Text style={styles.title}>{text1}</Text>}
        {text2 && <Text style={styles.message}>{text2}</Text>}
      </View>
    </View>
  ),

  // Error Toast
  error: ({ text1, text2, props }) => (
    <View style={[styles.toastContainer, styles.errorToast]}>
      <View style={styles.iconContainer}>
        <MaterialIcon name="error" size={24} color="#EF4444" />
      </View>
      <View style={styles.textContainer}>
        {text1 && <Text style={styles.title}>{text1}</Text>}
        {text2 && <Text style={styles.message}>{text2}</Text>}
      </View>
    </View>
  ),

  // Warning Toast
  warning: ({ text1, text2, props }) => (
    <View style={[styles.toastContainer, styles.warningToast]}>
      <View style={styles.iconContainer}>
        <MaterialIcon name="warning" size={24} color="#F59E0B" />
      </View>
      <View style={styles.textContainer}>
        {text1 && <Text style={styles.title}>{text1}</Text>}
        {text2 && <Text style={styles.message}>{text2}</Text>}
      </View>
    </View>
  ),

  // Info Toast
  info: ({ text1, text2, props }) => (
    <View style={[styles.toastContainer, styles.infoToast]}>
      <View style={styles.iconContainer}>
        <MaterialIcon name="info" size={24} color="#3B82F6" />
      </View>
      <View style={styles.textContainer}>
        {text1 && <Text style={styles.title}>{text1}</Text>}
        {text2 && <Text style={styles.message}>{text2}</Text>}
      </View>
    </View>
  ),
};

const styles = StyleSheet.create({
  toastContainer: {
    flexDirection: "row",
    alignItems: "center",
    width: "90%",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    marginHorizontal: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  successToast: {
    backgroundColor: "#0F172A",
    borderLeftWidth: 4,
    borderLeftColor: "#22C55E",
  },
  errorToast: {
    backgroundColor: "#0F172A",
    borderLeftWidth: 4,
    borderLeftColor: "#EF4444",
  },
  warningToast: {
    backgroundColor: "#0F172A",
    borderLeftWidth: 4,
    borderLeftColor: "#F59E0B",
  },
  infoToast: {
    backgroundColor: "#0F172A",
    borderLeftWidth: 4,
    borderLeftColor: "#3B82F6",
  },
  iconContainer: {
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 2,
  },
  message: {
    color: "#94A3B8",
    fontSize: 13,
    fontWeight: "400",
  },
});

// Toast Provider Component - Add this to your root _layout.jsx
export const ToastProvider = () => {
  return <Toast config={toastConfig} position="top" topOffset={50} />;
};

// Helper functions for showing toasts
export const showToast = {
  success: (title, message) => {
    Toast.show({
      type: "success",
      text1: title,
      text2: message,
      visibilityTime: 3000,
    });
  },

  error: (title, message) => {
    Toast.show({
      type: "error",
      text1: title,
      text2: message,
      visibilityTime: 4000,
    });
  },

  warning: (title, message) => {
    Toast.show({
      type: "warning",
      text1: title,
      text2: message,
      visibilityTime: 3500,
    });
  },

  info: (title, message) => {
    Toast.show({
      type: "info",
      text1: title,
      text2: message,
      visibilityTime: 3000,
    });
  },
};

// Export the Toast component for custom usage
export { Toast };

