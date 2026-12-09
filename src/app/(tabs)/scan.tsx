import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  ImageSourcePropType,
  LayoutChangeEvent,
  Modal,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Brightness from 'expo-brightness';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { COLORS, RADIUS } from '@/constants/theme';
import { SUPPORT_PRESET_IMAGES } from '@/data/chips';
import { PresetSupportArtKey, SupportCard, useTagStar } from '@/store/TagStarContext';

const PRESET_ART_MAP: Record<PresetSupportArtKey, ImageSourcePropType> = {
  duraludon: SUPPORT_PRESET_IMAGES.duraludon,
  sirfetchd: SUPPORT_PRESET_IMAGES.sirfetchd,
  mimikyu: SUPPORT_PRESET_IMAGES.mimikyu,
  rayquaza: SUPPORT_PRESET_IMAGES.rayquaza,
  blastoise: SUPPORT_PRESET_IMAGES.blastoise,
  lucario: SUPPORT_PRESET_IMAGES.lucario,
};

function getCardImageSource(card: SupportCard): ImageSourcePropType {
  if (card.imageUri) {
    return { uri: card.imageUri };
  }
  return PRESET_ART_MAP[card.presetArtKey ?? 'duraludon'];
}

export default function SupportScanScreen() {
  const { supportCards, addSupportCard, removeSupportCard } = useTagStar();
  const { index: indexParam } = useLocalSearchParams<{ index?: string }>();

  const parsedIndex = indexParam !== undefined ? Number(indexParam) : NaN;
  const initialIndex = Number.isFinite(parsedIndex) ? parsedIndex : 0;

  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [lastIndexParam, setLastIndexParam] = useState(indexParam);
  if (indexParam !== lastIndexParam) {
    setLastIndexParam(indexParam);
    if (Number.isFinite(parsedIndex)) {
      setActiveIndex(parsedIndex);
    }
  }
  const [locked, setLocked] = useState(false);
  const [brightnessBoost, setBrightnessBoost] = useState(true);
  const [fullscreenOpen, setFullscreenOpen] = useState(false);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [cardTitle, setCardTitle] = useState('');
  const [pickedUri, setPickedUri] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SupportCard | null>(null);

  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const [carouselSize, setCarouselSize] = useState({
    width: windowWidth,
    height: Math.max(360, Math.round(windowHeight * 0.54)),
  });
  const flatListRef = useRef<FlatList<SupportCard>>(null);
  const prevBrightnessRef = useRef<number | null>(null);

  const syncHardwareBrightness = useCallback(async (enable: boolean) => {
    if (Platform.OS === 'web') return;
    try {
      const available = await Brightness.isAvailableAsync();
      if (!available) return;

      if (enable) {
        if (prevBrightnessRef.current === null) {
          prevBrightnessRef.current = await Brightness.getBrightnessAsync();
        }
        await Brightness.setBrightnessAsync(1);
        await activateKeepAwakeAsync('scanner');
      } else {
        if (prevBrightnessRef.current !== null) {
          await Brightness.setBrightnessAsync(prevBrightnessRef.current);
          prevBrightnessRef.current = null;
        }
        await deactivateKeepAwake('scanner');
      }
    } catch (err) {
      console.warn('밝기 제어 실패:', err);
    }
  }, []);

  useEffect(() => {
    syncHardwareBrightness(brightnessBoost);
  }, [brightnessBoost, syncHardwareBrightness]);

  useEffect(() => {
    return () => {
      syncHardwareBrightness(false);
    };
  }, [syncHardwareBrightness]);

  const safeIndex =
    supportCards.length > 0 ? Math.min(activeIndex, supportCards.length - 1) : 0;
  const currentCard = supportCards[safeIndex] ?? null;

  const scrollToCard = useCallback(
    (nextIndex: number, animated = true) => {
      if (supportCards.length === 0) return;
      const clamped = Math.max(0, Math.min(nextIndex, supportCards.length - 1));
      setActiveIndex(clamped);
      flatListRef.current?.scrollToIndex({ index: clamped, animated });
    },
    [supportCards.length]
  );

  useEffect(() => {
    if (Number.isFinite(parsedIndex) && supportCards.length > 0) {
      const clamped = Math.max(0, Math.min(parsedIndex, supportCards.length - 1));
      flatListRef.current?.scrollToIndex({ index: clamped, animated: false });
    }
  }, [parsedIndex, supportCards.length]);

  const goPrev = () => {
    if (locked || supportCards.length <= 1) return;
    const next = (safeIndex - 1 + supportCards.length) % supportCards.length;
    scrollToCard(next);
  };

  const goNext = () => {
    if (locked || supportCards.length <= 1) return;
    const next = (safeIndex + 1) % supportCards.length;
    scrollToCard(next);
  };

  const handleCarouselLayout = (e: LayoutChangeEvent) => {
    const nextW = Math.round(e.nativeEvent.layout.width);
    const nextH = Math.round(e.nativeEvent.layout.height);
    if (nextW > 0 && nextH > 0 && (nextW !== carouselSize.width || nextH !== carouselSize.height)) {
      setCarouselSize({ width: nextW, height: nextH });
    }
  };

  const handleCarouselScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (carouselSize.width <= 0) return;
    const idx = Math.round(e.nativeEvent.contentOffset.x / carouselSize.width);
    if (idx >= 0 && idx < supportCards.length && idx !== activeIndex) {
      setActiveIndex(idx);
    }
  };

  const pickImage = async (fromCamera: boolean) => {
    try {
      if (fromCamera) {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (!perm.granted) {
          Alert.alert('권한 필요', '카메라 접근 권한을 허용해 주세요.');
          return;
        }
      } else {
        const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!perm.granted) {
          Alert.alert('권한 필요', '사진 보관함 접근 권한을 허용해 주세요.');
          return;
        }
      }

      const result = fromCamera
        ? await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            quality: 0.9,
          })
        : await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            quality: 0.9,
          });

      if (!result.canceled && result.assets[0]) {
        setPickedUri(result.assets[0].uri);
        setFormError(null);
      }
    } catch (err) {
      console.warn('이미지 선택 실패:', err);
      setFormError('이미지를 불러오지 못했습니다.');
    }
  };

  const handleSaveCard = async () => {
    if (!pickedUri) {
      setFormError('서포트카드 이미지를 먼저 선택해 주세요.');
      return;
    }
    await addSupportCard(cardTitle || '내 서포트 티켓', pickedUri);
    setCardTitle('');
    setPickedUri(null);
    setFormError(null);
    setAddModalOpen(false);
    scrollToCard(0, false);
  };

  const requestDelete = (card: SupportCard) => {
    if (locked) return;
    setDeleteTarget(card);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const nextLength = supportCards.length - 1;
    await removeSupportCard(deleteTarget.id);
    setDeleteTarget(null);
    if (nextLength > 0) {
      const nextIdx = Math.min(safeIndex, nextLength - 1);
      setActiveIndex(nextIdx);
      flatListRef.current?.scrollToIndex({ index: nextIdx, animated: false });
    } else {
      setActiveIndex(0);
    }
  };

  const openFullscreen = () => {
    if (!currentCard) return;
    setBrightnessBoost(true);
    setFullscreenOpen(true);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Top Header */}
      <View style={styles.header}>
        <View style={styles.headerTopRow}>
          <Text style={styles.headline}>서포트 스캔</Text>
          <Pressable
            onPress={() => setAddModalOpen(true)}
            style={({ pressed }) => [styles.addPillBtn, pressed && styles.pressed]}
          >
            <Ionicons name="add" size={16} color={COLORS.primary} />
            <Text style={styles.addPillText}>카드 등록</Text>
          </Pressable>
        </View>

        {/* Brightness Boost Status Pill + OFFLINE READY */}
        <View style={styles.statusRow}>
          <Pressable
            onPress={() => setBrightnessBoost((v) => !v)}
            style={[
              styles.boostPill,
              !brightnessBoost && styles.boostPillOff,
            ]}
          >
            <Ionicons
              name="sunny"
              size={13}
              color={brightnessBoost ? COLORS.secondary : COLORS.onSurfaceVariant}
            />
            <Text
              style={[
                styles.boostPillText,
                !brightnessBoost && styles.boostPillTextOff,
              ]}
            >
              {brightnessBoost ? '밝기 100% 자동 부스트 ON' : '밝기 부스트 OFF (터치해 켜기)'}
            </Text>
          </Pressable>
          <Text style={styles.offlineMono}>OFFLINE READY</Text>
        </View>
      </View>

      {/* Main QR Scanner Pass Carousel */}
      <View style={styles.main}>
        {!currentCard ? (
          <View style={styles.emptyCard}>
            <MaterialCommunityIcons name="qrcode-plus" size={44} color={COLORS.primary} />
            <Text style={styles.emptyTitle}>등록된 서포트카드가 없습니다</Text>
            <Text style={styles.emptyDesc}>
              우측 상단의 [+ 카드 등록]을 눌러 실물 서포트 티켓이나 QR 이미지를 추가해 주세요.
            </Text>
            <Pressable
              onPress={() => setAddModalOpen(true)}
              style={styles.primaryActionBtn}
            >
              <Text style={styles.primaryActionText}>서포트카드 등록하기</Text>
            </Pressable>
          </View>
        ) : (
          <>
            <View style={styles.carouselStage} onLayout={handleCarouselLayout}>
              <FlatList
                ref={flatListRef}
                data={supportCards}
                keyExtractor={(item) => item.id}
                horizontal
                pagingEnabled
                scrollEnabled={!locked}
                showsHorizontalScrollIndicator={false}
                bounces={false}
                decelerationRate="fast"
                scrollEventThrottle={16}
                onScroll={handleCarouselScroll}
                onMomentumScrollEnd={handleCarouselScroll}
                style={{ width: carouselSize.width, height: carouselSize.height }}
                getItemLayout={(_, index) => ({
                  length: carouselSize.width,
                  offset: carouselSize.width * index,
                  index,
                })}
                renderItem={({ item }) => (
                  <View
                    style={[
                      styles.slideItem,
                      { width: carouselSize.width, height: carouselSize.height },
                    ]}
                  >
                    {/* Pure-white >=16px quiet-zone frame */}
                    <View style={styles.whiteCardFrame}>
                      <View style={styles.whiteCardHeader}>
                        <Text style={styles.whiteCardTag}>SUPPORT TICKET</Text>
                        <View style={styles.whiteCardRightGroup}>
                          <Text style={styles.whiteCardCode}>{item.code}</Text>
                          {!locked && (
                            <Pressable
                              accessibilityLabel="카드 삭제"
                              onPress={() => requestDelete(item)}
                              hitSlop={10}
                            >
                              <Ionicons name="trash-outline" size={18} color={COLORS.error} />
                            </Pressable>
                          )}
                        </View>
                      </View>

                      <View style={styles.ticketImageArea}>
                        <Pressable
                          onPress={openFullscreen}
                          style={styles.ticketImageWrapper}
                        >
                          <Image
                            source={getCardImageSource(item)}
                            style={styles.ticketImage}
                            resizeMode="contain"
                          />
                        </Pressable>

                        {/* 이미지 안쪽 좌·우 오버레이 화살표 */}
                        {!locked && supportCards.length > 1 && (
                          <>
                            <Pressable
                              accessibilityLabel="이전 서포트 카드"
                              onPress={goPrev}
                              hitSlop={8}
                              style={({ pressed }) => [
                                styles.innerArrowBtn,
                                styles.innerArrowLeft,
                                pressed && styles.innerArrowPressed,
                              ]}
                            >
                              <Ionicons name="chevron-back" size={20} color={COLORS.white} />
                            </Pressable>

                            <Pressable
                              accessibilityLabel="다음 서포트 카드"
                              onPress={goNext}
                              hitSlop={8}
                              style={({ pressed }) => [
                                styles.innerArrowBtn,
                                styles.innerArrowRight,
                                pressed && styles.innerArrowPressed,
                              ]}
                            >
                              <Ionicons name="chevron-forward" size={20} color={COLORS.white} />
                            </Pressable>
                          </>
                        )}
                      </View>

                      <Text style={styles.whiteCardFooter}>
                        좌우로 스와이프하여 카드를 전환하세요
                      </Text>
                    </View>
                  </View>
                )}
              />
            </View>

            {/* Card Title & Pagination Indicator */}
            <View style={styles.paginationBlock}>
              <Text style={styles.cardTitleText} numberOfLines={1}>
                {currentCard.title}
              </Text>
              {currentCard.subtitle ? (
                <Text style={styles.cardSubtitleText} numberOfLines={1}>
                  {currentCard.subtitle}
                </Text>
              ) : null}
              <View style={styles.dotsAndCounterRow}>
                <View style={styles.dotsRow}>
                  {supportCards.map((card, i) => (
                    <Pressable
                      key={card.id}
                      onPress={() => !locked && scrollToCard(i)}
                      hitSlop={6}
                      style={i === safeIndex ? styles.dotActive : styles.dotInactive}
                    />
                  ))}
                </View>
                <View style={styles.counterBadge}>
                  <Text style={styles.counterText}>
                    {safeIndex + 1} / {supportCards.length}
                  </Text>
                </View>
              </View>
            </View>

            {/* Bottom 2-Column Action Controls */}
            <View style={styles.bottomActionsGrid}>
              <Pressable
                onPress={() => setLocked((v) => !v)}
                style={({ pressed }) => [
                  styles.secondaryActionBtn,
                  locked && styles.secondaryActionBtnLocked,
                  pressed && styles.pressed,
                ]}
              >
                <Ionicons
                  name={locked ? 'lock-closed' : 'lock-open-outline'}
                  size={17}
                  color={locked ? COLORS.onSecondary : COLORS.onSurface}
                />
                <Text
                  style={[
                    styles.secondaryActionText,
                    locked && styles.secondaryActionTextLocked,
                  ]}
                >
                  {locked ? '잠금 해제' : '화면 잠금'}
                </Text>
              </Pressable>

              <Pressable
                onPress={openFullscreen}
                style={({ pressed }) => [
                  styles.primaryActionBtn,
                  pressed && styles.pressed,
                ]}
              >
                <MaterialCommunityIcons
                  name="fullscreen"
                  size={19}
                  color={COLORS.onPrimary}
                />
                <Text style={styles.primaryActionText}>전체화면 태그</Text>
              </Pressable>
            </View>
          </>
        )}
      </View>

      {/* Add Support Card Modal */}
      <Modal
        visible={addModalOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setAddModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>서포트카드 등록</Text>
              <Pressable onPress={() => setAddModalOpen(false)} hitSlop={8}>
                <Ionicons name="close" size={24} color={COLORS.onSurfaceVariant} />
              </Pressable>
            </View>

            <Text style={styles.inputLabel}>카드 이름</Text>
            <TextInput
              value={cardTitle}
              onChangeText={setCardTitle}
              placeholder="예: 따라큐 서포트 티켓"
              placeholderTextColor={COLORS.onSurfaceVariant}
              style={styles.textInput}
            />

            <View style={styles.pickerGrid}>
              <Pressable
                onPress={() => pickImage(false)}
                style={styles.pickerBtn}
              >
                <Ionicons name="images-outline" size={18} color={COLORS.primary} />
                <Text style={styles.pickerBtnText}>갤러리 선택</Text>
              </Pressable>
              <Pressable
                onPress={() => pickImage(true)}
                style={styles.pickerBtn}
              >
                <Ionicons name="camera-outline" size={18} color={COLORS.secondary} />
                <Text style={styles.pickerBtnText}>카메라 촬영</Text>
              </Pressable>
            </View>

            {pickedUri && (
              <View style={styles.previewFrame}>
                <Image
                  source={{ uri: pickedUri }}
                  style={styles.previewImg}
                  resizeMode="contain"
                />
              </View>
            )}

            {formError ? <Text style={styles.formErrorText}>{formError}</Text> : null}

            <Pressable onPress={handleSaveCard} style={styles.saveModalBtn}>
              <Text style={styles.saveModalBtnText}>오프라인 저장하기</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* Delete Confirmation Modal (iOS / Android / Web 공통 동작) */}
      <Modal
        visible={Boolean(deleteTarget)}
        animationType="fade"
        transparent
        onRequestClose={() => setDeleteTarget(null)}
      >
        <Pressable style={styles.confirmBackdrop} onPress={() => setDeleteTarget(null)}>
          <Pressable style={styles.confirmBox} onPress={(e) => e.stopPropagation()}>
            <Text style={styles.confirmTitle}>서포트카드 삭제</Text>
            <Text style={styles.confirmDesc}>
              &apos;{deleteTarget?.title}&apos; 카드를 목록에서 삭제할까요?
            </Text>
            <View style={styles.confirmActions}>
              <Pressable
                onPress={() => setDeleteTarget(null)}
                style={styles.confirmCancelBtn}
              >
                <Text style={styles.confirmCancelText}>취소</Text>
              </Pressable>
              <Pressable
                onPress={handleConfirmDelete}
                style={styles.confirmDeleteBtn}
              >
                <Text style={styles.confirmDeleteText}>삭제</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Pure-White Fullscreen Tag Modal (Stitch Design) */}
      <Modal
        visible={fullscreenOpen}
        animationType="fade"
        onRequestClose={() => setFullscreenOpen(false)}
      >
        <SafeAreaView style={styles.fullWhiteModal}>
          <View style={styles.fullModalHeader}>
            <Text style={styles.fullModalHeaderTitle}>
              전체화면 스캔 모드 (밝기 100%)
            </Text>
            <Pressable
              accessibilityLabel="전체화면 닫기"
              onPress={() => setFullscreenOpen(false)}
              style={styles.fullModalCloseBtn}
            >
              <Ionicons name="close" size={20} color={COLORS.onSurface} />
            </Pressable>
          </View>

          <View style={styles.fullModalCenter}>
            {currentCard && (
              <Image
                source={getCardImageSource(currentCard)}
                style={styles.fullTicketImage}
                resizeMode="contain"
              />
            )}
            <Text style={styles.fullModalCardTitle}>{currentCard?.title}</Text>
            {currentCard?.subtitle ? (
              <Text style={styles.fullModalSubtitle}>{currentCard.subtitle}</Text>
            ) : null}
          </View>

          <Text style={styles.fullModalHint}>
            기기 멀티 스캐너 위에 QR코드를 맞춰 대주세요
          </Text>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    gap: 12,
  },
  headerTopRow: {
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
  addPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surfaceContainerHigh,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
  },
  addPillText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '700',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  boostPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.secondaryContainer,
    borderWidth: 1,
    borderColor: COLORS.secondary,
  },
  boostPillOff: {
    backgroundColor: COLORS.surfaceContainerHigh,
    borderColor: COLORS.outlineVariant,
  },
  boostPillText: {
    color: COLORS.onSecondaryContainer,
    fontSize: 12,
    fontWeight: '700',
  },
  boostPillTextOff: {
    color: COLORS.onSurfaceVariant,
  },
  offlineMono: {
    color: COLORS.onSurfaceVariant,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.4,
    fontVariant: ['tabular-nums'],
  },
  main: {
    flex: 1,
    paddingVertical: 8,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  carouselStage: {
    width: '100%',
    flex: 1,
    minHeight: 360,
  },
  slideItem: {
    paddingHorizontal: 14,
    paddingVertical: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  whiteCardFrame: {
    width: '100%',
    maxWidth: 420,
    height: '100%',
    maxHeight: 480,
    backgroundColor: COLORS.safeWhite,
    borderRadius: RADIUS.xl,
    borderWidth: 2,
    borderColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  whiteCardHeader: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  whiteCardTag: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.onSafeWhite,
    letterSpacing: 0.2,
  },
  whiteCardRightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  whiteCardCode: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.onSafeWhite,
    fontVariant: ['tabular-nums'],
  },
  ticketImageArea: {
    flex: 1,
    width: '100%',
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ticketImageWrapper: {
    flex: 1,
    width: '100%',
    backgroundColor: COLORS.safeWhite,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ticketImage: {
    width: '100%',
    height: '100%',
  },
  innerArrowBtn: {
    position: 'absolute',
    top: '50%',
    marginTop: -18,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(11, 14, 23, 0.48)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.28)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  innerArrowLeft: {
    left: 6,
  },
  innerArrowRight: {
    right: 6,
  },
  innerArrowPressed: {
    backgroundColor: 'rgba(11, 14, 23, 0.78)',
    transform: [{ scale: 0.94 }],
  },
  whiteCardFooter: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.outline,
    textAlign: 'center',
  },
  paginationBlock: {
    alignItems: 'center',
    gap: 5,
    marginVertical: 8,
    paddingHorizontal: 16,
  },
  cardTitleText: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  cardSubtitleText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.onSurfaceVariant,
  },
  dotsAndCounterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dotActive: {
    width: 20,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
  },
  dotInactive: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.outline,
  },
  counterBadge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surfaceContainerHigh,
  },
  counterText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.onSurface,
    fontVariant: ['tabular-nums'],
  },
  bottomActionsGrid: {
    width: '100%',
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 6,
  },
  secondaryActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 13,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceContainerHigh,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
  },
  secondaryActionBtnLocked: {
    backgroundColor: COLORS.secondary,
    borderColor: COLORS.secondary,
  },
  secondaryActionText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  secondaryActionTextLocked: {
    color: COLORS.onSecondary,
  },
  primaryActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 13,
    paddingHorizontal: 14,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary,
  },
  primaryActionText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.onPrimary,
  },
  pressed: {
    transform: [{ scale: 0.97 }],
  },
  emptyCard: {
    flex: 1,
    width: '100%',
    backgroundColor: COLORS.surfaceContainer,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  emptyDesc: {
    fontSize: 13,
    color: COLORS.onSurfaceVariant,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 8,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: COLORS.surfaceContainer,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    borderTopWidth: 1,
    borderColor: COLORS.outlineVariant,
    padding: 20,
    gap: 12,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.onSurface,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.onSurfaceVariant,
  },
  textInput: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: COLORS.onSurface,
  },
  pickerGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  pickerBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceContainerHigh,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
  },
  pickerBtnText: {
    color: COLORS.onSurface,
    fontSize: 13,
    fontWeight: '700',
  },
  previewFrame: {
    height: 170,
    backgroundColor: COLORS.safeWhite,
    borderRadius: RADIUS.md,
    padding: 12,
  },
  previewImg: {
    width: '100%',
    height: '100%',
  },
  saveModalBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    marginTop: 4,
  },
  saveModalBtnText: {
    color: COLORS.onPrimary,
    fontSize: 14,
    fontWeight: '800',
  },
  formErrorText: {
    color: COLORS.error,
    fontSize: 12,
    fontWeight: '700',
  },
  confirmBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  confirmBox: {
    width: '100%',
    maxWidth: 320,
    backgroundColor: COLORS.surfaceContainer,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    padding: 20,
    gap: 12,
  },
  confirmTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.onSurface,
  },
  confirmDesc: {
    fontSize: 14,
    color: COLORS.onSurfaceVariant,
    lineHeight: 20,
  },
  confirmActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  confirmCancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceContainerHigh,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    alignItems: 'center',
  },
  confirmCancelText: {
    color: COLORS.onSurface,
    fontSize: 14,
    fontWeight: '700',
  },
  confirmDeleteBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.error,
    alignItems: 'center',
  },
  confirmDeleteText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '800',
  },
  fullWhiteModal: {
    flex: 1,
    backgroundColor: COLORS.safeWhite,
    padding: 24,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  fullModalHeader: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  fullModalHeaderTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.onSafeWhite,
  },
  fullModalCloseBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullModalCenter: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  fullTicketImage: {
    width: '100%',
    height: 360,
  },
  fullModalCardTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.onSafeWhite,
  },
  fullModalSubtitle: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.outline,
  },
  fullModalHint: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.outline,
    textAlign: 'center',
  },
});
