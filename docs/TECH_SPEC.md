# 마이태그스타 (My TagStar) 기술 스펙 문서 (Technical Specification)

- **문서 버전**: `1.0.0`
- **저장소**: `https://github.com/toughmon/my-tagstar`
- **대상 플랫폼**: iOS / Android (Expo Managed Workflow) + Web 미리보기
- **네트워크 정책**: **100% Offline-First** (런타임 네트워크 요청 0건)

---

## 1. 프로젝트 개요 및 핵심 설계 원칙

**마이태그스타(My TagStar)**는 아케이드 게임 《포켓몬 태그스타》 플레이어를 위한 오프라인 전용 모바일 유틸리티 앱입니다. 대형마트·쇼핑몰 지하 등 통신 음영 지역과 어두운 오락실 조명, 기기 앞 짧은 준비 시간(10~15초)을 고려해 다음 원칙으로 설계했습니다.

1. **Zero-Network / 100% 오프라인 동작**: 모든 6성 태그 데이터(30종), 실물 앞·뒷면 이미지(60장), 18타입 상성표, 한글 초성 검색 로직을 앱 번들에 정적 내장합니다.
2. **초경량 No-DB 스토리지**: SQLite 대신 `AsyncStorage`(키 2개)와 `expo-file-system`(로컬 영구 이미지 디렉터리)만 사용하여 유지보수와 마이그레이션 복잡도를 최소화했습니다.
3. **현장 최적화 UX**: 아케이드 멀티 스캐너 인식을 위한 자동 밝기 100% 부스트, 화면 꺼짐 방지, 순백색 세이프 존 프레임, 오터치 잠금을 기본 제공합니다.

---

## 2. 기술 스택 및 의존성 명세

| 영역 | 기술 / 패키지 | 버전 (`package.json`) | 역할 |
| :--- | :--- | :--- | :--- |
| **코어 프레임워크** | `expo` / `react-native` / `react` | `~58.1.1` / `0.88.1` / `19.3.0` | 크로스플랫폼 모바일 앱 런타임 |
| **언어 / 타입** | `typescript` (`strict: true`) | `~6.0.3` | 정적 타입 검증 및 `@/*` 경로 별칭 |
| **라우팅** | `expo-router` | `~58.0.34` | `src/app/` 파일 기반 네비게이션 (하단 3탭) |
| **로컬 상태 저장** | `@react-native-async-storage/async-storage` | `2.2.0` | 획득 칩 ID 배열·서포트카드 메타 JSON 영구 저장 |
| **로컬 파일 관리** | `expo-file-system` (`File`, `Directory`, `Paths`) | `~58.0.16` | 서포트카드 등록 이미지 앱 전용 폴더 복사/삭제 |
| **카메라 / 갤러리** | `expo-image-picker` | `~58.0.10` | 서포트카드 촬영·갤러리 선택 및 크롭(`allowsEditing`) |
| **하드웨어 제어** | `expo-brightness`, `expo-keep-awake`, `expo-haptics` | `~58.0.3` / `~58.0.4` / `~58.0.8` | 스캔 시 밝기 100% 자동 제어, 절전 방지, 토글 햅틱 |
| **UI / 그래픽** | `expo-linear-gradient`, `react-native-svg`, `@expo/vector-icons` | `~58.0.4` / `15.16.0` / `^15.0.2` | 수집률 그라데이션 바, 샘플 QR SVG, 오프라인 아이콘 |
| **웹 미리보기** | `react-native-web`, `react-dom` | SDK 58 호환 / `19.3.0` | 로컬 브라우저(`localhost:8081`) 실행 지원 |
| **코드 품질** | `eslint`, `eslint-config-expo` | `^9.39.5` / `~58.0.4` | `npx expo lint` 린트 규칙 검증 |

---

## 3. 시스템 아키텍처 및 디렉터리 구조

### 3.1 데이터 흐름 및 계층 구조

