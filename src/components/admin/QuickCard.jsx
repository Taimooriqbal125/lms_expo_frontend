// QuickCard.jsx
import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text } from 'react-native';
import { theme } from '../../utils/theme';


export const QuickCard = ({
  handlePress,
  label = 'Add User',
  iconColor = theme.colors.primary,
  textColor = theme.colors.text,
  iconSize = 22,
  accessibilityLabel = 'Add User',
  iconName = 'person-add-sharp',
}) => {

  return (
    <Pressable
      onPress={handlePress}
      android_ripple={{ color: theme.colors.border, borderless: true }}
      style={styles.container}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
    >
      <Ionicons name={iconName} size={iconSize} color={iconColor} />
      <Text style={[styles.text, { color: textColor }]}>{label}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderWidth: 0.6,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  text: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 12,
    lineHeight: 24,
  },
});