// UserListItem.tsx
import Ionicons from '@expo/vector-icons/Ionicons';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const UserListCard = ({
    name,
    email,
    role = null,
    avatarUri = null,
    onIconPress,
    roleBgColor = '#007AFF',
    roleTextColor = '#fff',
    theme = 'dark',
    iconName = null,
    timestamp = null,        // New: "2m ago", "14:30", etc.
    accentColor = null,      // New: left border color for activity status
    leftIcon = null,          // New: Ionicons name for action type (if no avatar)
    iconColor = 'red'
}) => {
    const isDark = theme === 'dark';
    const colors = {
        bg: isDark ? '#1E293B' : '#FFFFFF',
        border: isDark ? '#334155' : '#E2E8F0',
        text: isDark ? '#F8FAFC' : '#1E293B',
        subtext: isDark ? '#94A3B8' : '#64748B',
        icon: isDark ? '#94A3B8' : '#64748B',
        placeholder: isDark ? '#64748B' : '#F1F5F9'
    };

    return (
        <View style={[
            styles.container,
            { backgroundColor: colors.bg, borderColor: colors.border },
            accentColor && { borderLeftWidth: 4, borderLeftColor: accentColor }
        ]}>
            {/* Avatar or Icon or Bullet */}
            <View style={styles.avatarContainer}>
                {avatarUri ? (
                    <View style={styles.avatar}>
                        <Image source={{ uri: avatarUri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
                    </View>
                ) : leftIcon ? (
                    <View style={styles.bulletContainer}>
                        <Ionicons name={leftIcon} size={20} color={accentColor || colors.subtext} />
                    </View>
                ) : (
                    <View style={styles.bulletContainer}>
                        <Ionicons name="icon" size={24} color={colors.subtext} />
                    </View>
                )}
            </View>

            {/* Text Content */}
            <View style={styles.textContainer}>
                <View style={styles.headerRow}>
                    <View style={styles.nameRow}>
                        <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>{name}</Text>
                        {role && (
                            <View style={[styles.roleBadge, { backgroundColor: roleBgColor }]}>
                                <Text style={[styles.roleText, { color: roleTextColor }]}>{role}</Text>
                            </View>
                        )}
                    </View>
                    {timestamp && (
                        <Text style={[styles.timestamp, { color: colors.subtext }]}>{timestamp}</Text>
                    )}
                </View>
                <Text style={[styles.email, { color: colors.subtext }]} numberOfLines={1}>{email}</Text>
            </View>

            {/* Menu Icon */}
            {iconName && (
                <TouchableOpacity
                    onPress={onIconPress}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    style={styles.iconButton}
                >
                    <Ionicons name={iconName} size={20} color={iconColor} />
                </TouchableOpacity>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 12,
        borderWidth: 0.5,
        overflow: 'hidden', // Required for left accent border
    },
    avatarContainer: {
        width: 40,
        height: 40,
        marginRight: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    bulletContainer: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        overflow: 'hidden',
    },
    textContainer: {
        flex: 1,
        minWidth: 0,
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    nameRow: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginRight: 8,
    },
    name: {
        fontSize: 15,
        fontWeight: '600',
    },
    timestamp: {
        fontSize: 12,
    },
    roleBadge: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
    },
    roleText: {
        fontSize: 11,
        fontWeight: '600',
        textTransform: 'uppercase',
    },
    email: {
        fontSize: 13,
        marginTop: 2,
    },
    iconButton: {
        marginLeft: 8,
    }
});

export default UserListCard;