// IconCard.tsx
import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';



const QuickLinkIcons = ({
    icon,
    title,
    iconColor = '#3B82F6',
    bgColor = 'rgba(255, 255, 255, 0.05)',
    titleColor = '#F8FAFC',
    ScreenName,
}) => {
    const router = useRouter();
    return (
        <Pressable style={styles.container} onPress={() => router.push(ScreenName)}>
            <View style={[styles.circle, { backgroundColor: bgColor }]}>
                <Ionicons name={icon} size={28} color={iconColor} />
            </View>
            <Text style={[styles.title, { color: titleColor }]}>{title}</Text>
        </Pressable>
    );
};

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 10,
        flex: 1,
    },
    circle: {
        width: 65,
        height: 65,
        borderRadius: 33,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 10,
        borderWidth: 1,
        borderColor: '#334155',
    },
    title: {
        fontSize: 13,
        fontWeight: '700',
        textAlign: 'center',
    },
});

export default QuickLinkIcons;