import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, RADIUS, TYPE_META } from '@/constants/theme';
import { SIX_STAR_CHIPS, SixStarChip } from '@/data/chips';
import { getAttackMultiplier, getTacticalNote, getWeaknessList } from '@/data/typeChart';
import { matchesKoreanSearch } from '@/utils/hangul';
import { useTagStar } from '@/store/TagStarContext';
import { TypeBadge } from '@/components/TypeBadge';
import { StitchSwitch } from '@/components/StitchSwitch';

interface CounterRecommendation {
  chip: SixStarChip;
  attackMultiplier: number;
  enemyAttackMultiplier: number;
  isOwned: boolean;
}

// Stitch 디자인 상단에 고정 배치되는 주요 보스 퀵 선택 순서 + 나머지 6성 보스
const PRIORITY_BOSS_IDS = [
  's2-005', // 잠만보
  's3-002', // 칠색조
  's3-001', // 루기아
  's2-001', // 가이오가
  's2-003', // 코라이돈
];

const QUICK_BOSS_LIST: SixStarChip[] = [
  ...PRIORITY_BOSS_IDS.map((id) => SIX_STAR_CHIPS.find((c) => c.id === id)).filter(
    (c): c is SixStarChip => Boolean(c)
  ),
  ...SIX_STAR_CHIPS.filter((c) => !PRIORITY_BOSS_IDS.includes(c.id)),
];

