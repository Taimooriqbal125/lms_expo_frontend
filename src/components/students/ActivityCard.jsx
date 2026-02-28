import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';

const ActivityCard = ({
    title,
    subtitle,
    iconName,
    iconBgColor,
    iconColor = '#fff',
    rightContent
}) => {
    return (
        <View style={styles.card}>
            <View style={[styles.iconContainer, { backgroundColor: iconBgColor }]}>
                <Ionicons name={iconName} size={20} color={iconColor} />
            </View>
            <View style={styles.textContainer}>
                <Text style={styles.title}>{title}</Text>
                <Text style={styles.subtitle}>{subtitle}</Text>
            </View>
            {rightContent && (
                <View style={styles.rightContainer}>
                    <Text style={styles.rightText}>{rightContent}</Text>
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1E293B',
        padding: 12,
        borderRadius: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#334155',
    },
    iconContainer: {
        width: 45,
        height: 45,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    textContainer: {
        flex: 1,
    },
    title: {
        fontSize: 15,
        fontWeight: '700',
        color: '#F8FAFC',
    },
    subtitle: {
        fontSize: 12,
        color: '#94A3B8',
        marginTop: 2,
    },
    rightContainer: {
        marginLeft: 10,
    },
    rightText: {
        fontSize: 14,
        fontWeight: '800',
        color: '#10B981',
    },
});

export default ActivityCard;
