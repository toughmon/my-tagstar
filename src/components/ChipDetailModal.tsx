import React from 'react';
import { Image, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS } from '@/constants/theme';
import { SixStarChip } from '@/data/chips';
import { TypeBadge } from '@/components/TypeBadge';

interface ChipDetailModalProps {
  chip: SixStarChip | null;
  acquired?: boolean;
  onClose: () => void;
  onToggleAcquired?: (chipId: string) => void;
}

export function ChipDetailModal({
  chip,
  acquired,
  onClose,
  onToggleAcquired,
}: ChipDetailModalProps) {
  return (
    <Modal
      visible={Boolean(chip)}
      animationType="fade"
      transparent
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
          {chip && (
            <>
              <View style={styles.headerRow}>
                <View style={styles.headerLeft}>
                  <Text style={styles.codeBadge}>
                    {chip.series}탄 · {chip.code}
                  </Text>
                  <Text style={styles.title}>{chip.nameKo}</Text>
                </View>
                <Pressable onPress={onClose} hitSlop={8}>
                  <Ionicons name="close-circle" size={26} color={COLORS.onSurfaceVariant} />
                </Pressable>
              </View>

              <View style={styles.imagesSection}>
                <View style={styles.tagBox}>
                  <Text style={styles.sideLabel}>앞면</Text>
                  <Image
                    source={chip.imageSource}
                    style={styles.tagImage}
                    resizeMode="contain"
                  />
                </View>
                <View style={styles.tagBox}>
                  <Text style={styles.sideLabel}>뒷면 (스펙 / 능력치)</Text>
                  <Image
                    source={chip.backImageSource}
                    style={styles.tagImage}
                    resizeMode="contain"
                  />
                </View>
              </View>

              <View style={styles.metaGrid}>
                <View style={styles.metaRow}>
                  <Text style={styles.metaLabel}>포케에너지</Text>
                  <Text style={styles.energyValue}>{chip.energy}</Text>
                </View>
                <View style={styles.metaRow}>
                  <Text style={styles.metaLabel}>본체 타입</Text>
                  <View style={styles.badgeGroup}>
                    {chip.pokemonTypes.map((t) => (
                      <TypeBadge key={t} type={t} size="md" />
                    ))}
                  </View>
                </View>
                <View style={styles.metaRow}>
                  <Text style={styles.metaLabel}>공격 기술</Text>
                  <View style={styles.badgeGroup}>
                    <Text style={styles.moveText}>{chip.moveNameKo}</Text>
                    <TypeBadge type={chip.moveType} size="md" />
                  </View>
                </View>
              </View>

              {onToggleAcquired && (
                <Pressable
                  onPress={() => onToggleAcquired(chip.id)}
                  style={[
                    styles.toggleBtn,
                    acquired ? styles.toggleBtnOwned : styles.toggleBtnUnowned,
                  ]}
                >
                  <Text
                    style={[
                      styles.toggleBtnText,
                      acquired ? styles.toggleBtnTextOwned : styles.toggleBtnTextUnowned,
                    ]}
                  >
                    {acquired ? '★ 보유중 (터치 시 미획득으로 변경)' : '+ 보유 칩으로 등록 (ON)'}
                  </Text>
                </Pressable>
              )}
            </>
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.78)',
    justifyContent: 'center',
    padding: 20,
  },
  sheet: {
    backgroundColor: COLORS.surfaceContainer,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    padding: 18,
    gap: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLeft: {
    gap: 2,
  },
  codeBadge: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.onSurface,
  },
  imagesSection: {
    gap: 10,
  },
  tagBox: {
    backgroundColor: COLORS.surfaceContainerHigh,
    borderRadius: RADIUS.md,
    padding: 10,
    alignItems: 'center',
    gap: 6,
  },
  sideLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.onSurfaceVariant,
  },
  tagImage: {
    width: '100%',
    height: 145,
  },
  metaGrid: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: 12,
    gap: 8,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  metaLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.onSurfaceVariant,
  },
  energyValue: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.secondary,
  },
  badgeGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  moveText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  toggleBtn: {
    paddingVertical: 13,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  toggleBtnOwned: {
    backgroundColor: COLORS.secondary,
  },
  toggleBtnUnowned: {
    backgroundColor: COLORS.primary,
  },
  toggleBtnText: {
    fontSize: 14,
    fontWeight: '800',
  },
  toggleBtnTextOwned: {
    color: COLORS.onSecondary,
  },
  toggleBtnTextUnowned: {
    color: COLORS.onPrimary,
  },
});
