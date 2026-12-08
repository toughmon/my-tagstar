import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Directory, File, Paths } from 'expo-file-system';

export type PresetSupportArtKey =
  | 'duraludon'
  | 'sirfetchd'
  | 'mimikyu'
  | 'rayquaza'
  | 'blastoise'
  | 'lucario';

export interface SupportCard {
  id: string;
  code: string;
  title: string;
  subtitle?: string;
  /** 사용자가 카메라/갤러리로 직접 등록한 카드 이미지 URI */
  imageUri?: string;
  /** 공식 내장 서포트 티켓 이미지 키 */
  presetArtKey?: PresetSupportArtKey;
  createdAt: number;
}

interface TagStarContextValue {
  isHydrated: boolean;
  acquiredIds: Set<string>;
  toggleAcquired: (chipId: string) => Promise<void>;
  supportCards: SupportCard[];
  addSupportCard: (title: string, pickedImageUri: string) => Promise<void>;
  removeSupportCard: (cardId: string) => Promise<void>;
}

const STORAGE_KEYS = {
  ACQUIRED_CHIPS: '@my_tagstar/acquired_chips_v1',
  SUPPORT_CARDS_LEGACY: '@my_tagstar/support_cards_v3',
  SUPPORT_CARDS: '@my_tagstar/support_cards_v4',
} as const;

const DEFAULT_PRESET_CARDS: SupportCard[] = [
  {
    id: 'preset_duraludon',
    code: 'QR-01',
    title: '두랄루돈 서포트 티켓',
    subtitle: '강철 · 러스터캐논 (한국 공식)',
    presetArtKey: 'duraludon',
    createdAt: 1,
  },
  {
    id: 'preset_sirfetchd',
    code: 'QR-02',
    title: '창파나이트 서포트 티켓',
    subtitle: '격투 · 스타어설트 (한국 공식)',
    presetArtKey: 'sirfetchd',
    createdAt: 2,
  },
  {
    id: 'preset_mimikyu',
    code: 'QR-03',
    title: '따라큐 서포트 티켓',
    subtitle: '고스트 · 섀도크루 (한국 공식)',
    presetArtKey: 'mimikyu',
    createdAt: 3,
  },
  {
    id: 'preset_rayquaza',
    code: 'QR-04',
    title: '레쿠쟈 서포트 티켓',
    subtitle: '드래곤 · 용성군 (한국 공식)',
    presetArtKey: 'rayquaza',
    createdAt: 4,
  },
  {
    id: 'preset_blastoise',
    code: 'QR-05',
    title: '거북왕 서포트 티켓',
    subtitle: '물 · 하이드로펌프 (한국 공식)',
    presetArtKey: 'blastoise',
    createdAt: 5,
  },
  {
    id: 'preset_lucario',
    code: 'QR-06',
    title: '루카리오 렌탈 QR 티켓',
    subtitle: '격투 · Z기술 렌탈 포켓몬 (한국 공식)',
    presetArtKey: 'lucario',
    createdAt: 6,
  },
];

const TagStarContext = createContext<TagStarContextValue | null>(null);

