import { MaterialIcon } from '@/components/ui/MaterialIcon'
import { StyleSheet, TextInput, View } from 'react-native'

/**
 * SearchBar
 *
 * Props:
 *  - value        {string}  — current search text
 *  - onChangeText {func}   — text change handler
 *  - placeholder  {string} — placeholder text (default "Search...")
 */
export default function SearchBar({ value, onChangeText, placeholder = 'Search...' }) {
    return (
        <View style={styles.container}>
            <MaterialIcon name="search" size={20} color="#94A3B8" />
            <TextInput
                style={styles.input}
                placeholder={placeholder}
                placeholderTextColor="#94A3B8"
                value={value}
                onChangeText={onChangeText}
            />
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1E293B',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#334155',
        paddingHorizontal: 16,
        height: 52,
        gap: 12,
    },
    input: {
        flex: 1,
        fontSize: 16,
        color: '#F8FAFC',
    },
})