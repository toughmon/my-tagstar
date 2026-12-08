import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, PokemonType, TYPE_META } from '@/constants/theme';

interface TypeBadgeProps {
  type: PokemonType;
  suffix?: string;
  size?: 'sm' | 'md';
}

export function TypeBadge({ type, suffix, size = 'sm' }: TypeBadgeProps) {
  const meta = TYPE_META[type];
  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: meta.color },
        size === 'md' && styles.badgeMd,
      ]}
    >
      <Text style={[styles.text, size === 'md' && styles.textMd]}>
        {meta.label}
        {suffix ? ` ${suffix}` : ''}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  badgeMd: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  text: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '700',
  },
  textMd: {
    fontSize: 13,
    fontWeight: '800',
  },
});
