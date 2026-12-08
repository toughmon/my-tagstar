import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PokemonType, RADIUS, TYPE_META } from '@/constants/theme';

interface TypeBadgeProps {
  type: PokemonType;
  suffix?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
}

export function TypeBadge({ type, suffix, size = 'sm' }: TypeBadgeProps) {
  const meta = TYPE_META[type];
  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: meta.color },
        size === 'xs' && styles.badgeXs,
        size === 'md' && styles.badgeMd,
        size === 'lg' && styles.badgeLg,
      ]}
    >
      <Text
        style={[
          styles.text,
          { color: meta.textColor },
          size === 'xs' && styles.textXs,
          size === 'md' && styles.textMd,
          size === 'lg' && styles.textLg,
        ]}
      >
        {meta.label}
        {suffix ? ` ${suffix}` : ''}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.sm,
  },
  badgeXs: {
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 4,
  },
  badgeMd: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADIUS.sm,
  },
  badgeLg: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.sm,
  },
  text: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  textXs: {
    fontSize: 10,
    fontWeight: '700',
  },
  textMd: {
    fontSize: 12,
    fontWeight: '700',
  },
  textLg: {
    fontSize: 14,
    fontWeight: '800',
  },
});
