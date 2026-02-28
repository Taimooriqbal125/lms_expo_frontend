// StatCard.tsx
import { StyleSheet, Text, View } from 'react-native';


const SummaryCards = ({
    value,
    label,
    valueColor = '#3B82F6',
    labelColor = '#94A3B8',
}) => {
    return (
        <View style={styles.card}>
            <Text style={[styles.value, { color: valueColor }]}>{value}</Text>
            <Text style={[styles.label, { color: labelColor }]}>{label}</Text>
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#1E293B',
        borderRadius: 20,
        paddingVertical: 20,
        paddingHorizontal: 12,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#334155',
        flex: 1,
        minHeight: 110,
    },
    value: {
        fontSize: 24,
        fontWeight: '800',
        marginBottom: 4,
    },
    label: {
        fontSize: 13,
        fontWeight: '600',
        textAlign: 'center',
    },
});

export default SummaryCards;