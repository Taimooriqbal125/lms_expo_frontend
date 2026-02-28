import { StyleSheet, Text, View } from 'react-native';
import { theme } from '../../utils/theme';

const StatsCard = ({
  title,
  value,
  change,
  bgColor = theme.colors.primary,
  titleColor = theme.colors.text,
  valueColor = theme.colors.text,
  changeBgColor = 'rgba(255, 255, 255, 0.2)',
  changeTextColor = theme.colors.text,
  bottomIndicators = [
    { type: 'shortBar', width: 32, height: 8, opacity: 0.2 },
    { type: 'pill', width: 16, height: 16, opacity: 0.3 },
    { type: 'pill', width: 16, height: 16, opacity: 0.4 },
    { type: 'circle', width: 30, height: 30, opacity: 0.5 },
    { type: 'pill', width: 16, height: 16, opacity: 0.3 },
  ],
}) => {
  const renderIndicator = (indicator, index) => {
    const indicatorStyle = {
      width: indicator.width,
      height: indicator.height,
      backgroundColor: `rgba(255, 255, 255, ${indicator.opacity})`,
      borderRadius: indicator.type === 'circle' ? indicator.width / 2 : 100,
    };

    return <View key={index} style={[styles.indicator, indicatorStyle]} />;
  };

  return (
    <View style={[styles.container, { backgroundColor: bgColor }]}>
      {/* Title */}
      <Text style={[styles.title, { color: titleColor }]}>{title}</Text>

      {/* Value + Change */}
      <View style={styles.valueRow}>
        <Text style={[styles.value, { color: valueColor }]}>
          {typeof value === 'number' ? value.toLocaleString() : value}
        </Text>
        <View style={[styles.changeBadge, { backgroundColor: changeBgColor }]}>
          <Text style={[styles.changeText, { color: changeTextColor }]}>{change}</Text>
        </View>
      </View>

      {/* Configurable bottom indicators */}
      <View style={styles.bottomRow}>
        {bottomIndicators.map(renderIndicator)}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: 140,
    height: 140,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    justifyContent: 'space-between',
    flex: 1,
  },
  title: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  value: {
    fontSize: 24,
    fontWeight: '700',
    lineHeight: 32,
  },
  changeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  changeText: {
    fontSize: 12,
    fontWeight: '500',
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
  },
  indicator: {
    borderRadius: 100,
  },
});

export default StatsCard;