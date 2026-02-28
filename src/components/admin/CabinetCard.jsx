// CabinetCard.jsx
import FontAwesome5 from '@expo/vector-icons/FontAwesome5';
import { Image, StyleSheet, Text, View } from 'react-native';
import { theme } from '../../utils/theme';

const CabinetCard = ({
  name,
  role,
  id,
  avatarUri,
  crownColor = theme.colors.gold,
  roleColor = theme.colors.warning,
}) => {
  return (
    <View style={styles.card}>
      {/* Avatar + Crown Badge */}
      <View style={styles.avatarContainer}>
        <View style={styles.avatarCircle}>
          {avatarUri ? (
            <Image source={{ uri: avatarUri }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarPlaceholder} />
          )}
        </View>
        <View style={[styles.crownBadge, { backgroundColor: crownColor }]}>
          <FontAwesome5 name="crown" size={12} color="#fff" />
        </View>
      </View>

      {/* Text Content */}
      <View style={styles.textContainer}>
        <Text style={styles.name}>{name}</Text>
        <Text style={[styles.role, { color: roleColor }]}>{role}</Text>
        <Text style={styles.id}>{id}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.lg,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    minWidth: 180,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: theme.spacing.md,
  },
  avatarCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: theme.colors.inputBackground, // Fallback background
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  avatar: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  avatarPlaceholder: {
    width: 48,
    height: 48,
    backgroundColor: theme.colors.border,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  crownBadge: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: theme.colors.surface,
  },
  textContainer: {
    alignItems: 'center',
    textAlign: 'center',
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: 4,
  },
  role: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  id: {
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
});

export default CabinetCard;