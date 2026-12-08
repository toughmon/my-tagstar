import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '@/constants/theme';
import { SIX_STAR_CHIPS, SixStarChip } from '@/data/chips';
import { getAttackMultiplier, getWeaknessList } from '@/data/typeChart';
import { matchesKoreanSearch } from '@/utils/hangul';
import { useTagStar } from '@/store/TagStarContext';
import { TypeBadge } from '@/components/TypeBadge';

interface CounterRecommendation {
  chip: SixStarChip;
  attackMultiplier: number;
  enemyAttackMultiplier: number;
  isOwned: boolean;
}

export default function MatchupSearchScreen() {
  const { acquiredIds } = useTagStar();
  const [query, setQuery] = useState('잠만보');
  const [ownedOnly, setOwnedOnly] = useState(false);

  // 검색어(초성 포함)와 일치하는 후보 보스 포켓몬 목록
  const matchedTargets = useMemo(() => {
    if (!query.trim()) return SIX_STAR_CHIPS;
    return SIX_STAR_CHIPS.filter((chip) => matchesKoreanSearch(chip.nameKo, query));
  }, [query]);

  const selectedBoss = matchedTargets[0] ?? null;

  const weaknesses = useMemo(
    () => (selectedBoss ? getWeaknessList(selectedBoss.pokemonTypes) : []),
    [selectedBoss]
  );

  // 선택한 상대 포켓몬에게 유리한(2배 이상 약점 공격) 6성 칩 추천 리스트
  const counterChips = useMemo<CounterRecommendation[]>(() => {
    if (!selectedBoss) return [];

    return SIX_STAR_CHIPS.map((chip) => {
      const attackMultiplier = getAttackMultiplier(chip.moveType, selectedBoss.pokemonTypes);
      const enemyAttackMultiplier = getAttackMultiplier(selectedBoss.moveType, chip.pokemonTypes);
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
        // 1순위: 보유중인 칩 우선 -> 2순위: 공격 배율 높은 순(4x > 2x) -> 3순위: 방어 상성 유리한 순
        if (a.isOwned !== b.isOwned) return a.isOwned ? -1 : 1;
        if (b.attackMultiplier !== a.attackMultiplier) {
          return b.attackMultiplier - a.attackMultiplier;
        }
        return a.enemyAttackMultiplier - b.enemyAttackMultiplier;
      });
  }, [selectedBoss, acquiredIds, ownedOnly]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>6성 상성 공략 검색</Text>
        <Text style={styles.subtitle}>
          상대 포켓몬 이름이나 초성(예: ㅈㅁㅂ)을 검색하면 유리한 6성 칩을 추천합니다
        </Text>
      </View>

      <View style={styles.searchBar}>
        <Ionicons name="search" size={18} color={COLORS.cyan} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="포켓몬 검색 (예: 잠만보, ㅈㅁㅂ, 칠색조)"
          placeholderTextColor={COLORS.textMuted}
          style={styles.searchInput}
        />
        {query.length > 0 && (
          <Pressable onPress={() => setQuery('')} hitSlop={8}>
            <Ionicons name="close-circle" size={18} color={COLORS.textMuted} />
          </Pressable>
        )}
      </View>

      {/* 빠른 보스 선택 태그 */}
      <View style={styles.quickSelectContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.quickSelectContent}
        >
          {SIX_STAR_CHIPS.map((boss) => {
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
          <Ionicons name="help-circle-outline" size={40} color={COLORS.textMuted} />
          <Text style={styles.emptyText}>일치하는 6성 포켓몬이 없습니다.</Text>
        </View>
      ) : (
        <FlatList
          data={counterChips}
          keyExtractor={(item) => item.chip.id}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={
            <View>
              {/* 상대 보스 약점 요약 카드 */}
              <View style={styles.bossCard}>
                <View style={styles.bossHeaderRow}>
                  <View style={styles.bossTitleGroup}>
                    <Text style={styles.bossSeriesBadge}>{selectedBoss.series}탄 6성</Text>
                    <Text style={styles.bossName}>{selectedBoss.nameKo}</Text>
                  </View>
                  <View style={styles.typeGroup}>
                    {selectedBoss.pokemonTypes.map((t) => (
                      <TypeBadge key={t} type={t} size="md" />
                    ))}
                  </View>
                </View>

                <View style={styles.weaknessBox}>
                  <Text style={styles.weaknessLabel}>공략 약점 속성 (유리한 기술)</Text>
                  <View style={styles.weaknessBadges}>
                    {weaknesses.map((w) => (
                      <TypeBadge
                        key={w.type}
                        type={w.type}
                        suffix={`${w.multiplier}x`}
                        size="md"
                      />
                    ))}
                  </View>
                </View>
              </View>

              {/* 추천 리스트 필터 헤더 */}
              <View style={styles.filterRow}>
                <Text style={styles.sectionTitle}>
                  유리한 6성 추천 칩 ({counterChips.length})
                </Text>
                <View style={styles.switchGroup}>
                  <Text style={styles.switchLabel}>내 보유 칩만</Text>
                  <Switch
                    value={ownedOnly}
                    onValueChange={setOwnedOnly}
                    trackColor={{ false: '#2A3352', true: COLORS.cyan }}
                    thumbColor={COLORS.white}
                  />
                </View>
              </View>
            </View>
          }
          ListEmptyComponent={
            <View style={styles.emptyRecommend}>
              <Text style={styles.emptyText}>
                {ownedOnly
                  ? '도감에 체크(ON)된 보유 칩 중 약점 칩이 없습니다.\n"내 보유 칩만" 필터를 끄거나 도감에서 보유 칩을 체크해 보세요!'
                  : '해당 약점을 찌르는 6성 칩이 없습니다.'}
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={[styles.counterCard, item.isOwned && styles.counterCardOwned]}>
              <View style={styles.miniChipThumb}>
                <Text style={styles.miniSeries}>{item.chip.series}탄</Text>
                <Text style={styles.miniStars}>★6</Text>
                <Text style={styles.miniCode}>{item.chip.code}</Text>
              </View>

              <View style={styles.counterBody}>
                <View style={styles.counterTitleRow}>
                  <Text style={styles.counterName}>{item.chip.nameKo}</Text>
                  {item.isOwned && (
                    <View style={styles.ownedBadge}>
                      <Ionicons name="star" size={10} color="#0B0E17" />
                      <Text style={styles.ownedBadgeText}>보유중</Text>
                    </View>
                  )}
                  {item.enemyAttackMultiplier < 1 && (
                    <View style={styles.defenseBadge}>
                      <Text style={styles.defenseBadgeText}>방어 유리</Text>
                    </View>
                  )}
                </View>

                <View style={styles.moveRow}>
                  <Text style={styles.moveLabel}>공격 기술:</Text>
                  <Text style={styles.moveName}>{item.chip.moveNameKo}</Text>
                  <TypeBadge type={item.chip.moveType} />
                </View>
              </View>

              <View
                style={[
                  styles.multiplierBox,
                  item.attackMultiplier >= 4 && styles.multiplierBoxQuad,
                ]}
              >
                <Text style={styles.multiplierText}>{item.attackMultiplier}.0x</Text>
                <Text style={styles.multiplierSub}>효과 굉장함</Text>
              </View>
            </View>
          )}
        />
      )}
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
  searchBar: {
    marginHorizontal: 20,
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchInput: {
    flex: 1,
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '600',
  },
  quickSelectContainer: {
    marginTop: 10,
    marginBottom: 8,
  },
  quickSelectContent: {
    paddingHorizontal: 20,
    gap: 8,
  },
  quickChip: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  quickChipActive: {
    backgroundColor: COLORS.cyan,
    borderColor: COLORS.cyan,
  },
  quickChipText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '700',
  },
  quickChipTextActive: {
    color: '#0B0E17',
    fontWeight: '800',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 28,
  },
  bossCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    padding: 16,
    marginTop: 4,
    marginBottom: 14,
  },
  bossHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  bossTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bossSeriesBadge: {
    backgroundColor: COLORS.surfaceElevated,
    color: COLORS.cyan,
    fontSize: 11,
    fontWeight: '800',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  bossName: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
  },
  typeGroup: {
    flexDirection: 'row',
    gap: 6,
  },
  weaknessBox: {
    backgroundColor: '#0E1320',
    borderRadius: 12,
    padding: 12,
  },
  weaknessLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.gold,
    marginBottom: 8,
  },
  weaknessBadges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
  },
  switchGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  switchLabel: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '700',
  },
  counterCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    marginBottom: 10,
    gap: 12,
  },
  counterCardOwned: {
    borderColor: COLORS.gold,
    backgroundColor: '#192038',
  },
  miniChipThumb: {
    width: 48,
    height: 68,
    borderRadius: 9,
    backgroundColor: '#0D111C',
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  miniSeries: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.cyan,
  },
  miniStars: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.gold,
  },
  miniCode: {
    fontSize: 9,
    color: COLORS.textMuted,
  },
  counterBody: {
    flex: 1,
    gap: 6,
  },
  counterTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  counterName: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
  },
  ownedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: COLORS.gold,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  ownedBadgeText: {
    color: '#0B0E17',
    fontSize: 10,
    fontWeight: '800',
  },
  defenseBadge: {
    backgroundColor: 'rgba(34,197,94,0.18)',
    borderWidth: 1,
    borderColor: COLORS.success,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 6,
  },
  defenseBadgeText: {
    color: COLORS.success,
    fontSize: 10,
    fontWeight: '700',
  },
  moveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  moveLabel: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  moveName: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  multiplierBox: {
    backgroundColor: 'rgba(225,29,72,0.18)',
    borderWidth: 1,
    borderColor: '#FB7185',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    alignItems: 'center',
  },
  multiplierBoxQuad: {
    backgroundColor: 'rgba(255,215,0,0.2)',
    borderColor: COLORS.gold,
  },
  multiplierText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '900',
  },
  multiplierSub: {
    color: COLORS.textSecondary,
    fontSize: 9,
    fontWeight: '700',
    marginTop: 1,
  },
  emptyBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: 24,
  },
  emptyRecommend: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 24,
    alignItems: 'center',
  },
  emptyText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
  },
});
