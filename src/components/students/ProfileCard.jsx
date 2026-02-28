// ProfileBadgeCard.tsx
import { StyleSheet, Text, View } from 'react-native';



const ProfileCard = ({
    name,
    id,
    programCode,
    department,
    avatarUri,
    bgColor = '#1E293B',
    textColor = '#FFFFFF',
    programBgColor = 'rgba(255, 255, 255, 0.1)',
    programTextColor = '#3B82F6',
}) => {
    return (
        <View style={[styles.card, { backgroundColor: bgColor }]}>
            {/* Avatar Container */}
            <View style={styles.imageWrapper}>
                <View style={styles.avatarContainer}>
                    {avatarUri ? (
                        <Image
                            source={{ uri: avatarUri }}
                            style={styles.avatar}
                            resizeMode="cover"
                        />
                    ) : (
                        <View style={[styles.avatar, styles.avatarPlaceholder]}>
                            <Ionicons name="person" size={40} color="rgba(255,255,255,0.3)" />
                        </View>
                    )}
                </View>
            </View>

            {/* Text & Badges */}
            <View style={styles.textContainer}>
                <Text style={[styles.name, { color: textColor }]}>{name}</Text>
                <Text style={[styles.id, { color: '#94A3B8' }]}>{id}</Text>

                <View style={styles.badgeRow}>
                    <View style={[styles.programBadge, { backgroundColor: programBgColor }]}>
                        <Text style={[styles.programText, { color: programTextColor }]}>{programCode}</Text>
                    </View>
                    <Text style={[styles.departmentText, { color: '#94A3B8' }]} numberOfLines={1}>
                        {department}
                    </Text>
                </View>
            </View>
        </View>
    );
};

// Imports
import Ionicons from '@expo/vector-icons/Ionicons';
const Image = require('react-native').Image;

const styles = StyleSheet.create({
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 20,
        borderRadius: 24,
        borderWidth: 1,
        borderColor: '#334155',
        marginVertical: 10,
    },
    imageWrapper: {
        // No shadow in dark theme cards usually looks cleaner, or very subtle
    },
    avatarContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        borderWidth: 2,
        borderColor: '#334155',
        marginRight: 16,
        overflow: 'hidden',
        backgroundColor: '#0F172A',
    },
    avatar: {
        width: '100%',
        height: '100%',
    },
    avatarPlaceholder: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    textContainer: {
        flex: 1,
        justifyContent: 'center',
    },
    name: {
        fontSize: 22,
        fontWeight: '800',
        letterSpacing: 0.5,
    },
    id: {
        fontSize: 14,
        fontWeight: '500',
        marginTop: 2,
        marginBottom: 10,
    },
    badgeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    programBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: 'rgba(59, 130, 246, 0.3)',
    },
    programText: {
        fontSize: 12,
        fontWeight: '700',
        textTransform: 'uppercase',
    },
    departmentText: {
        fontSize: 13,
        fontWeight: '500',
        fontStyle: 'italic',
        flex: 1,
    },
});

export default ProfileCard;