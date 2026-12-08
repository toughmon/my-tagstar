import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, RADIUS } from '@/constants/theme';

interface StitchSwitchProps {
  label: string;
  labelColor?: string;
  value: boolean;
  onValueChange: (next: boolean) => void;
  activeVariant?: 'primary' | 'secondary';
}

export function StitchSwitch({
  label,
  labelColor = COLORS.onSurfaceVariant,
  value,
  onValueChange,
  activeVariant = 'primary',
}: StitchSwitchProps) {
  const activeTrackBg = activeVariant === 'secondary' ? COLORS.secondary : COLORS.primary;
  const activeThumbBg = activeVariant === 'secondary' ? COLORS.onSecondary : COLORS.onPrimary;

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={label}
      onPress={() => onValueChange(!value)}
      style={styles.row}
      hitSlop={6}
    >
      <Text style={[styles.label, { color: labelColor }]}>{label}</Text>
      <View
        style={[
          styles.track,
          value
            ? { backgroundColor: activeTrackBg, borderColor: activeTrackBg }
            : styles.trackInactive,
        ]}
      >
        <View
          style={[
            styles.thumb,
            value
              ? { backgroundColor: activeThumbBg, transform: [{ translateX: 20 }] }
              : styles.thumbInactive,
          ]}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.1,
  },
  track: {
    width: 44,
    height: 24,
    borderRadius: RADIUS.full,
    padding: 3,
    borderWidth: 1,
    justifyContent: 'center',
  },
  trackInactive: {
    backgroundColor: COLORS.surfaceContainerHigh,
    borderColor: COLORS.outline,
  },
  thumb: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  thumbInactive: {
    backgroundColor: COLORS.onSurfaceVariant,
  },
});
