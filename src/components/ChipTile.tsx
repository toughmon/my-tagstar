import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, TYPE_META } from '@/constants/theme';
import { SixStarChip } from '@/data/chips';
import { TypeBadge } from '@/components/TypeBadge';

interface ChipTileProps {
  chip: SixStarChip;
  acquired: boolean;
  onPress: () => void;
}

export function ChipTile({ chip, acquired, onPress }: ChipTileProps) {
  const moveColor = TYPE_META[chip.moveType].color;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        acquired ? styles.cardAcquired : styles.cardUnacquired,
        acquired && { borderColor: COLORS.gold },
        pressed && styles.cardPressed,
      ]}
    >
      <View style={styles.topRow}>
        <Text style={[styles.seriesTag, acquired && styles.seriesTagAcquired]}>
          {chip.series}탄
        </Text>
        <View style={[styles.checkCircle, acquired && styles.checkCircleActive]}>
          <Ionicons
            name={acquired ? 'star' : 'ellipse-outline'}
            size={12}
            color={acquired ? '#0B0E17' : COLORS.textMuted}
          />
        </View>
      </View>

      <View style={[styles.artworkBox, { borderColor: acquired ? moveColor : COLORS.border }]}>
        {chip.imageSource ? (
          <Image
            source={chip.imageSource}
            style={[styles.chipImage, !acquired && styles.dimmedImage]}
            resizeMode="contain"
          />
        ) : (
          <View style={styles.placeholderInner}>
            <Text style={[styles.starsText, !acquired && styles.mutedText]}>★★★★★★</Text>
            <Text style={[styles.codeText, !acquired && styles.mutedText]}>{chip.code}</Text>
            {chip.gimmick ? (
              <View style={[styles.gimmickPill, !acquired && styles.gimmickMuted]}>
                <Text style={styles.gimmickText}>{chip.gimmick}</Text>
              </View>
            ) : null}
          </View>
        )}
      </View>

      <Text
        numberOfLines={1}
        style={[styles.name, !acquired && styles.nameUnacquired]}
      >
        {chip.nameKo}
      </Text>

      <View style={[styles.badgeRow, !acquired && styles.dimmedBadge]}>
        <TypeBadge type={chip.moveType} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    aspectRatio: 0.66,
    borderRadius: 14,
    padding: 8,
    borderWidth: 1.5,
    justifyContent: 'space-between',
  },
  cardAcquired: {
    backgroundColor: '#192038',
    shadowColor: COLORS.gold,
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  cardUnacquired: {
    backgroundColor: '#111522',
    borderColor: '#1E253B',
    opacity: 0.5,
  },
  cardPressed: {
    transform: [{ scale: 0.97 }],
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  seriesTag: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.textMuted,
  },
  seriesTagAcquired: {
    color: COLORS.cyan,
  },
  checkCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1A2035',
  },
  checkCircleActive: {
    backgroundColor: COLORS.gold,
  },
  artworkBox: {
    flex: 1,
    marginVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    backgroundColor: '#0D111C',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  chipImage: {
    width: '100%',
    height: '100%',
  },
  dimmedImage: {
    opacity: 0.35,
  },
  placeholderInner: {
    alignItems: 'center',
    gap: 4,
  },
  starsText: {
    fontSize: 9,
    color: COLORS.gold,
    letterSpacing: 1,
  },
  codeText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  mutedText: {
    color: COLORS.textMuted,
  },
  gimmickPill: {
    marginTop: 2,
    backgroundColor: COLORS.purple,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  gimmickMuted: {
    backgroundColor: '#334155',
  },
  gimmickText: {
    color: COLORS.white,
    fontSize: 9,
    fontWeight: '700',
  },
  name: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: 4,
  },
  nameUnacquired: {
    color: COLORS.textSecondary,
  },
  badgeRow: {
    alignItems: 'center',
  },
  dimmedBadge: {
    opacity: 0.65,
  },
});
