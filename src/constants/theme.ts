export type PokemonType =
  | 'normal'
  | 'fire'
  | 'water'
  | 'grass'
  | 'electric'
  | 'ice'
  | 'fighting'
  | 'poison'
  | 'ground'
  | 'flying'
  | 'psychic'
  | 'bug'
  | 'rock'
  | 'ghost'
  | 'dragon'
  | 'dark'
  | 'steel'
  | 'fairy';

// Stitch Design System Tokens (My TagStar Arcade Companion)
export const COLORS = {
  surface: '#0B0E17',
  surfaceContainerLow: '#101421',
  surfaceContainer: '#161B2B',
  surfaceContainerHigh: '#1E2538',
  onSurface: '#EFF0FE',
  onSurfaceVariant: '#A9AAB7',
  outline: '#444651',
  outlineVariant: '#2D303A',

  primary: '#00E5FF',
  onPrimary: '#001F24',
  primaryContainer: '#00363D',
  onPrimaryContainer: '#9CF0FF',

  secondary: '#FFD700',
  onSecondary: '#221B00',
  secondaryContainer: '#3A3000',
  onSecondaryContainer: '#FFE16D',

  tertiary: '#7C4DFF',
  onTertiary: '#FFFFFF',
  tertiaryContainer: '#370096',
  onTertiaryContainer: '#E8DEFF',

  safeWhite: '#FFFFFF',
  onSafeWhite: '#0B0E17',

  success: '#00E676',
  onSuccess: '#002210',
  warning: '#FF6D00',
  onWarning: '#323232',
  error: '#FF5449',
  onError: '#410002',

  // Legacy aliases for convenience
  bg: '#0B0E17',
  border: '#2D303A',
  cyan: '#00E5FF',
  gold: '#FFD700',
  purple: '#7C4DFF',
  danger: '#FF5449',
  text: '#EFF0FE',
  textSecondary: '#A9AAB7',
  textMuted: '#64748B',
  white: '#FFFFFF',
} as const;

export const RADIUS = {
  sm: 6,
  default: 10,
  md: 12,
  lg: 16,
  xl: 20,
  full: 9999,
} as const;

export const TYPE_META: Record<PokemonType, { label: string; color: string; textColor: string }> = {
  normal: { label: '노말', color: '#8E909C', textColor: '#0B0E17' },
  fire: { label: '불꽃', color: '#D84315', textColor: '#FFFFFF' },
  water: { label: '물', color: '#0288D1', textColor: '#FFFFFF' },
  grass: { label: '풀', color: '#2E7D32', textColor: '#FFFFFF' },
  electric: { label: '전기', color: '#FFD600', textColor: '#221B00' },
  ice: { label: '얼음', color: '#00ACC1', textColor: '#001F24' },
  fighting: { label: '격투', color: '#E64A19', textColor: '#FFFFFF' },
  poison: { label: '독', color: '#8E24AA', textColor: '#FFFFFF' },
  ground: { label: '땅', color: '#D97706', textColor: '#FFFFFF' },
  flying: { label: '비행', color: '#3949AB', textColor: '#FFFFFF' },
  psychic: { label: '에스퍼', color: '#D81B60', textColor: '#FFFFFF' },
  bug: { label: '벌레', color: '#7CB342', textColor: '#0B0E17' },
  rock: { label: '바위', color: '#A16207', textColor: '#FFFFFF' },
  ghost: { label: '고스트', color: '#5E35B1', textColor: '#FFFFFF' },
  dragon: { label: '드래곤', color: '#651FFF', textColor: '#FFFFFF' },
  dark: { label: '악', color: '#37474F', textColor: '#FFFFFF' },
  steel: { label: '강철', color: '#607D8B', textColor: '#FFFFFF' },
  fairy: { label: '페어리', color: '#EC407A', textColor: '#FFFFFF' },
};
