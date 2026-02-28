import ScreenLayout from '@/components/ui/Screenlayout';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSelector } from 'react-redux';

export default function SocietyDetail() {
    const { id } = useLocalSearchParams();
    const router = useRouter();

    // Find society from store
    const { societies } = useSelector((state) => state.society);
    const society = societies.find(s => s.id === parseInt(id));

    if (!society) {
        return (
            <ScreenLayout>
                <Text style={{ color: '#fff' }}>Society not found</Text>
            </ScreenLayout>
        );
    }

    return (
        <ScreenLayout contentPadding={false}>
            <ScrollView showsVerticalScrollIndicator={false} style={styles.container}>
                {/* Hero Section / Banner */}
                <View style={styles.header}>
                    <Image
                        source={{ uri: society.logoUrl || 'https://via.placeholder.com/150' }}
                        style={styles.heroImage}
                        blurRadius={2}
                    />
                    <View style={styles.overlay} />

                    <View style={styles.headerContent}>
                        <View style={styles.logoContainer}>
                            <Image source={{ uri: society.logoUrl }} style={styles.logo} />
                        </View>
                        <Text style={styles.title}>{society.name}</Text>
                        <View style={styles.tagContainer}>
                            <Text style={styles.tag}>{society.category || 'Academic'}</Text>
                        </View>
                    </View>
                </View>

                {/* Info Section */}
                <View style={styles.content}>
                    <View style={styles.statsRow}>
                        <View style={[styles.statItem, { borderRightWidth: 1, borderColor: '#334155' }]}>
                            <Text style={styles.statValue}>{society._count?.members || 0}</Text>
                            <Text style={styles.statLabel}>Members</Text>
                        </View>
                        <View style={styles.statItem}>
                            <Text style={styles.statValue}>{society._count?.events || 0}</Text>
                            <Text style={styles.statLabel}>Events</Text>
                        </View>
                    </View>

                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>About Society</Text>
                        <Text style={styles.description}>{society.description}</Text>
                    </View>

                    {/* Placeholder for more content */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>What's Happening</Text>
                        <View style={styles.emptyState}>
                            <Ionicons name="calendar-outline" size={32} color="#64748B" />
                            <Text style={styles.emptyText}>Check back later for new events!</Text>
                        </View>
                    </View>
                </View>

                <View style={{ height: 100 }} />
            </ScrollView>
        </ScreenLayout>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0F172A',
    },
    header: {
        height: 200,
        position: 'relative',
        justifyContent: 'flex-end',
        paddingBottom: 10,
    },
    heroImage: {
        ...StyleSheet.absoluteFillObject,
        width: '100%',
        height: '100%',
    },
    overlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(15, 23, 42, 0.7)',
    },
    backButton: {
        position: 'absolute',
        top: 50,
        left: 20,
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(30, 41, 59, 0.8)',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 10,
    },
    headerContent: {
        alignItems: 'center',
        paddingHorizontal: 20,
    },
    logoContainer: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: '#1E293B',
        padding: 2,
        borderWidth: 3,
        borderColor: '#3B82F6',
        marginBottom: 12,
        overflow: 'hidden',
    },
    logo: {
        width: '100%',
        height: '100%',
        borderRadius: 50,
    },
    title: {
        fontSize: 24,
        fontWeight: '900',
        color: '#F8FAFC',
        textAlign: 'center',
        marginBottom: 8,
    },
    tagContainer: {
        backgroundColor: 'rgba(59, 130, 246, 0.2)',
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: 'rgba(59, 130, 246, 0.3)',
    },
    tag: {
        color: '#3B82F6',
        fontSize: 12,
        fontWeight: '700',
    },
    content: {
        padding: 20,
    },
    statsRow: {
        flexDirection: 'row',
        backgroundColor: '#1E293B',
        borderRadius: 20,
        paddingVertical: 15,
        marginBottom: 30,
        borderWidth: 1,
        borderColor: '#334155',
    },
    statItem: {
        flex: 1,
        alignItems: 'center',
    },
    statValue: {
        fontSize: 20,
        fontWeight: '800',
        color: '#F8FAFC',
    },
    statLabel: {
        fontSize: 12,
        color: '#94A3B8',
        marginTop: 2,
    },
    section: {
        marginBottom: 30,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: '#F8FAFC',
        marginBottom: 12,
    },
    description: {
        fontSize: 15,
        color: '#94A3B8',
        lineHeight: 24,
    },
    emptyState: {
        backgroundColor: '#1E293B',
        borderRadius: 20,
        padding: 30,
        alignItems: 'center',
        borderStyle: 'dashed',
        borderWidth: 1,
        borderColor: '#334155',
    },
    emptyText: {
        color: '#64748B',
        marginTop: 10,
        fontSize: 14,
    }
});