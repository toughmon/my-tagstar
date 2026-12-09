import React, { useEffect, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Image as ExpoImage } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Text as SvgText } from 'react-native-svg';
import { COLORS, RADIUS } from '@/constants/theme';

const ZERAORA_BG_GIF = require('../../assets/brand/zeraora_bg.gif');
const TAGSTAR_LOGO = require('../../assets/brand/tagstar_logo.png');

export default function GameStartScreen() {
  const [pulseAnim] = useState(() => new Animated.Value(1));
  const [fadeInAnim] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const useNative = Platform.OS !== 'web';

    Animated.timing(fadeInAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: useNative,
    }).start();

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

    pulseLoop.start();

    return () => {
      pulseLoop.stop();
    };
  }, [fadeInAnim, pulseAnim]);

  const handleStart = () => {
    router.replace('/scan');
  };

  return (
    <Pressable style={styles.root} onPress={handleStart}>
      {/* 풀스크린 애니메이션 제라오라 배경 GIF (iOS / Android / Web 자동 재생) */}
      <ExpoImage
        source={ZERAORA_BG_GIF}
        style={styles.bgGif}
        contentFit="cover"
        contentPosition="center"
        autoplay
      />

      {/* 상·하단만 살짝 눌러주어 중앙 제라오라가 100% 선명하게 보이도록 처리 */}
      <LinearGradient
        colors={[
          'rgba(6, 9, 18, 0.58)',
          'rgba(6, 9, 18, 0.0)',
          'rgba(6, 9, 18, 0.0)',
          'rgba(6, 9, 18, 0.82)',
        ]}
        locations={[0, 0.26, 0.72, 1]}
        style={styles.overlay}
      >
        <SafeAreaView style={styles.safeArea}>
          {/* 상단 통합 게임 타이틀 로고: 노란색 MY + 공식 포켓몬태그스타 로고 */}
          <Animated.View style={[styles.logoLockup, { opacity: fadeInAnim }]}>
            <View style={styles.myEmblemWrap}>
              <Svg width={220} height={82} viewBox="0 0 220 82">
                <SvgText
                  x="110"
                  y="64"
                  textAnchor="middle"
                  fontSize="62"
                  fontWeight="900"
                  fontStyle="italic"
                  letterSpacing="4"
                  stroke="#D8DCE8"
                  strokeWidth={17}
                  strokeLinejoin="round"
                  fill="#D8DCE8"
                >
                  MY
                </SvgText>
                <SvgText
                  x="110"
                  y="64"
                  textAnchor="middle"
                  fontSize="62"
                  fontWeight="900"
                  fontStyle="italic"
                  letterSpacing="4"
                  stroke="#090D1A"
                  strokeWidth={8.5}
                  strokeLinejoin="round"
                  fill="#090D1A"
                >
                  MY
                </SvgText>
                <SvgText
                  x="110"
                  y="64"
                  textAnchor="middle"
                  fontSize="62"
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
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#060912',
  },
  bgGif: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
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
    paddingTop: 14,
    paddingBottom: 38,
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
    width: '84%',
    maxWidth: 310,
    height: 102,
  },
  bottomArea: {
    alignItems: 'center',
    gap: 10,
  },
  startPill: {
    paddingHorizontal: 36,
    paddingVertical: 14,
    borderRadius: RADIUS.full,
    backgroundColor: 'rgba(11, 14, 23, 0.72)',
    borderWidth: 2,
    borderColor: COLORS.primary,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.55,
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
