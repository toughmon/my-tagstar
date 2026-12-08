import React, { useMemo } from 'react';
import {
  Image,
  ImageSourcePropType,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, RADIUS } from '@/constants/theme';
import { ChipSeries, SIX_STAR_CHIPS, SUPPORT_PRESET_IMAGES } from '@/data/chips';
import { getWeaknessList } from '@/data/typeChart';
import { PresetSupportArtKey, SupportCard, useTagStar } from '@/store/TagStarContext';
import { TypeBadge } from '@/components/TypeBadge';

const BRAND_LOGO = require('../../../assets/brand/tagstar_logo.png');
const HERO_LEGENDARIES = require('../../../assets/brand/hero_legendaries.png');

const PRESET_ART_MAP: Record<PresetSupportArtKey, ImageSourcePropType> = {
  duraludon: SUPPORT_PRESET_IMAGES.duraludon,
  sirfetchd: SUPPORT_PRESET_IMAGES.sirfetchd,
  mimikyu: SUPPORT_PRESET_IMAGES.mimikyu,
  rayquaza: SUPPORT_PRESET_IMAGES.rayquaza,
  blastoise: SUPPORT_PRESET_IMAGES.blastoise,
  lucario: SUPPORT_PRESET_IMAGES.lucario,
};

const FEATURED_BOSS_IDS = [
  's2-005', // 잠만보
  's3-002', // 칠색조
  's3-001', // 루기아
  's2-003', // 코라이돈
  's2-001', // 가이오가
  's1-001', // 뮤츠
  's1-007', // 미라이돈
  's2-008', // 레시라무
];

const FEATURED_BOSSES = FEATURED_BOSS_IDS.map((id) =>
  SIX_STAR_CHIPS.find((c) => c.id === id)
).filter((c): c is (typeof SIX_STAR_CHIPS)[number] => Boolean(c));

function getSupportThumb(card: SupportCard): ImageSourcePropType {
  if (card.imageUri) return { uri: card.imageUri };
  return PRESET_ART_MAP[card.presetArtKey ?? 'duraludon'];
}

