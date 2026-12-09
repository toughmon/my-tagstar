import React, { useMemo, useState } from 'react';
import { FlatList, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { COLORS, RADIUS } from '@/constants/theme';
import { ChipSeries, SIX_STAR_CHIPS, SixStarChip } from '@/data/chips';
import { useTagStar } from '@/store/TagStarContext';
import { ChipTile } from '@/components/ChipTile';
import { StitchSwitch } from '@/components/StitchSwitch';
import { ChipDetailModal } from '@/components/ChipDetailModal';

type SeriesFilter = 'all' | ChipSeries;

const TABS: { key: SeriesFilter; label: string }[] = [
  { key: 'all', label: '전체' },
  { key: 1, label: '1탄' },
  { key: 2, label: '2탄' },
  { key: 3, label: '3탄' },
];

function parseSeriesParam(raw?: string): SeriesFilter | null {
  if (raw === 'all') return 'all';
  if (raw === '1') return 1;
  if (raw === '2') return 2;
  if (raw === '3') return 3;
  return null;
}

export default function CollectionScreen() {
  const { acquiredIds, toggleAcquired } = useTagStar();
  const { series: seriesParam } = useLocalSearchParams<{ series?: string }>();

  const parsedSeries = parseSeriesParam(seriesParam);
  const [selectedSeries, setSelectedSeries] = useState<SeriesFilter>(parsedSeries ?? 2);
  const [lastSeriesParam, setLastSeriesParam] = useState(seriesParam);
  if (seriesParam !== lastSeriesParam) {
    setLastSeriesParam(seriesParam);
    if (parsedSeries !== null) {
      setSelectedSeries(parsedSeries);
    }
  }
  const [editLocked, setEditLocked] = useState(false);
  const [detailChip, setDetailChip] = useState<SixStarChip | null>(null);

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
      {/* Top Header + Series Tabs + Progress Banner */}
      <View style={styles.headerBlock}>
        <View style={styles.topRow}>
          <Text style={styles.headline}>6성 태그스타 도감</Text>
          <StitchSwitch
            label="잠금"
            labelColor={editLocked ? COLORS.secondary : COLORS.onSurfaceVariant}
            value={editLocked}
            onValueChange={setEditLocked}
            activeVariant="secondary"
          />
        </View>

        {/* Segmented Series Tabs */}
        <View style={styles.segmentContainer}>
          {TABS.map((tab) => {
            const active = selectedSeries === tab.key;
            return (
              <Pressable
                key={String(tab.key)}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                onPress={() => setSelectedSeries(tab.key)}
                style={[styles.segmentTab, active && styles.segmentTabActive]}
              >
                <Text style={[styles.segmentText, active && styles.segmentTextActive]}>
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Collection Progress Banner (Gold -> Cyan Gradient) */}
        <View style={styles.progressCard}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressTitle}>
              {selectedSeries === 'all' ? '전체' : `${selectedSeries}탄`} 6성 수집률
            </Text>
            <Text style={styles.progressRatio}>
              {acquiredCount} / {totalCount} ({percent}%)
            </Text>
          </View>
          <View style={styles.progressTrack}>
            <LinearGradient
              colors={[COLORS.secondary, COLORS.primary]}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={[styles.progressFill, { width: `${percent}%` }]}
            />
          </View>
        </View>
      </View>

      {/* 3-Column 6-Star Chip Grid */}
      <FlatList
        data={filteredChips}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={styles.gridContent}
        columnWrapperStyle={styles.gridRow}
        renderItem={({ item }) => (
          <View style={styles.cellWrapper}>
            <ChipTile
              chip={item}
              acquired={acquiredIds.has(item.id)}
              onPress={() => handleToggleChip(item.id)}
              onLongPress={() => setDetailChip(item)}
            />
          </View>
        )}
        ListFooterComponent={
          <Text style={styles.footerHint}>칩을 길게 누르면 실물 앞·뒷면과 상세 스펙을 볼 수 있어요</Text>
        }
      />

      <ChipDetailModal
        chip={detailChip}
        acquired={detailChip ? acquiredIds.has(detailChip.id) : false}
        onClose={() => setDetailChip(null)}
        onToggleAcquired={editLocked ? undefined : (id) => handleToggleChip(id)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  headerBlock: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    gap: 12,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headline: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.25,
    color: COLORS.onSurface,
  },
  segmentContainer: {
    flexDirection: 'row',
    gap: 4,
    padding: 4,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceContainer,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
  },
  segmentTab: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
  },
  segmentTabActive: {
    backgroundColor: COLORS.primary,
  },
  segmentText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.onSurfaceVariant,
  },
  segmentTextActive: {
    color: COLORS.onPrimary,
  },
  progressCard: {
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.surfaceContainer,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    padding: 12,
    gap: 8,
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  progressTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  progressRatio: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.secondary,
    fontVariant: ['tabular-nums'],
  },
  progressTrack: {
    width: '100%',
    height: 10,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surfaceContainerHigh,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: RADIUS.full,
  },
  gridContent: {
    paddingHorizontal: 10,
    paddingTop: 4,
    paddingBottom: 24,
  },
  gridRow: {
    marginBottom: 12,
  },
  cellWrapper: {
    width: '50%',
    paddingHorizontal: 6,
  },
  footerHint: {
    textAlign: 'center',
    fontSize: 12,
    color: COLORS.onSurfaceVariant,
    marginTop: 4,
  },
});
