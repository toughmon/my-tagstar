import React, { useMemo, useState } from 'react';
import { FlatList, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { COLORS } from '@/constants/theme';
import { ChipSeries, SIX_STAR_CHIPS } from '@/data/chips';
import { useTagStar } from '@/store/TagStarContext';
import { ChipTile } from '@/components/ChipTile';

type SeriesFilter = 'all' | ChipSeries;

const TABS: { key: SeriesFilter; label: string }[] = [
  { key: 'all', label: '전체' },
  { key: 1, label: '1탄' },
  { key: 2, label: '2탄' },
  { key: 3, label: '3탄' },
];

export default function CollectionScreen() {
  const { acquiredIds, toggleAcquired } = useTagStar();
  const [selectedSeries, setSelectedSeries] = useState<SeriesFilter>('all');
  const [editLocked, setEditLocked] = useState(false);

  const filteredChips = useMemo(() => {
    if (selectedSeries === 'all') return SIX_STAR_CHIPS;
    return SIX_STAR_CHIPS.filter((chip) => chip.series === selectedSeries);
  }, [selectedSeries]);

  const acquiredCount = useMemo(
    () => filteredChips.filter((chip) => acquiredIds.has(chip.id)).length,
    [filteredChips, acquiredIds]
  );

  const totalCount = filteredChips.length;
  const percent = totalCount > 0 ? Math.round((acquiredCount / totalCount) * 100) : 0;

  const handleToggleChip = async (chipId: string) => {
    if (editLocked) return;
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    await toggleAcquired(chipId);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>6성 태그스타 도감</Text>
          <Text style={styles.subtitle}>칩을 터치해 획득(ON / OFF) 상태를 체크하세요</Text>
        </View>
        <Pressable
          style={[styles.lockBtn, editLocked && styles.lockBtnActive]}
          onPress={() => setEditLocked((v) => !v)}
        >
          <Ionicons
            name={editLocked ? 'lock-closed' : 'lock-open-outline'}
            size={15}
            color={editLocked ? COLORS.white : COLORS.textSecondary}
          />
          <Text style={[styles.lockText, editLocked && { color: COLORS.white }]}>
            {editLocked ? '잠김' : '오터치 잠금'}
          </Text>
        </Pressable>
      </View>

      <View style={styles.segmentRow}>
        {TABS.map((tab) => {
          const active = selectedSeries === tab.key;
          return (
            <Pressable
              key={String(tab.key)}
              onPress={() => setSelectedSeries(tab.key)}
              style={[styles.segmentBtn, active && styles.segmentBtnActive]}
            >
              <Text style={[styles.segmentText, active && styles.segmentTextActive]}>
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.progressCard}>
        <View style={styles.progressHeader}>
          <Text style={styles.progressLabel}>
            {selectedSeries === 'all' ? '전체 시리즈' : `태그스타 ${selectedSeries}탄`} 수집 현황
          </Text>
          <Text style={styles.progressValue}>
            {acquiredCount} / {totalCount} ({percent}%)
          </Text>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${percent}%` }]} />
        </View>
      </View>

      <FlatList
        data={filteredChips}
        keyExtractor={(item) => item.id}
        numColumns={3}
        contentContainerStyle={styles.gridContent}
        columnWrapperStyle={styles.gridRow}
        renderItem={({ item }) => (
          <View style={styles.cellWrapper}>
            <ChipTile
              chip={item}
              acquired={acquiredIds.has(item.id)}
              onPress={() => handleToggleChip(item.id)}
            />
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.text,
  },
  subtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  lockBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 18,
  },
  lockBtnActive: {
    backgroundColor: COLORS.purple,
    borderColor: COLORS.purple,
  },
  lockText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  segmentRow: {
    flexDirection: 'row',
    marginHorizontal: 20,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 12,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 9,
    alignItems: 'center',
  },
  segmentBtnActive: {
    backgroundColor: COLORS.cyan,
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  segmentTextActive: {
    color: '#0B0E17',
    fontWeight: '800',
  },
  progressCard: {
    marginHorizontal: 20,
    marginBottom: 12,
    padding: 14,
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressLabel: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '700',
  },
  progressValue: {
    color: COLORS.gold,
    fontSize: 13,
    fontWeight: '800',
  },
  progressTrack: {
    height: 8,
    backgroundColor: '#0D111C',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.gold,
    borderRadius: 4,
  },
  gridContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  gridRow: {
    marginBottom: 10,
  },
  cellWrapper: {
    width: '33.333%',
    paddingHorizontal: 4,
  },
});
