import { MaterialIcon } from '@/components/ui/MaterialIcon'
import { Pressable, StyleSheet, Text, View } from 'react-native'

/**
 * AdminHeader
 *
 * Props:
 *  - title        {string}   — Screen title text
 *  - showAdd      {boolean}  — Whether to show the blue "+" button (default true)
 *  - onAddPress   {func}     — Called when the "+" button is pressed
 */
export default function AdminHeader({ title = '', showAdd = true, onAddPress }) {
    return (
        <View style={styles.headerTop}>
            <Text style={styles.headerTitle}>{title}</Text>
            {showAdd && (
                <Pressable style={styles.addButton} onPress={onAddPress}>
                    <MaterialIcon name="add" size={24} color="#fff" />
                </Pressable>
            )}
        </View>
    )
}

const styles = StyleSheet.create({
    headerTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#F8FAFC',
    },
    addButton: {
        backgroundColor: '#3B82F6',
        width: 44,
        height: 44,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
})