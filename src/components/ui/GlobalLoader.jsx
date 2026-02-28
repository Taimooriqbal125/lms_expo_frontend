import { ActivityIndicator, Modal, StyleSheet, View } from 'react-native';
import { useSelector } from 'react-redux';

export default function GlobalLoader() {
    const { isGlobalLoading } = useSelector((state) => state.ui);

    return (
        <Modal transparent animationType="fade" visible={isGlobalLoading}>
            <View style={styles.overlay}>
                <View style={styles.loaderCard}>
                    <ActivityIndicator size="large" color="#3B82F6" />
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(15, 23, 42, 0.7)', // Sleek dark glassmorphism
        justifyContent: 'center',
        alignItems: 'center',
    },
    loaderCard: {
        padding: 24,
        backgroundColor: '#1E293B',
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#334155',
        // Suble shadow for elevation
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
        elevation: 8,
    },
});