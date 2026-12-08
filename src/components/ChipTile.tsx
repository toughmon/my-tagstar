import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, RADIUS } from '@/constants/theme';
import { SixStarChip } from '@/data/chips';
import { TypeBadge } from '@/components/TypeBadge';

interface ChipTileProps {
  chip: SixStarChip;
  acquired: boolean;
  onPress: () => void;
  onLongPress?: () => void;
}

export function ChipTile({ chip, acquired, onPress, onLongPress }: ChipTileProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: acquired }}
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={280}
      style={({ pressed }) => [
        styles.card,
        acquired ? styles.cardAcquired : styles.cardUnacquired,
        pressed && styles.cardPressed,
      ]}
    >
      {/* Top row: official code + acquired star or 미획득 */}
      <View style={styles.topRow}>
        <Text style={[styles.codeText, acquired ? styles.codeOwned : styles.codeUnowned]}>
          {chip.code}
        </Text>
        <View style={styles.topRightGroup}>
          {chip.gimmick ? (
            <View style={[styles.gimmickBadge, !acquired && styles.dimmedBadge]}>
              <Text style={styles.gimmickText}>{chip.gimmick}</Text>
            </View>
          ) : null}
          {acquired ? (
            <MaterialCommunityIcons name="star-circle" size={16} color={COLORS.secondary} />
          ) : (
            <Text style={styles.unownedLabel}>미획득</Text>
          )}
        </View>
      </View>

      {/* Center horizontal 300:169 real physical tag PNG */}
      <View style={styles.artworkBox}>
        <Image
          source={chip.imageSource}
          style={[styles.chipImage, !acquired && styles.dimmedImage]}
          resizeMode="contain"
        />
      </View>

      {/* Bottom row: Pokémon name + move name & type */}
      <View style={styles.bottomRow}>
        <View style={styles.nameBlock}>
          <Text
            numberOfLines={1}
            style={[styles.name, acquired ? styles.nameOwned : styles.nameUnowned]}
          >
            {chip.nameKo}
          </Text>
          <Text numberOfLines={1} style={styles.moveSubText}>
            {chip.moveNameKo}
          </Text>
        </View>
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
    gap: 6,
  },
  cardAcquired: {
    borderWidth: 2,
    borderColor: COLORS.secondary,
    padding: 7,
  },
  cardUnacquired: {
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    padding: 8,
  },
  cardPressed: {
    transform: [{ scale: 0.97 }],
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topRightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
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
  gimmickBadge: {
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
  unownedLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.onSurfaceVariant,
  },
  artworkBox: {
    width: '100%',
    aspectRatio: 300 / 169,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.surfaceContainerHigh,
    padding: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipImage: {
    width: '100%',
    height: '100%',
  },
  dimmedImage: {
    opacity: 0.34,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  nameBlock: {
    flex: 1,
    gap: 1,
  },
  name: {
    fontSize: 13,
    fontWeight: '800',
  },
  nameOwned: {
    color: COLORS.onSurface,
  },
  nameUnowned: {
    color: COLORS.onSurfaceVariant,
  },
  moveSubText: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.onSurfaceVariant,
  },
  dimmedBadge: {
    opacity: 0.65,
  },
});
