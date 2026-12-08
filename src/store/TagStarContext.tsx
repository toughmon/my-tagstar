import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Directory, File, Paths } from 'expo-file-system';

export type PresetSupportArtKey = 'mimikyu' | 'keldeo' | 'miraidon';

export interface SupportCard {
  id: string;
  code: string;
  title: string;
  /** 사용자가 카메라/갤러리로 직접 등록한 카드 이미지 URI */
  imageUri?: string;
  /** 기본 샘플 서포트 티켓용 내장 아트웍 키 */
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
  SUPPORT_CARDS: '@my_tagstar/support_cards_v1',
} as const;

const DEFAULT_PRESET_CARDS: SupportCard[] = [
  {
    id: 'preset_mimikyu',
    code: 'QR-01',
    title: '따라큐 서포트 티켓',
    presetArtKey: 'mimikyu',
    createdAt: 1,
  },
  {
    id: 'preset_sirfetchd',
    code: 'QR-02',
    title: '창파나이트 서포트',
    presetArtKey: 'keldeo',
    createdAt: 2,
  },
  {
    id: 'preset_duraludon',
    code: 'QR-03',
    title: '두랄로돈 서포트',
    presetArtKey: 'miraidon',
    createdAt: 3,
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
        const [rawAcquired, rawCards] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.ACQUIRED_CHIPS),
          AsyncStorage.getItem(STORAGE_KEYS.SUPPORT_CARDS),
        ]);
        if (rawAcquired !== null) {
          setAcquiredList(JSON.parse(rawAcquired));
        }
        if (rawCards !== null) {
          setSupportCards(JSON.parse(rawCards));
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
