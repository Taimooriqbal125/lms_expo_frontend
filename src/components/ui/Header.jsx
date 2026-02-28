import { StyleSheet, Text, View, Pressable } from 'react-native'
import React from 'react'
import { useRouter } from 'expo-router';
import { MaterialIcon } from './MaterialIcon';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function Header({ title }) {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    return (
        <View>
            <View style={[styles.header, { paddingTop: insets.top }]}>
                <Pressable style={styles.backButton} onPress={() => router.back()}>
                    <MaterialIcon name="arrow-back" size={24} color="#F8FAFC" />
                </Pressable>
                <Text style={styles.headerTitle}>{title}</Text>
                <View style={styles.headerRight} />
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 16,
        paddingBottom: 12,
        backgroundColor: "#0F172A",
        borderBottomWidth: 1,
        borderBottomColor: "#1E293B",
    },
    backButton: {
        width: 40,
        height: 40,
        justifyContent: "center",
        alignItems: "flex-start",
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: "600",
        color: "#F8FAFC",
    },
    headerRight: {
        width: 40,
    },
})