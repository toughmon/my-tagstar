import React, { useEffect, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  ImageBackground,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, {
  Circle,
  Defs,
  Path,
  RadialGradient,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import { COLORS, RADIUS } from '@/constants/theme';

const START_BG = require('../../assets/brand/start_bg.jpg');
const TAGSTAR_LOGO = require('../../assets/brand/tagstar_logo.png');
const ZERAORA_HERO = require('../../assets/brand/zeraora_hero.png');

export default function GameStartScreen() {
  const [heroFloatAnim] = useState(() => new Animated.Value(0));
  const [pulseAnim] = useState(() => new Animated.Value(1));
  const [sparkAnim] = useState(() => new Animated.Value(0.65));
  const [fadeInAnim] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const useNative = Platform.OS !== 'web';

    Animated.timing(fadeInAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: useNative,
    }).start();

    const floatLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(heroFloatAnim, {
          toValue: -10,
          duration: 1600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: useNative,
        }),
        Animated.timing(heroFloatAnim, {
          toValue: 0,
          duration: 1600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: useNative,
        }),
      ])
    );

    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 0.45,
          duration: 950,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: useNative,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 950,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: useNative,
        }),
      ])
    );

    const sparkLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(sparkAnim, {
          toValue: 1,
          duration: 700,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: useNative,
        }),
        Animated.timing(sparkAnim, {
          toValue: 0.55,
          duration: 700,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: useNative,
        }),
      ])
    );

    floatLoop.start();
    pulseLoop.start();
    sparkLoop.start();

    return () => {
      floatLoop.stop();
      pulseLoop.stop();
      sparkLoop.stop();
    };
  }, [fadeInAnim, heroFloatAnim, pulseAnim, sparkAnim]);

  const handleStart = () => {
    router.replace('/scan');
  };

  return (
    <Pressable style={styles.root} onPress={handleStart}>
      <ImageBackground source={START_BG} style={styles.bg} resizeMode="cover">
        {/* 시네마틱 상·하단 비네팅 */}
        <LinearGradient
          colors={[
            'rgba(7, 11, 26, 0.62)',
            'rgba(7, 11, 26, 0.14)',
            'rgba(7, 11, 26, 0.18)',
            'rgba(7, 11, 26, 0.86)',
          ]}
          locations={[0, 0.28, 0.68, 1]}
          style={styles.overlay}
        >
          <SafeAreaView style={styles.safeArea}>
            {/* 상단 통합 게임 타이틀 로고: 아케이드 MY 엠블럼 + 포켓몬태그스타 공식 로고 */}
            <Animated.View style={[styles.logoLockup, { opacity: fadeInAnim }]}>
              <View style={styles.myEmblemWrap}>
                <Svg width={220} height={86} viewBox="0 0 220 86">
                  {/* 1. 외곽 실버/화이트 스티커 테두리 */}
                  <SvgText
                    x="110"
                    y="66"
                    textAnchor="middle"
                    fontSize="64"
                    fontWeight="900"
                    fontStyle="italic"
                    letterSpacing="4"
                    stroke="#D8DCE8"
                    strokeWidth={18}
                    strokeLinejoin="round"
                    fill="#D8DCE8"
                  >
                    MY
                  </SvgText>

                  {/* 2. 딥 블랙 아웃라인 */}
                  <SvgText
                    x="110"
                    y="66"
                    textAnchor="middle"
                    fontSize="64"
                    fontWeight="900"
                    fontStyle="italic"
                    letterSpacing="4"
                    stroke="#090D1A"
                    strokeWidth={9}
                    strokeLinejoin="round"
                    fill="#090D1A"
                  >
                    MY
                  </SvgText>

                  {/* 3. 최상단 순수 선명한 노란색 채우기 (테두리에 가려지지 않도록 분리) */}
                  <SvgText
                    x="110"
                    y="66"
                    textAnchor="middle"
                    fontSize="64"
                    fontWeight="900"
                    fontStyle="italic"
                    letterSpacing="4"
                    fill="#FFE600"
                  >
                    MY
                  </SvgText>
                </Svg>
              </View>

              <Image
                source={TAGSTAR_LOGO}
                style={styles.logo}
                resizeMode="contain"
              />
            </Animated.View>

            {/* 중앙 제라오라 히어로 스테이지 */}
            <View style={styles.heroCenterStage}>
              {/* 백그라운드 플라스마 에너지 오라 & 번개 링 */}
              <Animated.View
                pointerEvents="none"
                style={[styles.plasmaAuraWrap, { opacity: sparkAnim }]}
              >
                <Svg width={380} height={380} viewBox="0 0 380 380">
                  <Defs>
                    <RadialGradient id="plasmaHalo" cx="50%" cy="50%" r="50%">
                      <Stop offset="0%" stopColor="#00E5FF" stopOpacity="0.45" />
                      <Stop offset="48%" stopColor="#FFE100" stopOpacity="0.18" />
                      <Stop offset="100%" stopColor="#00E5FF" stopOpacity="0" />
                    </RadialGradient>
                  </Defs>
                  <Circle cx="190" cy="190" r="178" fill="url(#plasmaHalo)" />
                  <Circle
                    cx="190"
                    cy="190"
                    r="138"
                    stroke="#00E5FF"
                    strokeOpacity="0.35"
                    strokeWidth="2.2"
                    strokeDasharray="16 10"
                    fill="none"
                  />
                  {/* 다이나믹 전기 스파크 라인 */}
                  <Path
                    d="M44 130 L80 150 L64 168 L104 184"
                    stroke="#00E5FF"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                  />
                  <Path
                    d="M332 108 L292 138 L310 154 L274 176"
                    stroke="#FFE100"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                  />
                  <Path
                    d="M308 268 L276 244 L288 228 L252 214"
                    stroke="#00E5FF"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                  />
                </Svg>
              </Animated.View>

              {/* 제라오라 메인 캐릭터 */}
              <Animated.View
                style={[
                  styles.zeraoraWrap,
                  {
                    opacity: fadeInAnim,
                    transform: [{ translateY: heroFloatAnim }],
                  },
                ]}
              >
                <Image
                  source={ZERAORA_HERO}
                  style={styles.zeraoraImg}
                  resizeMode="contain"
                />
              </Animated.View>
            </View>

            {/* 하단 게임 시작 버튼 */}
            <View style={styles.bottomArea}>
              <Animated.View style={{ opacity: pulseAnim }}>
                <View style={styles.startPill}>
                  <Text style={styles.startText}>TOUCH TO START</Text>
                </View>
              </Animated.View>
              <Text style={styles.subCaption}>화면을 터치하여 시작하기</Text>
            </View>
          </SafeAreaView>
        </LinearGradient>
      </ImageBackground>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  bg: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  overlay: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 34,
  },
  logoLockup: {
    alignItems: 'center',
    width: '100%',
  },
  myEmblemWrap: {
    marginBottom: -18,
    zIndex: 2,
  },
  logo: {
    width: '86%',
    maxWidth: 320,
    height: 108,
  },
  heroCenterStage: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  plasmaAuraWrap: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  zeraoraWrap: {
    width: '100%',
    maxWidth: 385,
    height: 375,
    alignItems: 'center',
    justifyContent: 'center',
  },
  zeraoraImg: {
    width: '100%',
    height: '100%',
  },
  bottomArea: {
    alignItems: 'center',
    gap: 9,
  },
  startPill: {
    paddingHorizontal: 36,
    paddingVertical: 14,
    borderRadius: RADIUS.full,
    backgroundColor: 'rgba(11, 14, 23, 0.78)',
    borderWidth: 2,
    borderColor: COLORS.primary,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.5,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 0 },
    elevation: 6,
  },
  startText: {
    fontSize: 17,
    fontWeight: '900',
    color: COLORS.white,
    letterSpacing: 2.6,
  },
  subCaption: {
    fontSize: 12,
    fontWeight: '700',
    color: 'rgba(239, 240, 254, 0.82)',
    letterSpacing: 0.4,
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
});
