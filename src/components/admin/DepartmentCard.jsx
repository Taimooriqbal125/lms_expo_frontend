import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { theme } from '../../utils/theme';

const DepartmentCard = ({
  departmentName,
  departmentCode,
  hodName,
  programs = [],
  onHODPress,
  onPress,
  onProgramPress,
  onProgramDeletePress,
  status,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  // Status Badge Logic
  const isActive = status === 'active';
  const badgeStyle = isActive ? styles.statusBadgeActive : styles.statusBadgeInactive;
  const dotStyle = isActive ? styles.statusDotActive : styles.statusDotInactive;
  const textStyle = isActive ? styles.statusTextActive : styles.statusTextInactive;

  return (
    <View style={styles.card}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.departmentName}>{departmentName}</Text>
          <View style={[styles.statusBadge, badgeStyle]}>
            <View style={[styles.statusDot, dotStyle]} />
            <Text style={[styles.statusText, textStyle]}>
              {status?.toUpperCase() || 'UNKNOWN'}
            </Text>
          </View>
          <TouchableOpacity onPress={onPress} style={styles.editButton}>
            <Ionicons name="create-outline" size={24} color={theme.colors.primary} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.hodRow}>
        <Ionicons name="person-circle-outline" size={18} color={theme.colors.text} />
        <Text style={styles.hodText}>HOD: {hodName || 'Not Assigned'}</Text>
        <TouchableOpacity onPress={onHODPress} style={styles.editIcon}>
          <Ionicons name="arrow-redo-outline" size={18} color={theme.colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Divider */}
      <View style={styles.divider} />

      {/* Associated Programs Section */}
      <TouchableOpacity
        style={styles.sectionHeader}
        onPress={() => setIsExpanded(!isExpanded)}
      >
        <Text style={styles.sectionTitle}>ASSOCIATED PROGRAMS</Text>
        <Ionicons
          name={isExpanded ? 'chevron-up' : 'chevron-down'}
          size={20}
          color={theme.colors.text}
        />
      </TouchableOpacity>

      {/* Programs List (conditionally rendered) */}
      {isExpanded && (
        <View style={styles.programsList}>
          {programs.length > 0 ? (
            programs.map((program) => (
              <View key={program.id} style={styles.programCard}>
                <View style={styles.programInfo}>
                  <Text style={styles.programTitle}>{program.title}</Text>
                  <Text style={styles.programLevel}>{program.duration}</Text>
                </View>
                <View style={styles.actionButtons}>
                  <TouchableOpacity onPress={() => onProgramDeletePress && onProgramDeletePress(program.id)}>
                    <Ionicons name="trash-outline" size={18} color={theme.colors.error} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => onProgramPress && onProgramPress(program)}>
                    <Ionicons name="create-outline" size={18} color={theme.colors.primary} />
                  </TouchableOpacity>
                </View>
              </View>
            ))
          ) : (
            <Text style={styles.noProgramsText}>No programs associated</Text>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    borderColor: theme.colors.border,
    borderWidth: 0.3,
    marginVertical: theme.spacing.sm,
    marginHorizontal: theme.spacing.md,
  },
  header: {
    flexDirection: 'column',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerContent: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    alignItems: 'center',
    width: '100%',
  },
  departmentName: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.text,
    flex: 1,
  },
  departmentCode: {
    fontSize: 12,
    color: theme.colors.primary,
    marginTop: 2,
    backgroundColor: '#e6f0ff', // Consider adding a subtle tint to theme if needed
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 4,
    alignSelf: 'flex-start',
    fontWeight: 'bold',
  },
  editButton: {
    alignItems: 'flex-end',
  },
  hodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
  },
  hodText: {
    fontSize: 13,
    color: theme.colors.text,
  },
  editIcon: {
    marginLeft: 4,
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.border,
    marginVertical: theme.spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  programsList: {
    marginTop: theme.spacing.sm,
  },
  programCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.sm,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.sm,
    borderColor: theme.colors.border,
    borderWidth: 0.3,
    marginBottom: theme.spacing.sm,
  },
  programInfo: {
    flex: 1,
  },
  programTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: theme.colors.text,
  },
  programLevel: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  actionButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  noProgramsText: {
    color: theme.colors.textMuted,
    fontStyle: 'italic',
    fontSize: 12,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 2,
    borderRadius: theme.borderRadius.md,
    gap: 4,
    borderWidth: 1,
  },
  statusBadgeActive: {
    backgroundColor: '#DCFCE7', // Keep specific status colors for now or move to theme
    borderColor: theme.colors.success,
  },
  statusBadgeInactive: {
    backgroundColor: '#F1F5F9',
    borderColor: theme.colors.textSecondary,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusDotActive: {
    backgroundColor: theme.colors.success,
  },
  statusDotInactive: {
    backgroundColor: theme.colors.textSecondary,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '700',
  },
  statusTextActive: {
    color: '#166534',
  },
  statusTextInactive: {
    color: '#475569',
  },
});

export default DepartmentCard;