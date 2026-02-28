import { MaterialIcon } from '@/components/ui/MaterialIcon'
import { Pressable, StyleSheet, Text, View } from 'react-native'

export default function AdminSocietyButton({ onPress, title, subtitle, iconName = "event" }) {
    return (
        <Pressable
            style={styles.container}
            onPress={onPress}
        >
            <View style={styles.content}>
                <View style={styles.iconContainer}>
                    <MaterialIcon name={iconName} size={24} color="#fff" />
                </View>
                <View style={styles.textContainer}>
                    <Text style={styles.title}>{title}</Text>
                    <Text style={styles.subtitle}>{subtitle}</Text>
                </View>
            </View>
            <MaterialIcon name="chevron-right" size={24} color="#fff" />
        </Pressable>
    )
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#3B82F6',
        borderRadius: 16,
        padding: 16,
        marginTop: 16,
    },
    content: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        flex: 1,
    },
    iconContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    textContainer: {
        flex: 1,
    },
    title: {
        fontSize: 16,
        fontWeight: '700',
        color: '#fff',
    },
    subtitle: {
        fontSize: 13,
        color: '#E0F2FE',
        marginTop: 2,
    },
})