export function TagStarProvider({ children }: { children: React.ReactNode }) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [acquiredList, setAcquiredList] = useState<string[]>([]);
  const [supportCards, setSupportCards] = useState<SupportCard[]>(DEFAULT_PRESET_CARDS);

  useEffect(() => {
    async function loadLocalData() {
      try {
        const [rawAcquired, rawCardsV2, rawCardsLegacy] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.ACQUIRED_CHIPS),
          AsyncStorage.getItem(STORAGE_KEYS.SUPPORT_CARDS),
          AsyncStorage.getItem(STORAGE_KEYS.SUPPORT_CARDS_LEGACY),
        ]);
        if (rawAcquired !== null) {
          setAcquiredList(JSON.parse(rawAcquired));
        }
        if (rawCardsV2 !== null) {
          setSupportCards(JSON.parse(rawCardsV2));
        } else if (rawCardsLegacy !== null) {
          // 기존 사용자가 직접 등록한 카드(card_*)는 유지하면서 공식 5종 티켓으로 업그레이드
          const legacy: SupportCard[] = JSON.parse(rawCardsLegacy);
          const customCards = legacy.filter((c) => Boolean(c.imageUri));
          const merged = [...customCards, ...DEFAULT_PRESET_CARDS].map((c, idx) => ({
            ...c,
            code: `QR-${String(idx + 1).padStart(2, '0')}`,
          }));
          setSupportCards(merged);
          await AsyncStorage.setItem(STORAGE_KEYS.SUPPORT_CARDS, JSON.stringify(merged));
        }
      } catch (err) {
        console.warn('로컬 데이터 로드 실패:', err);
      } finally {
        setIsHydrated(true);
      }
    }
    loadLocalData();
  }, []);

  const acquiredIds = useMemo(() => new Set(acquiredList), [acquiredList]);

  const toggleAcquired = useCallback(async (chipId: string) => {
    setAcquiredList((prev) => {
      const exists = prev.includes(chipId);
      const next = exists ? prev.filter((id) => id !== chipId) : [...prev, chipId];
      AsyncStorage.setItem(STORAGE_KEYS.ACQUIRED_CHIPS, JSON.stringify(next)).catch((err) =>
        console.warn('도감 저장 실패:', err)
      );
      return next;
    });
  }, []);

  const addSupportCard = useCallback(async (title: string, pickedImageUri: string) => {
    let savedUri = pickedImageUri;

    if (Platform.OS !== 'web') {
      const cardsDir = new Directory(Paths.document, 'support-cards');
      if (!cardsDir.exists) {
        cardsDir.create({ idempotent: true });
      }

      const extMatch = pickedImageUri.match(/\.(png|jpg|jpeg|webp)$/i);
      const ext = extMatch ? extMatch[1].toLowerCase() : 'jpg';
      const fileName = `support_${Date.now()}.${ext}`;

      const sourceFile = new File(pickedImageUri);
      const destFile = new File(cardsDir, fileName);
      await sourceFile.copy(destFile);
      savedUri = destFile.uri;
    }

    setSupportCards((prev) => {
      const nextNum = String(prev.length + 1).padStart(2, '0');
      const newCard: SupportCard = {
        id: `card_${Date.now()}`,
        code: `QR-${nextNum}`,
        title: title.trim() || `서포트 티켓 ${nextNum}`,
        subtitle: '직접 등록한 카드',
        imageUri: savedUri,
        createdAt: Date.now(),
      };
      const next = [newCard, ...prev].map((c, idx) => ({
        ...c,
        code: `QR-${String(idx + 1).padStart(2, '0')}`,
      }));
      AsyncStorage.setItem(STORAGE_KEYS.SUPPORT_CARDS, JSON.stringify(next)).catch((err) =>
        console.warn('서포트카드 저장 실패:', err)
      );
      return next;
    });
  }, []);

  const removeSupportCard = useCallback(async (cardId: string) => {
    setSupportCards((prev) => {
      const target = prev.find((c) => c.id === cardId);
      if (target?.imageUri && Platform.OS !== 'web') {
        try {
          const file = new File(target.imageUri);
          if (file.exists) {
            file.delete();
          }
        } catch (err) {
          console.warn('카드 이미지 파일 삭제 실패:', err);
        }
      }
      const next = prev
        .filter((c) => c.id !== cardId)
        .map((c, idx) => ({
          ...c,
          code: `QR-${String(idx + 1).padStart(2, '0')}`,
        }));
      AsyncStorage.setItem(STORAGE_KEYS.SUPPORT_CARDS, JSON.stringify(next)).catch((err) =>
        console.warn('서포트카드 삭제 반영 실패:', err)
      );
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      isHydrated,
      acquiredIds,
      toggleAcquired,
      supportCards,
      addSupportCard,
      removeSupportCard,
    }),
    [isHydrated, acquiredIds, toggleAcquired, supportCards, addSupportCard, removeSupportCard]
  );

  return <TagStarContext.Provider value={value}>{children}</TagStarContext.Provider>;
}

export function useTagStar() {
  const ctx = useContext(TagStarContext);
  if (!ctx) {
    throw new Error('useTagStar must be used inside TagStarProvider');
  }
  return ctx;
}
