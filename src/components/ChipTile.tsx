import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, RADIUS, TYPE_META } from '@/constants/theme';
import { SixStarChip } from '@/data/chips';
import { TypeBadge } from '@/components/TypeBadge';

interface ChipTileProps {
  chip: SixStarChip;
  acquired: boolean;
  onPress: () => void;
}

export function ChipTile({ chip, acquired, onPress }: ChipTileProps) {
  const moveMeta = TYPE_META[chip.moveType];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: acquired }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        acquired ? styles.cardAcquired : styles.cardUnacquired,
        pressed && styles.cardPressed,
      ]}
    >
      {/* Top row: chip code + stars icon or 미획득 */}
      <View style={styles.topRow}>
        <Text style={[styles.codeText, acquired ? styles.codeOwned : styles.codeUnowned]}>
          {chip.code}
        </Text>
        {acquired ? (
          <MaterialCommunityIcons name="star-circle" size={15} color={COLORS.secondary} />
        ) : (
          <Text style={styles.unownedLabel}>미획득</Text>
        )}
      </View>

      {/* Center 3:4 artwork container */}
      <View style={styles.artworkBox}>
        {chip.imageSource ? (
          <>
            <Image
              source={chip.imageSource}
              style={[styles.chipImage, !acquired && styles.dimmedImage]}
              resizeMode="cover"
            />
            {!acquired && <View style={styles.desaturateOverlay} />}
          </>
        ) : (
          <View style={[styles.placeholderInner, !acquired && styles.dimmedPlaceholder]}>
            <View style={[styles.placeholderOrb, { borderColor: moveMeta.color }]}>
              <MaterialCommunityIcons
                name="pokeball"
                size={26}
                color={acquired ? moveMeta.color : COLORS.onSurfaceVariant}
              />
            </View>
            <Text style={styles.starsText}>★★★★★★</Text>
            {chip.gimmick ? (
              <View style={styles.gimmickPill}>
                <Text style={styles.gimmickText}>{chip.gimmick}</Text>
              </View>
            ) : null}
          </View>
        )}
      </View>

      {/* Bottom row: Pokémon name + compact move type pill */}
      <View style={styles.bottomRow}>
        <Text
          numberOfLines={1}
          style={[styles.name, acquired ? styles.nameOwned : styles.nameUnowned]}
        >
          {chip.nameKo}
        </Text>
        <View style={!acquired ? styles.dimmedBadge : undefined}>
          <TypeBadge type={chip.moveType} size="xs" />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: COLORS.surfaceContainer,
    borderRadius: RADIUS.md,
    gap: 5,
  },
  cardAcquired: {
    borderWidth: 2,
    borderColor: COLORS.secondary,
    padding: 4,
  },
  cardUnacquired: {
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    padding: 5,
  },
  cardPressed: {
    transform: [{ scale: 0.96 }],
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 3,
    paddingTop: 2,
  },
  codeText: {
    fontSize: 11,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  codeOwned: {
    color: COLORS.secondary,
  },
  codeUnowned: {
    color: COLORS.onSurfaceVariant,
  },
  unownedLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.onSurfaceVariant,
  },
  artworkBox: {
    width: '100%',
    aspectRatio: 0.75,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.surfaceContainerHigh,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipImage: {
    width: '100%',
    height: '100%',
  },
  dimmedImage: {
    opacity: 0.42,
  },
  desaturateOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(11, 14, 23, 0.32)',
  },
  placeholderInner: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    padding: 6,
  },
  dimmedPlaceholder: {
    opacity: 0.45,
  },
  placeholderOrb: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  starsText: {
    fontSize: 8,
    color: COLORS.secondary,
    letterSpacing: 0.5,
  },
  gimmickPill: {
    backgroundColor: COLORS.tertiaryContainer,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
  },
  gimmickText: {
    color: COLORS.onTertiaryContainer,
    fontSize: 9,
    fontWeight: '700',
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 4,
    paddingHorizontal: 3,
    paddingBottom: 2,
  },
  name: {
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
  },
  nameOwned: {
    color: COLORS.onSurface,
  },
  nameUnowned: {
    color: COLORS.onSurfaceVariant,
  },
  dimmedBadge: {
    opacity: 0.72,
  },
});