export default function HomeScreen() {
  const { acquiredIds, supportCards } = useTagStar();

  const stats = useMemo(() => {
    const total = SIX_STAR_CHIPS.length;
    const owned = SIX_STAR_CHIPS.filter((c) => acquiredIds.has(c.id)).length;
    const pct = total > 0 ? Math.round((owned / total) * 100) : 0;

    const bySeries: { series: ChipSeries; owned: number; total: number }[] = (
      [1, 2, 3] as ChipSeries[]
    ).map((series) => {
      const list = SIX_STAR_CHIPS.filter((c) => c.series === series);
      const cnt = list.filter((c) => acquiredIds.has(c.id)).length;
      return { series, owned: cnt, total: list.length };
    });

    return { total, owned, pct, bySeries };
  }, [acquiredIds]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ===== ARCADE HERO BANNER WITH OFFICIAL TAGSTAR LOGO ===== */}
        <View style={styles.heroOuter}>
          <LinearGradient
            colors={['#1E1148', '#101D3D', '#0C1222']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.heroCard}
          >
            {/* Ambient Arcade Neon Orbs */}
            <View style={styles.glowOrbLeft} />
            <View style={styles.glowOrbRight} />

            {/* Top HUD Row */}
            <View style={styles.hudRow}>
              <View style={styles.myBadge}>
                <MaterialCommunityIcons name="star-four-points" size={13} color={COLORS.secondary} />
                <Text style={styles.myBadgeText}>MY TAGSTAR</Text>
              </View>
              <View style={styles.offlineBadge}>
                <View style={styles.offlineDot} />
                <Text style={styles.offlineText}>100% OFFLINE</Text>
              </View>
            </View>

            {/* Center Stage: Legendaries Flank + Official TagStar Logo */}
            <View style={styles.logoStage}>
              <Image
                source={HERO_LEGENDARIES}
                style={styles.legendariesBg}
                resizeMode="contain"
              />
              <View style={styles.logoGlowBacking} />
              <Image
                source={BRAND_LOGO}
                style={styles.brandLogo}
                resizeMode="contain"
              />
            </View>

            <Text style={styles.heroTagline}>
              스타더스트 1·2·3탄 오프라인 아케이드 배틀 파트너
            </Text>

            {/* Primary 1-Tap Scanner CTA */}
            <Pressable
              onPress={() => router.push('/scan')}
              style={({ pressed }) => [styles.heroCtaWrap, pressed && styles.pressed]}
            >
              <LinearGradient
                colors={['#00E5FF', '#00B8D4']}
                start={{ x: 0, y: 0.5 }}
                end={{ x: 1, y: 0.5 }}
                style={styles.heroCta}
              >
                <View style={styles.heroCtaLeft}>
                  <View style={styles.heroCtaIconBox}>
                    <MaterialCommunityIcons
                      name="qrcode-scan"
                      size={20}
                      color={COLORS.primary}
                    />
                  </View>
                  <View>
                    <Text style={styles.heroCtaTitle}>서포트카드 바로 태그하기</Text>
                    <Text style={styles.heroCtaSub}>
                      한국판 QR 티켓 {supportCards.length}장 · 밝기 100% 자동 부스트
                    </Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={20} color={COLORS.onPrimary} />
              </LinearGradient>
            </Pressable>
          </LinearGradient>
        </View>

        {/* ===== 6-STAR COLLECTION MASTERY CARD ===== */}
        <View style={styles.sectionCard}>
          <View style={styles.cardTitleRow}>
            <View style={styles.titleWithIcon}>
              <MaterialCommunityIcons name="star-circle" size={18} color={COLORS.secondary} />
              <Text style={styles.sectionTitle}>6성 컬렉션 현황</Text>
            </View>
            <Text style={styles.masterRatio}>
              {stats.owned} / {stats.total} ({stats.pct}%)
            </Text>
          </View>

          <View style={styles.masterTrack}>
            <LinearGradient
              colors={[COLORS.secondary, COLORS.primary]}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={[styles.masterFill, { width: `${stats.pct}%` }]}
            />
          </View>

          <View style={styles.seriesRow}>
            {stats.bySeries.map((item) => {
              const sPct = Math.round((item.owned / item.total) * 100);
              return (
                <Pressable
                  key={item.series}
                  onPress={() =>
                    router.push({
                      pathname: '/collection',
                      params: { series: String(item.series) },
                    })
                  }
                  style={({ pressed }) => [styles.seriesMiniCard, pressed && styles.pressed]}
                >
                  <View style={styles.seriesMiniTop}>
                    <Text style={styles.seriesMiniLabel}>{item.series}탄</Text>
                    <Text style={styles.seriesMiniCount}>
                      {item.owned}/{item.total}
                    </Text>
                  </View>
                  <View style={styles.miniBarTrack}>
                    <View
                      style={[
                        styles.miniBarFill,
                        { width: `${sPct}%` },
                        sPct === 100 && { backgroundColor: COLORS.secondary },
                      ]}
                    />
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* ===== 2-COLUMN BENTO QUICK ACTIONS ===== */}
        <View style={styles.bentoRow}>
          <Pressable
            onPress={() =>
              router.push({ pathname: '/collection', params: { series: 'all' } })
            }
            style={({ pressed }) => [styles.bentoCard, styles.bentoGold, pressed && styles.pressed]}
          >
            <View style={[styles.bentoIconOrb, { backgroundColor: COLORS.secondaryContainer }]}>
              <MaterialCommunityIcons name="cards" size={22} color={COLORS.secondary} />
            </View>
            <Text style={styles.bentoTitle}>6성 실물 도감</Text>
            <Text style={styles.bentoSub}>1·2·3탄 앞·뒷면 30종{'\n'}원탭 ON / OFF 체크</Text>
          </Pressable>

          <Pressable
            onPress={() => router.push('/matchup')}
            style={({ pressed }) => [
              styles.bentoCard,
              styles.bentoPurple,
              pressed && styles.pressed,
            ]}
          >
            <View style={[styles.bentoIconOrb, { backgroundColor: COLORS.tertiaryContainer }]}>
              <MaterialCommunityIcons
                name="sword-cross"
                size={22}
                color={COLORS.onTertiaryContainer}
              />
            </View>
            <Text style={styles.bentoTitle}>보스 상성 공략</Text>
            <Text style={styles.bentoSub}>초성 검색 (ㅈㅁㅂ){'\n'}내 보유 칩 우선 추천</Text>
          </Pressable>
        </View>

        {/* ===== POPULAR 6-STAR BOSS QUICK COUNTER STRIP ===== */}
        <View style={styles.stripSection}>
          <View style={styles.stripHeader}>
            <View>
              <Text style={styles.stripTitle}>지금 기기에서 만난 보스는?</Text>
              <Text style={styles.stripSub}>칩을 누르면 유리한 6성 카운터를 바로 보여줍니다</Text>
            </View>
            <Pressable onPress={() => router.push('/matchup')} hitSlop={8}>
              <Text style={styles.moreLink}>전체 검색 →</Text>
            </Pressable>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalList}
          >
            {FEATURED_BOSSES.map((boss) => {
              const topWeakness = getWeaknessList(boss.pokemonTypes)[0];
              return (
                <Pressable
                  key={boss.id}
                  onPress={() =>
                    router.push({ pathname: '/matchup', params: { boss: boss.nameKo } })
                  }
                  style={({ pressed }) => [styles.bossQuickCard, pressed && styles.pressed]}
                >
                  <View style={styles.bossTagBox}>
                    <Image
                      source={boss.imageSource}
                      style={styles.bossTagImg}
                      resizeMode="contain"
                    />
                  </View>
                  <View style={styles.bossQuickFooter}>
                    <View style={styles.bossQuickNameRow}>
                      <Text style={styles.bossQuickName} numberOfLines={1}>
                        {boss.nameKo}
                      </Text>
                      <Text style={styles.bossQuickSeries}>{boss.series}탄</Text>
                    </View>
                    {topWeakness && (
                      <View style={styles.weaknessMiniRow}>
                        <Text style={styles.weaknessMiniLabel}>약점</Text>
                        <TypeBadge
                          type={topWeakness.type}
                          suffix={`${topWeakness.multiplier}x`}
                          size="xs"
                        />
                      </View>
                    )}
                  </View>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* ===== SUPPORT TICKET QUICK SCAN STRIP ===== */}
        <View style={styles.stripSection}>
          <View style={styles.stripHeader}>
            <View>
              <Text style={styles.stripTitle}>내 서포트 QR 퀵 슬롯</Text>
              <Text style={styles.stripSub}>터치하면 해당 티켓 스캔 화면으로 바로 이동합니다</Text>
            </View>
            <Pressable onPress={() => router.push('/scan')} hitSlop={8}>
              <Text style={styles.moreLink}>전체 보기 →</Text>
            </Pressable>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalList}
          >
            {supportCards.map((card, idx) => (
              <Pressable
                key={card.id}
                onPress={() =>
                  router.push({ pathname: '/scan', params: { index: String(idx) } })
                }
                style={({ pressed }) => [styles.qrQuickCard, pressed && styles.pressed]}
              >
                <View style={styles.qrThumbWhiteBox}>
                  <Image
                    source={getSupportThumb(card)}
                    style={styles.qrThumbImg}
                    resizeMode="contain"
                  />
                </View>
                <Text style={styles.qrQuickCode}>{card.code}</Text>
                <Text style={styles.qrQuickName} numberOfLines={1}>
                  {card.title.replace(' 서포트 티켓', '').replace(' 렌탈 QR 티켓', '')}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 28,
    gap: 16,
  },
  heroOuter: {
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: 'rgba(0, 229, 255, 0.42)',
    overflow: 'hidden',
    shadowColor: COLORS.primary,
    shadowOpacity: 0.22,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  heroCard: {
    padding: 16,
    gap: 12,
    position: 'relative',
    overflow: 'hidden',
  },
  glowOrbLeft: {
    position: 'absolute',
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: 'rgba(255, 109, 0, 0.14)',
    top: 24,
    left: -50,
  },
  glowOrbRight: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(0, 229, 255, 0.14)',
    top: 10,
    right: -50,
  },
  hudRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  myBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.secondaryContainer,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.55)',
  },
  myBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.onSecondaryContainer,
    letterSpacing: 0.6,
  },
  offlineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    backgroundColor: 'rgba(0, 230, 118, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.4)',
  },
  offlineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.success,
  },
  offlineText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.success,
    letterSpacing: 0.5,
  },
  logoStage: {
    height: 118,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    marginTop: 2,
  },
  legendariesBg: {
    position: 'absolute',
    width: '104%',
    height: 112,
    opacity: 0.88,
  },
  logoGlowBacking: {
    position: 'absolute',
    width: 190,
    height: 58,
    borderRadius: 30,
    backgroundColor: 'rgba(11, 14, 23, 0.62)',
  },
  brandLogo: {
    width: 235,
    height: 86,
  },
  heroTagline: {
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.onPrimaryContainer,
    letterSpacing: 0.1,
    marginTop: -2,
  },
  heroCtaWrap: {
    borderRadius: RADIUS.md,
    overflow: 'hidden',
    marginTop: 2,
  },
  heroCta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  heroCtaLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  heroCtaIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.onPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroCtaTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.onPrimary,
  },
  heroCtaSub: {
    fontSize: 11,
    fontWeight: '700',
    color: '#00363D',
    marginTop: 1,
  },
  sectionCard: {
    backgroundColor: COLORS.surfaceContainer,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    padding: 14,
    gap: 10,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.onSurface,
  },
  masterRatio: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.secondary,
    fontVariant: ['tabular-nums'],
  },
  masterTrack: {
    width: '100%',
    height: 10,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surfaceContainerHigh,
    overflow: 'hidden',
  },
  masterFill: {
    height: '100%',
    borderRadius: RADIUS.full,
  },
  seriesRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
  },
  seriesMiniCard: {
    flex: 1,
    backgroundColor: COLORS.surfaceContainerHigh,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    padding: 10,
    gap: 6,
  },
  seriesMiniTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  seriesMiniLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.onSurface,
  },
  seriesMiniCount: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
    fontVariant: ['tabular-nums'],
  },
  miniBarTrack: {
    height: 5,
    borderRadius: 3,
    backgroundColor: COLORS.surface,
    overflow: 'hidden',
  },
  miniBarFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: COLORS.primary,
  },
  bentoRow: {
    flexDirection: 'row',
    gap: 12,
  },
  bentoCard: {
    flex: 1,
    backgroundColor: COLORS.surfaceContainer,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    padding: 14,
    gap: 8,
  },
  bentoGold: {
    borderColor: 'rgba(255, 215, 0, 0.35)',
  },
  bentoPurple: {
    borderColor: 'rgba(124, 77, 255, 0.45)',
  },
  bentoIconOrb: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bentoTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.onSurface,
  },
  bentoSub: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.onSurfaceVariant,
    lineHeight: 17,
  },
  stripSection: {
    gap: 10,
  },
  stripHeader: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  stripTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.onSurface,
  },
  stripSub: {
    fontSize: 11,
    fontWeight: '500',
    color: COLORS.onSurfaceVariant,
    marginTop: 2,
  },
  moreLink: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  horizontalList: {
    gap: 10,
    paddingRight: 4,
  },
  bossQuickCard: {
    width: 146,
    backgroundColor: COLORS.surfaceContainer,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    padding: 8,
    gap: 8,
  },
  bossTagBox: {
    width: '100%',
    aspectRatio: 300 / 169,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.surfaceContainerHigh,
    padding: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bossTagImg: {
    width: '100%',
    height: '100%',
  },
  bossQuickFooter: {
    gap: 5,
  },
  bossQuickNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bossQuickName: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.onSurface,
    flex: 1,
  },
  bossQuickSeries: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.primary,
  },
  weaknessMiniRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  weaknessMiniLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.onSurfaceVariant,
  },
  qrQuickCard: {
    width: 106,
    backgroundColor: COLORS.surfaceContainer,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    padding: 8,
    alignItems: 'center',
    gap: 5,
  },
  qrThumbWhiteBox: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.safeWhite,
    padding: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qrThumbImg: {
    width: '100%',
    height: '100%',
  },
  qrQuickCode: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.primary,
    fontVariant: ['tabular-nums'],
  },
  qrQuickName: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  pressed: {
    transform: [{ scale: 0.97 }],
  },
});