```mermaid
flowchart TB
    subgraph Bundle["앱 번들 (100% 정적 내장)"]
        Chips["src/data/chips.ts\n1·2·3탄 6성 30종 스펙"]
        Assets["assets/tags/\n실물 앞·뒷면 PNG 60장 (1.3MB)"]
        TypeChart["src/data/typeChart.ts\n18타입 상성표 엔진"]
        Hangul["src/utils/hangul.ts\n유니코드 초성 검색"]
    end

    subgraph LocalDevice["기기 로컬 영구 저장소"]
        AS["AsyncStorage\n• @my_tagstar/acquired_chips_v1\n• @my_tagstar/support_cards_v1"]
        FS["expo-file-system\nPaths.document/support-cards/*"]
    end

    subgraph State["전역 상태 계층"]
        Ctx["src/store/TagStarContext.tsx\nTagStarProvider & useTagStar()"]
    end

    subgraph Screens["Expo Router 화면 (src/app/(tabs)/)"]
        S1["index.tsx\n서포트 스캔"]
        S2["collection.tsx\n6성 도감"]
        S3["matchup.tsx\n상성 검색"]
    end

    AS <--> Ctx
    FS <--> Ctx
    Ctx --> S1
    Ctx --> S2
    Ctx --> S3
    Chips --> S2
    Chips --> S3
    Assets --> Chips
    TypeChart --> S3
    Hangul --> S3
```

### 3.2 디렉터리 맵

```text
my-tagstar/
├── app.json                         # Expo 설정 (scheme, dark theme, camera/photos 권한 플러그인)
├── package.json                     # main: "expo-router/entry"
├── tsconfig.json                    # strict: true, paths: { "@/*": ["./src/*"] }
├── eslint.config.js                 # Expo 공식 ESLint 설정
├── assets/
│   ├── tags/                        # 공식 1·2·3탄 6성 실물 PNG 60장 (s{1..3}_{001..010}_{front|back}.png)
│   └── support/                     # 한국판 서포트/렌탈 QR 티켓 6종 (두랄루돈/창파나이트/따라큐/레쿠쟈/거북왕/루카리오)
├── docs/
│   └── TECH_SPEC.md                 # 본 기술 스펙 문서
└── src/
    ├── app/                         # Expo Router 라우트 전용 (비라우트 코드 분리 원칙 준수)
    │   ├── _layout.tsx              # Root Stack + SafeAreaProvider + TagStarProvider
    │   └── (tabs)/
    │       ├── _layout.tsx          # 하단 3탭 네비게이터 (서포트 스캔 / 6성 도감 / 상성 검색)
    │       ├── index.tsx            # 탭 1: 서포트 스캔 (공식 5종 QR 티켓 + 카메라/갤러리 등록, 밝기 100%, 전체화면 모달)
    │       ├── collection.tsx       # 탭 2: 6성 도감 (탄수 필터, 수집률, 2열 그리드, 상세 모달)
    │       └── matchup.tsx          # 탭 3: 상성 공략 검색 (초성 검색, 약점 분석, 보유 칩 우선 추천)
    ├── components/
    │   ├── ChipTile.tsx             # 6성 도감 2열 그리드 카드 (300:169 가로형 실물 태그)
    │   ├── ChipDetailModal.tsx      # 롱프레스 실물 앞·뒷면 확대 및 스펙·보유 토글 모달
    │   ├── StitchSwitch.tsx         # 디자인 시스템 커스텀 토글 스위치
    │   └── TypeBadge.tsx            # 18속성 배경·전경 고대비 배지
    ├── constants/
    │   └── theme.ts                 # Stitch 다크 아케이드 디자인 토큰 및 18속성 컬러 맵
    ├── data/
    │   ├── chips.ts                 # 스타더스트 1·2·3탄 공식 6성 30종 마스터 데이터
    │   └── typeChart.ts             # 18타입 상성 매트릭스 및 전술 노트 생성기
    ├── store/
    │   └── TagStarContext.tsx       # 전역 상태 관리 및 AsyncStorage / FileSystem 동기화
    └── utils/
        └── hangul.ts                # 외부 의존성 없는 순수 한글 초성 추출·매칭 유틸
```

