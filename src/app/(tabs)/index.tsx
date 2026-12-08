import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Dimensions,
  FlatList,
  Image,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Brightness from 'expo-brightness';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { COLORS } from '@/constants/theme';
import { SupportCard, useTagStar } from '@/store/TagStarContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH - 48;

export default function SupportScanScreen() {
  const { supportCards, addSupportCard, removeSupportCard } = useTagStar();

  const [activeIndex, setActiveIndex] = useState(0);
  const [touchLocked, setTouchLocked] = useState(false);
  const [brightnessBoost, setBrightnessBoost] = useState(false);
  const [fullscreenCard, setFullscreenCard] = useState<SupportCard | null>(null);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [cardTitle, setCardTitle] = useState('');
  const [pickedUri, setPickedUri] = useState<string | null>(null);

  const prevBrightnessRef = useRef<number | null>(null);

  const applyMaxBrightness = useCallback(async (enable: boolean) => {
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
        setBrightnessBoost(true);
      } else {
        if (prevBrightnessRef.current !== null) {
          await Brightness.setBrightnessAsync(prevBrightnessRef.current);
          prevBrightnessRef.current = null;
        }
        await deactivateKeepAwake('scanner');
        setBrightnessBoost(false);
      }
    } catch (err) {
      console.warn('밝기 제어 실패:', err);
    }
  }, []);

  useEffect(() => {
    return () => {
      applyMaxBrightness(false);
    };
  }, [applyMaxBrightness]);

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
      }
    } catch (err) {
      console.warn('이미지 선택 실패:', err);
      Alert.alert('오류', '이미지를 불러오지 못했습니다.');
    }
  };

  const handleSaveCard = async () => {
    if (!pickedUri) {
      Alert.alert('이미지 선택', '서포트카드 이미지를 먼저 선택해 주세요.');
      return;
    }
    await addSupportCard(cardTitle || `서포트카드 ${supportCards.length + 1}`, pickedUri);
    setCardTitle('');
    setPickedUri(null);
    setAddModalOpen(false);
    setActiveIndex(0);
  };

  const confirmDelete = (card: SupportCard) => {
    Alert.alert('카드 삭제', `'${card.title}' 카드를 삭제할까요?`, [
      { text: '취소', style: 'cancel' },
      {
        text: '삭제',
        style: 'destructive',
        onPress: () => removeSupportCard(card.id),
      },
    ]);
  };

  const openFullscreenScan = async (card: SupportCard) => {
    setFullscreenCard(card);
    await applyMaxBrightness(true);
  };

  const closeFullscreenScan = async () => {
    setFullscreenCard(null);
    await applyMaxBrightness(false);
  };

  const currentCard = supportCards[activeIndex] ?? supportCards[0] ?? null;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>서포트 스캔</Text>
          <Text style={styles.subtitle}>오프라인 서포트카드 & QR 멀티 스캐너 태그</Text>
        </View>
        <Pressable
          style={styles.addBtn}
          onPress={() => setAddModalOpen(true)}
        >
          <Ionicons name="add" size={18} color="#0B0E17" />
          <Text style={styles.addBtnText}>카드 등록</Text>
        </Pressable>
      </View>

      <View style={styles.statusRow}>
        <Pressable
          style={[styles.pillBadge, brightnessBoost && styles.pillBadgeActive]}
          onPress={() => applyMaxBrightness(!brightnessBoost)}
        >
          <Ionicons
            name="sunny"
            size={14}
            color={brightnessBoost ? '#0B0E17' : COLORS.gold}
          />
          <Text
            style={[
              styles.pillBadgeText,
              brightnessBoost && styles.pillBadgeTextActive,
            ]}
          >
            {brightnessBoost ? '밝기 100% ON' : '밝기 100% 켜기'}
          </Text>
        </Pressable>

        <Pressable
          style={[styles.pillBadge, touchLocked && styles.pillLockActive]}
          onPress={() => setTouchLocked((v) => !v)}
        >
          <Ionicons
            name={touchLocked ? 'lock-closed' : 'lock-open-outline'}
            size={14}
            color={touchLocked ? COLORS.white : COLORS.textSecondary}
          />
          <Text
            style={[
              styles.pillBadgeText,
              touchLocked && { color: COLORS.white },
            ]}
          >
            {touchLocked ? '스와이프 잠김' : '스와이프 잠금'}
          </Text>
        </Pressable>
      </View>

      {supportCards.length === 0 ? (
        <View style={styles.emptyBox}>
          <View style={styles.emptyIconCircle}>
            <Ionicons name="qr-code-outline" size={44} color={COLORS.cyan} />
          </View>
          <Text style={styles.emptyTitle}>등록된 서포트카드가 없습니다</Text>
          <Text style={styles.emptyDesc}>
            실물 서포트 포켓몬 티켓이나 트레이너 QR 이미지를 등록해 두면{'\n'}
            인터넷 없이도 게임기에 바로 태그할 수 있습니다.
          </Text>
          <Pressable
            style={styles.emptyCta}
            onPress={() => setAddModalOpen(true)}
          >
            <Ionicons name="camera-outline" size={18} color="#0B0E17" />
            <Text style={styles.emptyCtaText}>첫 서포트카드 등록하기</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.carouselSection}>
          <FlatList
            data={supportCards}
            keyExtractor={(item) => item.id}
            horizontal
            pagingEnabled
            scrollEnabled={!touchLocked}
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(e) => {
              const idx = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
              setActiveIndex(idx);
            }}
            renderItem={({ item }) => (
              <View style={styles.slideWrapper}>
                <View style={styles.cardShell}>
                  <View style={styles.cardHeaderRow}>
                    <Text style={styles.cardTitle} numberOfLines={1}>
                      {item.title}
                    </Text>
                    {!touchLocked && (
                      <Pressable
                        onPress={() => confirmDelete(item)}
                        hitSlop={8}
                      >
                        <Ionicons name="trash-outline" size={18} color={COLORS.danger} />
                      </Pressable>
                    )}
                  </View>

                  {/* 스캐너 광학 인식을 높이는 순백색 Quiet Zone 프레임 */}
                  <View style={styles.whiteScannerFrame}>
                    <Image
                      source={{ uri: item.imageUri }}
                      style={styles.cardImage}
                      resizeMode="contain"
                    />
                  </View>

                  <Text style={styles.scanHint}>
                    멀티 스캐너에 화면을 대고 태그해 주세요
                  </Text>
                </View>
              </View>
            )}
          />

          <Text style={styles.pageIndicator}>
            {Math.min(activeIndex + 1, supportCards.length)} / {supportCards.length}
          </Text>

          {currentCard && (
            <Pressable
              style={styles.fullscreenBtn}
              onPress={() => openFullscreenScan(currentCard)}
            >
              <Ionicons name="scan-outline" size={20} color="#0B0E17" />
              <Text style={styles.fullscreenBtnText}>
                전체화면으로 기기에 태그하기 (밝기 100%)
              </Text>
            </Pressable>
          )}
        </View>
      )}

      {/* 카드 등록 모달 */}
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
              <Pressable onPress={() => setAddModalOpen(false)}>
                <Ionicons name="close" size={24} color={COLORS.textSecondary} />
              </Pressable>
            </View>

            <Text style={styles.inputLabel}>카드 별칭</Text>
            <TextInput
              value={cardTitle}
              onChangeText={setCardTitle}
              placeholder="예: 따라큐 서포트 티켓"
              placeholderTextColor={COLORS.textMuted}
              style={styles.input}
            />

            <View style={styles.pickerRow}>
              <Pressable
                style={styles.pickerBtn}
                onPress={() => pickImage(false)}
              >
                <Ionicons name="images-outline" size={20} color={COLORS.cyan} />
                <Text style={styles.pickerBtnText}>갤러리에서 선택</Text>
              </Pressable>
              <Pressable
                style={styles.pickerBtn}
                onPress={() => pickImage(true)}
              >
                <Ionicons name="camera-outline" size={20} color={COLORS.gold} />
                <Text style={styles.pickerBtnText}>카메라 촬영</Text>
              </Pressable>
            </View>

            {pickedUri && (
              <View style={styles.previewBox}>
                <Image
                  source={{ uri: pickedUri }}
                  style={styles.previewImage}
                  resizeMode="contain"
                />
              </View>
            )}

            <Pressable style={styles.saveBtn} onPress={handleSaveCard}>
              <Text style={styles.saveBtnText}>로컬에 저장하기</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* 전체화면 스캔 전용 뷰어 */}
      <Modal
        visible={Boolean(fullscreenCard)}
        animationType="fade"
        onRequestClose={closeFullscreenScan}
      >
        <SafeAreaView style={styles.fullScanContainer}>
          <View style={styles.fullScanTop}>
            <View style={styles.pillBadgeActive}>
              <Text style={styles.pillBadgeTextActive}>☀ 스캔 모드 (밝기 최대)</Text>
            </View>
            <Text style={styles.fullScanTitle}>{fullscreenCard?.title}</Text>
          </View>

          <View style={styles.fullWhiteZone}>
            {fullscreenCard && (
              <Image
                source={{ uri: fullscreenCard.imageUri }}
                style={styles.fullScanImage}
                resizeMode="contain"
              />
            )}
          </View>

          <Pressable style={styles.closeScanBtn} onPress={closeFullscreenScan}>
            <Ionicons name="close-circle" size={22} color={COLORS.white} />
            <Text style={styles.closeScanText}>태그 완료 (닫기)</Text>
          </Pressable>
        </SafeAreaView>
      </Modal>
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
    paddingBottom: 12,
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
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.cyan,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
  },
  addBtnText: {
    color: '#0B0E17',
    fontWeight: '800',
    fontSize: 13,
  },
  statusRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 10,
    marginBottom: 10,
  },
  pillBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
  },
  pillBadgeActive: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.gold,
    borderColor: COLORS.gold,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
  },
  pillLockActive: {
    backgroundColor: COLORS.purple,
    borderColor: COLORS.purple,
  },
  pillBadgeText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '700',
  },
  pillBadgeTextActive: {
    color: '#0B0E17',
    fontSize: 12,
    fontWeight: '800',
  },
  emptyBox: {
    flex: 1,
    margin: 20,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
  },
  emptyIconCircle: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: COLORS.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 8,
  },
  emptyDesc: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 22,
  },
  emptyCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.cyan,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 12,
  },
  emptyCtaText: {
    color: '#0B0E17',
    fontWeight: '800',
    fontSize: 14,
  },
  carouselSection: {
    flex: 1,
    paddingBottom: 16,
  },
  slideWrapper: {
    width: SCREEN_WIDTH,
    paddingHorizontal: 24,
    justifyContent: 'center',
  },
  cardShell: {
    width: CARD_WIDTH,
    flex: 1,
    maxHeight: 440,
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    padding: 16,
    justifyContent: 'space-between',
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
    flex: 1,
    marginRight: 8,
  },
  whiteScannerFrame: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  scanHint: {
    textAlign: 'center',
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 10,
  },
  pageIndicator: {
    textAlign: 'center',
    color: COLORS.gold,
    fontWeight: '800',
    fontSize: 13,
    marginVertical: 10,
  },
  fullscreenBtn: {
    marginHorizontal: 24,
    backgroundColor: COLORS.gold,
    paddingVertical: 14,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  fullscreenBtnText: {
    color: '#0B0E17',
    fontSize: 14,
    fontWeight: '800',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.72)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 22,
    borderTopWidth: 1,
    borderColor: COLORS.border,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginBottom: 6,
  },
  input: {
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: COLORS.text,
    fontSize: 14,
    marginBottom: 14,
  },
  pickerRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  pickerBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 12,
    borderRadius: 12,
  },
  pickerBtnText: {
    color: COLORS.text,
    fontWeight: '700',
    fontSize: 13,
  },
  previewBox: {
    height: 180,
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  saveBtn: {
    backgroundColor: COLORS.cyan,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveBtnText: {
    color: '#0B0E17',
    fontSize: 15,
    fontWeight: '800',
  },
  fullScanContainer: {
    flex: 1,
    backgroundColor: '#000000',
    padding: 20,
    justifyContent: 'space-between',
  },
  fullScanTop: {
    alignItems: 'center',
    gap: 8,
  },
  fullScanTitle: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: '800',
  },
  fullWhiteZone: {
    flex: 1,
    marginVertical: 20,
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullScanImage: {
    width: '100%',
    height: '100%',
  },
  closeScanBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.surfaceElevated,
    paddingVertical: 15,
    borderRadius: 14,
  },
  closeScanText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '800',
  },
});
