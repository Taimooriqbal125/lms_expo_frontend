import { router } from "expo-router";
import { useState } from "react";
import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View
} from "react-native";
import { useDispatch, useSelector } from "react-redux";

import Header from "@/components/ui/Header";
import KeyboardAwareScreen from "@/components/ui/KeyboardAwareScreen";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import ScreenLayout from "@/components/ui/Screenlayout";
import { showToast } from "@/components/ui/Toast";
import { createPosition } from "@/redux/common/societySlice";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function AddCabinetPosition() {
    const insets = useSafeAreaInsets();
    const dispatch = useDispatch();

    const { loading, error } = useSelector((state) => state.society);

    const [name, setName] = useState("");
    const [displayOrder, setDisplayOrder] = useState("");

    const handleCreatePosition = async () => {
        if (!name || !displayOrder) {
            showToast.error("Validation Error", "Please fill in all fields");
            return;
        }

        const order = parseInt(displayOrder, 10);
        if (isNaN(order)) {
            showToast.error("Validation Error", "Display Order must be a number");
            return;
        }

        const positionData = {
            name,
            displayOrder: order
        };

        try {
            await dispatch(createPosition(positionData)).unwrap();
            showToast.success("Success", "Cabinet position created successfully!");
            router.back();
        } catch (err) {
            showToast.error("Error", err || "Failed to create position");
        }
    };

    return (
        <ScreenLayout contentPadding={false}>
            <KeyboardAwareScreen backgroundColor="#0F172A">
                <Header title="Add Cabinet Position" />

                <ScrollView
                    style={styles.scrollView}
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    {/* Position Name Input */}
                    <View style={styles.inputWrapper}>
                        <Text style={styles.label}>Position Name</Text>
                        <View style={styles.inputContainer}>
                            <TextInput
                                style={styles.input}
                                placeholder="e.g., President, General Secretary"
                                placeholderTextColor="#94A3B8"
                                value={name}
                                onChangeText={setName}
                            />
                        </View>
                    </View>

                    {/* Display Order Input */}
                    <View style={styles.inputWrapper}>
                        <Text style={styles.label}>Display Order</Text>
                        <View style={styles.inputContainer}>
                            <TextInput
                                style={styles.input}
                                placeholder="e.g., 1, 2, 3"
                                placeholderTextColor="#94A3B8"
                                value={displayOrder}
                                onChangeText={setDisplayOrder}
                                keyboardType="numeric"
                            />
                        </View>
                        <Text style={styles.helperText}>
                            Determines the order in which positions are displayed (e.g., 1 for highest priority).
                        </Text>
                    </View>

                    {/* Info Box */}
                    <View style={styles.infoBox}>
                        <MaterialIcon name="info" size={20} color="#3B82F6" />
                        <Text style={styles.infoText}>
                            Cabinet positions define the hierarchy and roles within a society.
                            Ensure the display order reflects the correct hierarchy.
                        </Text>
                    </View>
                </ScrollView>

                {/* Bottom Buttons */}
                <View style={[styles.bottomContainer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
                    <Pressable
                        style={[
                            styles.createButton,
                            (loading || !name || !displayOrder) && styles.buttonDisabled,
                        ]}
                        onPress={handleCreatePosition}
                        disabled={loading || !name || !displayOrder}
                    >
                        {loading ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <>
                                <MaterialIcon name="save" size={20} color="#fff" />
                                <Text style={styles.createButtonText}>Create Position</Text>
                            </>
                        )}
                    </Pressable>

                    <Pressable style={styles.cancelButton} onPress={() => router.back()}>
                        <Text style={styles.cancelButtonText}>Cancel</Text>
                    </Pressable>
                </View>
            </KeyboardAwareScreen>
        </ScreenLayout>
    );
}

const styles = StyleSheet.create({
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: 10,
    },
    inputWrapper: {
        marginBottom: 20,
    },
    label: {
        fontSize: 14,
        fontWeight: "500",
        color: "#F8FAFC",
        marginBottom: 8,
    },
    inputContainer: {
        backgroundColor: "#1E293B",
        borderRadius: 12,
        borderWidth: 1,
        borderColor: "#334155",
        paddingHorizontal: 16,
        height: 52,
        justifyContent: "center",
    },
    input: {
        fontSize: 16,
        color: "#F8FAFC",
    },
    helperText: {
        fontSize: 12,
        color: "#64748B",
        marginTop: 8,
    },
    infoBox: {
        flexDirection: "row",
        alignItems: "flex-start",
        backgroundColor: "#1E3A5F",
        borderRadius: 12,
        padding: 16,
        gap: 12,
    },
    infoText: {
        flex: 1,
        fontSize: 14,
        color: "#BBF7D0",
        lineHeight: 20,
    },
    bottomContainer: {
        paddingHorizontal: 20,
        paddingTop: 12,
        backgroundColor: "#0F172A",
    },
    createButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#3B82F6",
        borderRadius: 12,
        height: 52,
        gap: 8,
        marginBottom: 12,
    },
    buttonDisabled: {
        opacity: 0.7,
    },
    createButtonText: {
        fontSize: 16,
        fontWeight: "600",
        color: "#FFFFFF",
    },
    cancelButton: {
        alignItems: "center",
        justifyContent: "center",
        height: 44,
    },
    cancelButtonText: {
        fontSize: 16,
        fontWeight: "500",
        color: "#94A3B8",
    },
});