---

## 4. 화면 및 기능 상세 스펙

### 4.1 탭 1: 서포트 스캔 (`src/app/(tabs)/index.tsx`)
- **서포트카드 등록**: `+ 카드 등록` 모달에서 카드 별칭 입력 후 `expo-image-picker`로 갤러리 선택 또는 카메라 촬영(크롭 포함) → 네이티브 환경에서는 `Paths.document/support-cards/support_<timestamp>.<ext>`로 영구 복사 저장.
- **스캔 최적화 하드웨어 제어**:
  - 화면 활성화 시 `Brightness.getBrightnessAsync()`로 기존 밝기를 `prevBrightnessRef`에 백업한 뒤 `Brightness.setBrightnessAsync(1)`로 밝기를 최대치로 설정.
  - `activateKeepAwakeAsync('scanner')`로 스캔 대기 중 화면 자동 꺼짐 방지.
  - 컴포넌트 언마운트 또는 부스트 OFF 토글 시 원래 밝기로 복원 및 절전 방지 해제.
  - `Platform.OS === 'web'` 환경에서는 네이티브 밝기·파일시스템 API 호출을 안전하게 우회(graceful fallback).
- **스캐너 인식 UI**: 다크 테마 배경에서도 광학 스캐너 인식률을 보장하기 위해 순백색(`#FFFFFF`) 카드 프레임(`borderWidth: 2, borderColor: #00E5FF`)과 순백색 전체화면 태그 모달 제공.
- **오작동 방지**: `화면 잠금` 토글 활성화 시 좌우 카드 전환 및 삭제 버튼 비활성화.

### 4.2 탭 2: 6성 도감 (`src/app/(tabs)/collection.tsx`)
- **시리즈 세그먼트 필터**: `[전체 | 1탄 | 2탄 | 3탄]` (기본값 `2탄`, 전체 30종 / 각 탄 10종).
- **실시간 수집률 배너**: 선택된 시리즈의 `보유 수 / 전체 수 (퍼센트%)` 계산 및 `LinearGradient(#FFD700 → #00E5FF)` 프로그레스 바 표시.
- **가로형 2열 칩 그리드**: 실제 태그스타 실물 태그 비율(`300:169`)에 맞춰 2열 그리드로 구성.
  - **획득 (ON)**: `#FFD700` 2px 보더, 선명한 컬러 실물 이미지, 골드 별 아이콘 표시.
  - **미획득 (OFF)**: `#2D303A` 1px 보더, `opacity: 0.34` 감광 처리, `미획득` 라벨 표시.
- **인터랙션**:
  - **짧은 탭**: `ON ↔ OFF` 즉시 토글 + `Haptics.impactAsync(Light)` 햅틱 피드백 (`오터치 잠금` 활성화 시 무시).
  - **길게 누르기 (280ms)**: `ChipDetailModal` 오픈 → 실물 앞면·뒷면 PNG, 포케에너지, 본체 타입, 공격 기술 확인 및 보유 토글 가능.

### 4.3 탭 3: 상성 공략 검색 (`src/app/(tabs)/matchup.tsx`)
- **검색 및 퀵 선택**: 한글 완성형 및 초성 실시간 검색(`잠만보`, `ㅈㅁㅂ`) + 가로 스크롤 보스 퀵 선택 칩(주요 보스 `잠만보·칠색조·루기아·가이오가·코라이돈` 우선 배치).
- **상대 보스 요약 카드**: 가로형 실물 태그 썸네일(`112×63`), 탄수, 본체 방어 타입 배지, 최우선 약점 공격 기술 배지 및 자동 생성 전술 주의 노트(무효 `0x`, 이중약점 `4.0x`, 반감 주의).
- **추천 6성 카운터 리스트**:
  - 도감의 보유 상태(`acquiredIds`)와 실시간 연동되어 보유 칩에 `★ 보유중` 골드 배지 표시.
  - `내 보유 칩만 보기` 스위치 필터 지원.

