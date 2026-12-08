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

export const COLORS = {
  bg: '#0B0E17',
  surface: '#161B2B',
  surfaceElevated: '#1F263D',
  border: '#2A3352',
  cyan: '#00E5FF',
  gold: '#FFD700',
  purple: '#7C4DFF',
  success: '#22C55E',
  danger: '#EF4444',
  text: '#F8FAFC',
  textSecondary: '#94A3B8',
  textMuted: '#64748B',
  white: '#FFFFFF',
} as const;

export const TYPE_META: Record<PokemonType, { label: string; color: string }> = {
  normal: { label: '노말', color: '#94A3B8' },
  fire: { label: '불꽃', color: '#F97316' },
  water: { label: '물', color: '#3B82F6' },
  grass: { label: '풀', color: '#22C55E' },
  electric: { label: '전기', color: '#EAB308' },
  ice: { label: '얼음', color: '#06B6D4' },
  fighting: { label: '격투', color: '#E11D48' },
  poison: { label: '독', color: '#A855F7' },
  ground: { label: '땅', color: '#D97706' },
  flying: { label: '비행', color: '#60A5FA' },
  psychic: { label: '에스퍼', color: '#EC4899' },
  bug: { label: '벌레', color: '#84CC16' },
  rock: { label: '바위', color: '#B45309' },
  ghost: { label: '고스트', color: '#6366F1' },
  dragon: { label: '드래곤', color: '#4F46E5' },
  dark: { label: '악', color: '#475569' },
  steel: { label: '강철', color: '#64748B' },
  fairy: { label: '페어리', color: '#F472B6' },
};
