import Ionicons from '@expo/vector-icons/Ionicons';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { theme } from '../../utils/theme';

const EventCard = ({
    title,
    date,
    tag = 'TECH',
    image,
    onPressManage,
    onPressDelete,
    showActions = false,
    showDelete = true, // set to false on instructor screens to hide delete button
    time,
    variant = 'standard', // 'standard' | 'overlay'
}) => {
    const isOverlay = variant === 'overlay';

    if (isOverlay) {
        return (
            <View style={[styles.card, styles.overlayCard]}>
                {image ? (
                    <Image source={{ uri: image }} style={styles.absoluteImage} resizeMode="cover" />
                ) : (
                    <View style={[styles.absoluteImage, { backgroundColor: theme.colors.background }]} />
                )}

                {/* Dark Overlay for text legibility */}
                <View style={styles.darkOverlay} />

                <View style={styles.overlayContent}>
                    {tag && (
                        <View style={styles.overlayTag}>
                            <Text style={styles.overlayTagText}>{tag}</Text>
                        </View>
                    )}
                    <Text style={styles.overlayTitle} numberOfLines={2}>{title}</Text>

                    <View style={styles.overlayDateRow}>
                        <Ionicons name="calendar-outline" size={12} color="rgba(255,255,255,0.8)" />
                        <Text style={styles.overlayDateText}>{time}</Text>

                        <View style={styles.dot} />
                        <Text style={styles.overlayDateText}>{date}</Text>


                    </View>
                </View>
            </View>
        );
    }

    return (
        <View style={styles.card}>
            {/* Banner */}
            <View style={[styles.banner, { backgroundColor: theme.colors.background }]}>
                {image ? (
                    <Image source={{ uri: image }} style={styles.bannerImage} resizeMode="cover" />
                ) : (
                    <View style={styles.bannerPlaceholder} />
                )}
            </View>

            {/* Content */}
            <View style={styles.content}>
                <View style={styles.headerRow}>
                    <Text style={styles.title}>{title}</Text>
                    {tag && (
                        <View style={styles.tag}>
                            <Text style={styles.tagText}>{tag}</Text>
                        </View>
                    )}
                </View>

                <View style={styles.dateRow}>
                    <View style={styles.dateItem}>
                        <Ionicons name="calendar-outline" size={14} color={theme.colors.textSecondary} />
                        <Text style={styles.dateText}>{date}</Text>
                    </View>
                    <View style={styles.dateItem}>
                        <Ionicons name="time-outline" size={14} color={theme.colors.textSecondary} />
                        <Text style={styles.dateText}>{time}</Text>
                    </View>
                </View>

                {showActions && (
                    <View style={styles.actionRow}>
                        <TouchableOpacity
                            style={[styles.manageButton, !showDelete && styles.manageButtonFull]}
                            onPress={onPressManage}
                            activeOpacity={0.8}
                        >
                            <Ionicons name="settings-outline" size={18} color={theme.colors.text} />
                            <Text style={styles.manageText}>Manage</Text>
                        </TouchableOpacity>
                        {showDelete && (
                            <TouchableOpacity
                                style={styles.deleteButton}
                                onPress={onPressDelete}
                                activeOpacity={0.8}
                            >
                                <Ionicons name="trash-outline" size={18} color={theme.colors.text} />
                                <Text style={styles.manageText}>Delete</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                )}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: theme.colors.surface,
        borderRadius: 16,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 12,
        elevation: 5,
    },
    // Overlay Specific Styles
    overlayCard: {
        width: 280,
        height: 180,
    },
    absoluteImage: {
        ...StyleSheet.absoluteFillObject,
    },
    darkOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    overlayContent: {
        flex: 1,
        justifyContent: 'flex-end',
        padding: 16,
    },
    overlayTag: {
        marginBottom: 4,
    },
    overlayTagText: {
        fontSize: 10,
        fontWeight: '900',
        color: theme.colors.primary,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    overlayTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: theme.colors.text,
        marginBottom: 8,
    },
    overlayDateRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    overlayDateText: {
        fontSize: 12,
        color: 'rgba(248, 250, 252, 0.9)',
        fontWeight: '500',
    },
    dot: {
        width: 4,
        height: 4,
        borderRadius: 2,
        backgroundColor: 'rgba(248, 250, 252, 0.5)',
    },
    // Standard Styles
    banner: {
        height: 120,
        backgroundColor: theme.colors.background,
    },
    bannerPlaceholder: {
        flex: 1,
    },
    bannerImage: {
        width: '100%',
        height: '100%',
    },
    content: {
        padding: 16,
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
        flexWrap: 'wrap',
    },
    title: {
        fontSize: 18,
        fontWeight: '700',
        color: theme.colors.text,
    },
    tag: {
        backgroundColor: 'rgba(59, 130, 246, 0.1)', // Keep transparent/tint styles manual if needed
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: 'rgba(59, 130, 246, 0.2)',
        flexShrink: 0,
    },
    tagText: {
        fontSize: 12,
        fontWeight: '600',
        color: theme.colors.primary,
        textTransform: 'uppercase',
    },
    dateRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 16,
    },
    dateItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6
    },
    dateText: {
        fontSize: 13,
        color: theme.colors.textSecondary,
    },
    actionRow: {
        paddingVertical: 10,
        flexDirection: 'row',
        gap: 10,
        justifyContent: 'space-between',
    },
    manageButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: theme.colors.primary,
        paddingVertical: 12,
        borderRadius: 8,
        flex: 1
    },
    manageButtonFull: {
        flex: 1, // already flex:1 but this makes intent explicit when delete is hidden
    },
    deleteButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: theme.colors.error,
        paddingVertical: 12,
        borderRadius: 8,
        flex: 1
    },
    manageText: {
        marginLeft: 8,
        fontSize: 15,
        fontWeight: '600',
        color: theme.colors.text,
    },
});

export default EventCard;