---

## 5. 데이터 모델 및 로컬 저장소 스펙

### 5.1 핵심 TypeScript 인터페이스

```typescript
// src/data/chips.ts
export type ChipSeries = 1 | 2 | 3;

export interface SixStarChip {
  id: string;                           // 예: "s2-005"
  series: ChipSeries;                   // 1 | 2 | 3
  code: string;                         // 공식 한국판 코드 (예: "1-2-005")
  nameKo: string;                       // 예: "잠만보"
  energy: number;                       // 공식 포케에너지 (예: 144)
  pokemonTypes: PokemonType[];          // 본체 방어 상성용 타입 (1~2개)
  moveNameKo: string;                   // 공격 기술명 (예: "기가임팩트")
  moveType: PokemonType;                // 공격 상성 판정용 기술 타입 (1개)
  gimmick?: string;                     // "다이맥스" | "Z기술" | "메가진화"
  imageSource: ImageSourcePropType;     // require('../../assets/tags/s2_005_front.png')
  backImageSource: ImageSourcePropType; // require('../../assets/tags/s2_005_back.png')
}

// src/store/TagStarContext.tsx
export interface SupportCard {
  id: string;
  code: string;                         // "QR-01", "QR-02", ...
  title: string;
  imageUri?: string;                    // 로컬 영구 파일 URI (네이티브) 또는 브라우저 URI (웹)
  presetArtKey?: 'mimikyu' | 'keldeo' | 'miraidon';
  createdAt: number;
}
```

### 5.2 영구 저장소 키 및 파일 경로

| 저장소 | 키 / 경로 | 포맷 | 설명 |
| :--- | :--- | :--- | :--- |
| `AsyncStorage` | `@my_tagstar/acquired_chips_v1` | `string[]` (JSON) | 획득(ON) 처리된 6성 칩 `id` 배열 |
| `AsyncStorage` | `@my_tagstar/support_cards_v1` | `SupportCard[]` (JSON) | 등록된 서포트카드 메타데이터 배열 |
| `expo-file-system` | `${Paths.document}/support-cards/support_<ts>.<ext>` | 이미지 바이너리 | 사용자가 등록한 서포트카드 원본 복사본 (삭제 시 파일 동시 제거) |

---

## 6. 핵심 알고리즘 명세

### 6.1 상성 배율 계산 및 추천 정렬 (`src/data/typeChart.ts`, `src/app/(tabs)/matchup.tsx`)
1. **공격 배율 계산**: 내 칩의 `moveType`(기술 속성)을 상대 보스의 `pokemonTypes`(본체 방어 속성 1~2개)에 대해 18타입 상성표로 곱셈 연산합니다.
   $$\text{AttackMultiplier} = \prod_{t \in \text{defenderTypes}} \text{EFFECTIVENESS}[\text{chip.moveType}][t]$$
2. **필터링**: $\text{AttackMultiplier} > 1$ (2.0x 약점 또는 4.0x 이중약점)인 6성 칩만 후보로 추출합니다.
3. **추천 우선순위 정렬 (3단계)**:
   - **1순위**: 사용자가 도감에서 획득(ON) 체크한 **보유 칩 우선** (`isOwned: true` 상단 배치)
   - **2순위**: **공격 배율이 높은 순** (`4.0x` > `2.0x`)
   - **3순위**: **방어 상성이 유리한 순** (상대 보스의 `moveType`으로 내 칩의 `pokemonTypes`를 공격했을 때 받는 데미지 배율이 낮은 순)

