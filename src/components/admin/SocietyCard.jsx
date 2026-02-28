// SocietyCard.jsx
import { Ionicons } from '@expo/vector-icons';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { theme } from '../../utils/theme';

const SocietyCard = ({
    title,
    subtitle,
    icon = 'people-outline',
    imageUri,
    size = 'medium',
    isActive = null,
    onPress,
    onPressDelete,
    showDelete = true, // set to false on instructor screens to hide delete button
}) => {
    const iconSize = size === 'small' ? 28 : 36;
    const titleFontSize = size === 'small' ? 16 : 18;
    const subtitleFontSize = size === 'small' ? 13 : 14;

    return (
        <View style={[styles.card, size === 'small' && styles.smallCard]}>
            <View style={[styles.statusBadge, isActive ? styles.statusActive : styles.statusInactive]}>
                <Text style={styles.statusText}>{isActive ? "Active" : "Inactive"}</Text>
            </View>
            <View style={styles.iconContainer}>
                {imageUri ? (
                    <Image source={{ uri: imageUri }} style={styles.image} />
                ) : (
                    <Ionicons name={icon} size={iconSize} color={theme.colors.primary} />
                )}
            </View>
            <Text style={[styles.title, { fontSize: titleFontSize }]}>{title}</Text>
            {subtitle && (
                <Text style={[styles.subtitle, { fontSize: subtitleFontSize }]}>{subtitle}</Text>
            )}
            <TouchableOpacity
                style={styles.manageButton}
                onPress={onPress}
                activeOpacity={0.7}
            >
                <View style={styles.buttonContent}>
                    <Ionicons name="settings-outline" size={20} color={theme.colors.text} />
                    <Text style={styles.buttonText}>Manage</Text>
                </View>
            </TouchableOpacity>
            {showDelete && (
                <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={onPressDelete}
                    activeOpacity={0.7}
                >
                    <View style={styles.buttonContent}>
                        <Ionicons name="trash-outline" size={20} color={theme.colors.text} />
                        <Text style={styles.buttonText}>Delete</Text>
                    </View>
                </TouchableOpacity>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: theme.colors.surface,
        borderRadius: 16,
        padding: 16,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: theme.colors.border,
        minWidth: 150,
        flex: 1,
        position: 'relative',
    },
    statusBadge: {
        position: 'absolute',
        top: 12,
        right: 12,
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 12,
        zIndex: 10,
    },
    statusActive: {
        backgroundColor: 'rgba(34, 197, 94, 0.2)', // Visual preference for opacity
        borderWidth: 1,
        borderColor: theme.colors.success,
    },
    statusInactive: {
        backgroundColor: 'rgba(239, 68, 68, 0.2)',
        borderWidth: 1,
        borderColor: theme.colors.error,
    },
    statusText: {
        fontSize: 10,
        fontWeight: '600',
        color: theme.colors.text,
    },
    smallCard: {
        padding: 12,
        minWidth: 130,
    },
    iconContainer: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: theme.colors.inputBackground,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
        overflow: 'hidden',
    },
    image: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    title: {
        fontWeight: '700',
        color: theme.colors.text,
        textAlign: 'center',
        marginBottom: 4,
    },
    subtitle: {
        fontSize: 14,
        color: theme.colors.textSecondary,
        textAlign: 'center',
    },
    manageButton: {
        marginTop: 12,
        backgroundColor: theme.colors.primary,
        paddingVertical: 8,
        paddingHorizontal: 20,
        borderRadius: 20,
        width: '100%',
        alignItems: 'center',
    },
    deleteButton: {
        marginTop: 12,
        backgroundColor: theme.colors.error,
        paddingVertical: 8,
        paddingHorizontal: 20,
        borderRadius: 20,
        width: '100%',
        alignItems: 'center',
    },
    buttonContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8
    },
    buttonText: {
        color: theme.colors.text,
        fontSize: 13,
        fontWeight: '600',
    },
});

export default SocietyCard;