export default function MatchupSearchScreen() {
  const { acquiredIds } = useTagStar();
  const { boss: bossParam } = useLocalSearchParams<{ boss?: string }>();
  const [query, setQuery] = useState(bossParam || '');
  const [lastBossParam, setLastBossParam] = useState(bossParam);
  if (bossParam && bossParam !== lastBossParam) {
    setLastBossParam(bossParam);
    setQuery(bossParam);
  }
  const [searchFocused, setSearchFocused] = useState(false);
  const [ownedOnly, setOwnedOnly] = useState(false);

  const hasQuery = query.trim().length > 0;

  const matchedTargets = useMemo(() => {
    if (!hasQuery) return [];
    return QUICK_BOSS_LIST.filter((chip) => matchesKoreanSearch(chip.nameKo, query));
  }, [hasQuery, query]);

  const selectedBoss = matchedTargets[0] ?? null;

  const weaknesses = useMemo(
    () => (selectedBoss ? getWeaknessList(selectedBoss.pokemonTypes) : []),
    [selectedBoss]
  );

  const primaryWeakness = weaknesses[0] ?? null;
  const tacticalNote = useMemo(
    () => (selectedBoss ? getTacticalNote(selectedBoss.pokemonTypes) : ''),
    [selectedBoss]
  );

  const counterChips = useMemo<CounterRecommendation[]>(() => {
    if (!selectedBoss) return [];

    return SIX_STAR_CHIPS.map((chip) => {
      const attackMultiplier = getAttackMultiplier(chip.moveType, selectedBoss.pokemonTypes);
      const enemyAttackMultiplier = getAttackMultiplier(
        selectedBoss.moveType,
        chip.pokemonTypes
      );
      return {
        chip,
        attackMultiplier,
        enemyAttackMultiplier,
        isOwned: acquiredIds.has(chip.id),
      };
    })
      .filter((item) => item.attackMultiplier > 1)
      .filter((item) => (ownedOnly ? item.isOwned : true))
      .sort((a, b) => {
        if (a.isOwned !== b.isOwned) return a.isOwned ? -1 : 1;
        if (b.attackMultiplier !== a.attackMultiplier) {
          return b.attackMultiplier - a.attackMultiplier;
        }
        return a.enemyAttackMultiplier - b.enemyAttackMultiplier;
      });
  }, [selectedBoss, acquiredIds, ownedOnly]);

  const primaryWeaknessColor = primaryWeakness
    ? TYPE_META[primaryWeakness.type].color
    : COLORS.outlineVariant;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Top Header + Search Bar + Quick Boss Chips */}
      <View style={styles.headerBlock}>
        <View style={styles.titleRow}>
          <Text style={styles.headline}>상성 공략 검색</Text>
          <Text style={styles.choseongTag}>초성 검색 지원</Text>
        </View>

        <View
          style={[
            styles.searchBar,
            searchFocused && { borderColor: COLORS.primary },
          ]}
        >
          <Ionicons name="search" size={19} color={COLORS.primary} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            placeholder="포켓몬 이름 또는 초성 (예: ㅈㅁㅂ)"
            placeholderTextColor={COLORS.onSurfaceVariant}
            style={styles.searchInput}
          />
          {query.length > 0 && (
            <Pressable
              accessibilityLabel="검색어 지우기"
              onPress={() => setQuery('')}
              style={styles.clearBtn}
              hitSlop={8}
            >
              <Ionicons name="close" size={14} color={COLORS.onSurfaceVariant} />
            </Pressable>
          )}
        </View>

        {/* Quick Boss Selector Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.quickScrollContent}
        >
          {QUICK_BOSS_LIST.map((boss) => {
            const active = selectedBoss?.id === boss.id;
            return (
              <Pressable
                key={boss.id}
                onPress={() => setQuery(boss.nameKo)}
                style={[styles.quickChip, active && styles.quickChipActive]}
              >
                <Text style={[styles.quickChipText, active && styles.quickChipTextActive]}>
                  {boss.nameKo}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {!selectedBoss ? (
        <View style={styles.emptyBox}>
          <Ionicons
            name={hasQuery ? 'alert-circle-outline' : 'search-outline'}
            size={42}
            color={hasQuery ? COLORS.onSurfaceVariant : COLORS.primary}
          />
          <Text style={styles.emptyTitle}>
            {hasQuery
              ? '일치하는 6성 포켓몬이 없습니다'
              : '상대 보스 포켓몬을 검색해 주세요'}
          </Text>
          <Text style={styles.emptyText}>
            {hasQuery
              ? '다른 이름이나 초성으로 다시 검색해 보세요.'
              : '포켓몬 이름 또는 초성(예: 잠만보, ㅈㅁㅂ)을 입력하거나\n위 빠른 선택 칩을 누르면 유리한 6성 칩을 추천합니다.'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={counterChips}
          keyExtractor={(item) => item.chip.id}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={
            <View style={styles.listHeaderGroup}>
              {/* Target Boss Summary Card */}
              <View style={styles.bossSummaryCard}>
                <View style={styles.bossTopRow}>
                  <View style={styles.bossThumbBox}>
                    {selectedBoss.imageSource ? (
                      <Image
                        source={selectedBoss.imageSource}
                        style={styles.bossThumbImg}
                        resizeMode="contain"
                      />
                    ) : (
                      <View style={styles.bossThumbFallback}>
                        <MaterialCommunityIcons
                          name="pokeball"
                          size={24}
                          color={TYPE_META[selectedBoss.pokemonTypes[0]].color}
                        />
                        <Text style={styles.fallbackCode}>{selectedBoss.code}</Text>
                      </View>
                    )}
                  </View>

                  <View style={styles.bossMetaCol}>
                    <View style={styles.bossNameRow}>
                      <Text style={styles.bossName}>{selectedBoss.nameKo}</Text>
                      <Text style={styles.bossSeriesText}>{selectedBoss.series}탄 6성</Text>
                    </View>
                    <View style={styles.defenseRow}>
                      <Text style={styles.defenseLabel}>본체 방어:</Text>
                      <View style={styles.defenseBadges}>
                        {selectedBoss.pokemonTypes.map((t) => (
                          <TypeBadge key={t} type={t} size="md" />
                        ))}
                      </View>
                    </View>
                  </View>
                </View>

                {/* Weakness Callout Box */}
                <View
                  style={[
                    styles.weaknessCallout,
                    { borderColor: primaryWeaknessColor },
                  ]}
                >
                  <View style={styles.weaknessTextCol}>
                    <Text style={styles.weaknessHeading}>약점 공격 기술</Text>
                    <Text style={styles.weaknessNote}>{tacticalNote}</Text>
                  </View>
                  {primaryWeakness && (
                    <TypeBadge
                      type={primaryWeakness.type}
                      suffix={`${primaryWeakness.multiplier}.0x`}
                      size="lg"
                    />
                  )}
                </View>
              </View>

              {/* Filter Row */}
              <View style={styles.filterRow}>
                <Text style={styles.counterSectionTitle}>
                  유리한 6성 추천 칩 ({counterChips.length})
                </Text>
                <StitchSwitch
                  label="내 보유 칩만 보기"
                  labelColor={COLORS.secondary}
                  value={ownedOnly}
                  onValueChange={setOwnedOnly}
                  activeVariant="primary"
                />
              </View>
            </View>
          }
          ListEmptyComponent={
            <View style={styles.emptyRecommendCard}>
              <Text style={styles.emptyText}>
                {ownedOnly
                  ? '도감에 체크된 내 보유 칩 중 유리한 칩이 없습니다.\n[6성 도감] 탭에서 보유 칩을 켜거나 스위치를 해제해 보세요.'
                  : '해당 포켓몬의 약점을 찌르는 6성 칩이 없습니다.'}
              </Text>
            </View>
          }
          renderItem={({ item }) => {
            const moveMeta = TYPE_META[item.chip.moveType];
            return (
              <View style={styles.counterItemCard}>
                {/* 48x64 Chip Thumbnail */}
                <View
                  style={[
                    styles.counterThumbBox,
                    item.isOwned && styles.counterThumbOwned,
                  ]}
                >
                  {item.chip.imageSource ? (
                    <Image
                      source={item.chip.imageSource}
                      style={styles.counterThumbImg}
                      resizeMode="contain"
                    />
                  ) : (
                    <View style={styles.bossThumbFallback}>
                      <MaterialCommunityIcons
                        name="pokeball"
                        size={18}
                        color={moveMeta.color}
                      />
                      <Text style={styles.fallbackCode}>{item.chip.code}</Text>
                    </View>
                  )}
                </View>

                {/* Info Body */}
                <View style={styles.counterInfoCol}>
                  <View style={styles.counterTitleRow}>
                    <Text style={styles.counterName}>{item.chip.nameKo}</Text>
                    <View style={styles.seriesMiniBadge}>
                      <Text style={styles.seriesMiniText}>{item.chip.series}탄</Text>
                    </View>
                    {item.isOwned && (
                      <View style={styles.ownedGoldPill}>
                        <Text style={styles.ownedGoldText}>★ 보유중</Text>
                      </View>
                    )}
                  </View>
                  <Text numberOfLines={1} style={styles.moveDescText}>
                    기술: {item.chip.moveNameKo} [{moveMeta.label}]
                  </Text>
                </View>

                {/* Effectiveness Multiplier Badge */}
                <View
                  style={[
                    styles.multBadge,
                    { backgroundColor: moveMeta.color },
                  ]}
                >
                  <Text style={[styles.multBadgeText, { color: moveMeta.textColor }]}>
                    {item.attackMultiplier}.0x 유리
                  </Text>
                </View>
              </View>
            );
          }}
        />
      )}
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
  titleRow: {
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
  choseongTag: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceContainer,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.onSurface,
  },
  clearBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceContainerHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickScrollContent: {
    gap: 8,
    paddingBottom: 2,
  },
  quickChip: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surfaceContainer,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
  },
  quickChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  quickChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.onSurfaceVariant,
  },
  quickChipTextActive: {
    color: COLORS.onPrimary,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 24,
  },
  listHeaderGroup: {
    gap: 16,
    marginBottom: 12,
  },
  bossSummaryCard: {
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.surfaceContainer,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    padding: 16,
    gap: 12,
  },
  bossTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  bossThumbBox: {
    width: 112,
    height: 63,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.surfaceContainerHigh,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    overflow: 'hidden',
  },
  bossThumbImg: {
    width: '100%',
    height: '100%',
  },
  bossThumbFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  fallbackCode: {
    fontSize: 9,
    fontWeight: '700',
    color: COLORS.onSurfaceVariant,
  },
  bossMetaCol: {
    flex: 1,
    gap: 8,
  },
  bossNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bossName: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  bossSeriesText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.onSurfaceVariant,
  },
  defenseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  defenseLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.onSurfaceVariant,
  },
  defenseBadges: {
    flexDirection: 'row',
    gap: 6,
  },
  weaknessCallout: {
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceContainerHigh,
    borderWidth: 1,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  weaknessTextCol: {
    flex: 1,
    gap: 3,
  },
  weaknessHeading: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.onSurfaceVariant,
  },
  weaknessNote: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.onSurfaceVariant,
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  counterSectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  counterItemCard: {
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.surfaceContainer,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  counterThumbBox: {
    width: 80,
    height: 45,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.surfaceContainerHigh,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    overflow: 'hidden',
  },
  counterThumbOwned: {
    borderColor: COLORS.secondary,
    borderWidth: 1.5,
  },
  counterThumbImg: {
    width: '100%',
    height: '100%',
  },
  counterInfoCol: {
    flex: 1,
    gap: 5,
  },
  counterTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  counterName: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  seriesMiniBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.surfaceContainerHigh,
  },
  seriesMiniText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.onSurfaceVariant,
  },
  ownedGoldPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.secondary,
  },
  ownedGoldText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.onSecondary,
  },
  moveDescText: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.onSurfaceVariant,
  },
  multBadge: {
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: RADIUS.sm,
  },
  multBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  emptyBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: 28,
  },
  emptyTitle: {
    color: COLORS.onSurface,
    fontSize: 16,
    fontWeight: '800',
    textAlign: 'center',
  },
  emptyRecommendCard: {
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.surfaceContainer,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    padding: 22,
    alignItems: 'center',
  },
  emptyText: {
    color: COLORS.onSurfaceVariant,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
  },
});