### 6.2 한글 초성 검색 (`src/utils/hangul.ts`)
- 외부 라이브러리 없이 한글 음절 유니코드(`0xAC00` ~ `0xD7A3`)에서 초성 인덱스 `Math.floor((code - 0xAC00) / 588)`를 추출합니다.
- 일반 부분 문자열 일치(`target.includes(query)`) 또는 추출된 초성 문자열 일치(`extractChoseong(target).includes(query)`) 시 매칭됩니다. (예: `'ㅈㅁㅂ'` → `'잠만보'`)

---

## 7. 디자인 시스템 및 에셋 파이프라인

### 7.1 컬러 토큰 (`src/constants/theme.ts` — Stitch Design System)
- **배경 / 표면**: `surface #0B0E17`, `surfaceContainer #161B2B`, `surfaceContainerHigh #1E2538`, `outlineVariant #2D303A`
- **강조 색상**: `primary #00E5FF` (Electric Cyan), `secondary #FFD700` (6-Star Gold), `tertiary #7C4DFF` (Hologram Purple), `safeWhite #FFFFFF` (QR Quiet Zone)
- **속성 배지**: 18개 속성 각각 배경색(`color`)과 전경 텍스트색(`textColor`) 쌍을 정의하여 명도 대비를 확보했습니다.

### 7.2 실물 6성 태그 에셋 규격 (`assets/tags/`)
- **구성**: 한국 정식 발매 《포켓몬 태그스타》 스타더스트 1탄(10종), 2탄(10종), 3탄(10종) — 총 30종 × 앞·뒷면 = **60개 RGBA PNG**.
- **해상도 및 용량**: `300 × 169 px` (가로 비율 `1.775:1`), 투명 외곽 유지, 256색 FastOctree 양자화 최적화 적용 → **60장 전체 약 1.3MB** (뒷면 30장 약 465KB).
- **뒷면 후처리**: 한국판 뒷면 하단 중앙 KC 안전확인신고확인증번호 박스 영역(`x: 102..197, y: 142..161`)을 상·하단 경계(`y=141`, `y=162`) 픽셀 수직 선형 보간으로 제거하여 레인보우 그라데이션을 이음새 없이 복원했습니다.

---

## 8. 실행, 검증 및 확장 가이드

### 8.1 로컬 개발 및 검증 명령어
```bash
npx expo start                # 개발 서버 실행 (Expo Go / Web)
npx expo start --web          # 웹 브라우저 미리보기 (http://localhost:8081)
npx expo lint                 # ESLint 정적 검사
npx tsc --noEmit              # TypeScript 엄격 타입 검사
npx expo install <package>    # SDK 58 호환 패키지 추가 (npm install 대신 필수 사용)
```

### 8.2 빌드 및 배포 (EAS)
- 본 프로젝트는 `ios/`, `android/` 네이티브 폴더를 직접 수정하지 않는 **Continuous Native Generation (CNG)** 구조를 따르며, 네이티브 권한·플러그인은 `app.json`에서 관리합니다.
- 실기기 단독 설치(APK/IPA) 및 스토어 배포 시 `npx eas-cli@latest build`를 사용합니다.

### 8.3 신규 시리즈(예: 4탄) 확장 절차
1. `assets/tags/`에 `s4_001_front.png` ~ `s4_010_back.png` 에셋 추가.
2. `src/data/chips.ts`의 `ChipSeries` 타입을 `1 | 2 | 3 | 4`로 확장하고 `SIX_STAR_CHIPS` 배열에 10종 항목 추가.
3. `src/app/(tabs)/collection.tsx`의 `TABS` 배열에 `{ key: 4, label: '4탄' }` 항목 추가.

> **저작권 유의사항**: `assets/tags/` 내 실물 태그 이미지는 포켓몬/태그스타 공식 저작물이므로, 개인·가족용 앱으로 사용하시고 공개 앱스토어 배포 시에는 별도의 권리 확인 또는 대체 아트워크 적용이 필요합니다.
