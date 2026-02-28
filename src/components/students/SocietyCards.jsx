import Ionicons from '@expo/vector-icons/Ionicons';
import { Image, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';


const SocietyCards = ({
    title,
    description,
    isMember = false,
    onActionPress,
    onLeavePress,
    onPress,
    imageUri = null,
    iconName = 'people-outline',
    iconColor = '#3B82F6',
}) => {
    return (
        <Pressable
            style={styles.card}
            onPress={onPress}
            activeOpacity={0.9}
        >
            {/* Image/Icon Container */}
            <View style={[styles.iconContainer, !imageUri && { backgroundColor: `${iconColor}15` }]}>
                {imageUri ? (
                    <Image source={{ uri: imageUri }} style={styles.image} />
                ) : (
                    <Ionicons name={iconName} size={32} color={iconColor} />
                )}
            </View>

            {/* Text Content */}
            <View style={styles.textContainer}>
                <Text style={styles.title} numberOfLines={1}>{title}</Text>
                <Text style={styles.description} numberOfLines={3}>
                    {description}
                </Text>
            </View>

            {/* Action Button */}
            <Pressable  
                style={[
                    styles.button,
                    isMember ? styles.memberButton : styles.joinButton
                ]}
                onPress={onActionPress}
                activeOpacity={0.8}
            >
                {isMember && (
                    <Ionicons name="checkmark-circle" size={16} color="#3B82F6" style={styles.buttonIcon} />
                )}
                <Text style={[
                    styles.buttonText,
                    isMember ? styles.memberText : styles.joinText
                ]}>
                    {isMember ? 'Member' : 'Join Society'}
                </Text>
            </Pressable>
            {isMember && (
                <Pressable style={styles.button} onPress={onLeavePress}>
                    <Text style={styles.leaveText}>Leave Society</Text>
                </Pressable>
            )}
        </Pressable>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#1E293B', // Dark card background
        borderRadius: 20,
        padding: 20,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.2, // Stronger shadow for dark theme
        shadowRadius: 20,
        elevation: 4,
        width: '47%', // For 2-column grid with gap
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#334155', // Dashboard-consistent border
    },
    leaveText: {
        color: '#dc1313ff',
        fontSize: 14,
        fontWeight: '700',
    },
    iconContainer: {
        width: 70,
        height: 70,
        borderRadius: 35,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
        overflow: 'hidden', // Ensure image stays circular
    },
    image: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    textContainer: {
        alignItems: 'center',
        marginBottom: 20,
        height: 80, // Fixed height for alignment
    },
    title: {
        fontSize: 16,
        fontWeight: '800',
        color: '#F8FAFC', // Light title
        textAlign: 'center',
        marginBottom: 8,
    },
    description: {
        fontSize: 12,
        color: '#94A3B8', // Muted text
        textAlign: 'center',
        lineHeight: 18,
    },
    button: {
        width: '100%',
        height: 44,
        borderRadius: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    joinButton: {
        backgroundColor: '#3B82F6', // Brighter blue for primary action
        shadowColor: '#3B82F6',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    memberButton: {
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        borderWidth: 1,
        borderColor: 'rgba(59, 130, 246, 0.2)',
    },
    buttonText: {
        fontSize: 14,
        fontWeight: '700',
    },
    joinText: {
        color: '#fff',
    },
    memberText: {
        color: '#3B82F6',
    },
    buttonIcon: {
        marginRight: 6,
    },
});

export default SocietyCards;
