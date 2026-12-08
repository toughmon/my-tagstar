import { PokemonType, TYPE_META } from '@/constants/theme';

const ALL_TYPES: PokemonType[] = [
  'normal', 'fire', 'water', 'grass', 'electric', 'ice',
  'fighting', 'poison', 'ground', 'flying', 'psychic', 'bug',
  'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy',
];

const EFFECTIVENESS: Record<PokemonType, Partial<Record<PokemonType, number>>> = {
  normal: { rock: 0.5, ghost: 0, steel: 0.5 },
  fire: { fire: 0.5, water: 0.5, grass: 2, ice: 2, bug: 2, rock: 0.5, dragon: 0.5, steel: 2 },
  water: { fire: 2, water: 0.5, grass: 0.5, ground: 2, rock: 2, dragon: 0.5 },
  grass: { fire: 0.5, water: 2, grass: 0.5, poison: 0.5, ground: 2, flying: 0.5, bug: 0.5, rock: 2, dragon: 0.5, steel: 0.5 },
  electric: { water: 2, grass: 0.5, electric: 0.5, ground: 0, flying: 2, dragon: 0.5 },
  ice: { fire: 0.5, water: 0.5, grass: 2, ice: 0.5, ground: 2, flying: 2, dragon: 2, steel: 0.5 },
  fighting: { normal: 2, ice: 2, poison: 0.5, flying: 0.5, psychic: 0.5, bug: 0.5, rock: 2, ghost: 0, dark: 2, steel: 2, fairy: 0.5 },
  poison: { grass: 2, poison: 0.5, ground: 0.5, rock: 0.5, ghost: 0.5, steel: 0, fairy: 2 },
  ground: { fire: 2, grass: 0.5, electric: 2, poison: 2, flying: 0, bug: 0.5, rock: 2, steel: 2 },
  flying: { grass: 2, electric: 0.5, fighting: 2, bug: 2, rock: 0.5, steel: 0.5 },
  psychic: { fighting: 2, poison: 2, psychic: 0.5, dark: 0, steel: 0.5 },
  bug: { fire: 0.5, grass: 2, fighting: 0.5, poison: 0.5, flying: 0.5, psychic: 2, ghost: 0.5, dark: 2, steel: 0.5, fairy: 0.5 },
  rock: { fire: 2, ice: 2, fighting: 0.5, ground: 0.5, flying: 2, bug: 2, steel: 0.5 },
  ghost: { normal: 0, psychic: 2, ghost: 2, dark: 0.5 },
  dragon: { dragon: 2, steel: 0.5, fairy: 0 },
  dark: { fighting: 0.5, psychic: 2, ghost: 2, dark: 0.5, fairy: 0.5 },
  steel: { fire: 0.5, water: 0.5, electric: 0.5, ice: 2, rock: 2, steel: 0.5, fairy: 2 },
  fairy: { fire: 0.5, fighting: 2, poison: 0.5, dragon: 2, dark: 2, steel: 0.5 },
};

export function getAttackMultiplier(attackType: PokemonType, defenderTypes: PokemonType[]): number {
  return defenderTypes.reduce((multiplier, defType) => {
    const mod = EFFECTIVENESS[attackType]?.[defType] ?? 1;
    return multiplier * mod;
  }, 1);
}

export function getWeaknessList(defenderTypes: PokemonType[]): { type: PokemonType; multiplier: number }[] {
  return ALL_TYPES
    .map((type) => ({ type, multiplier: getAttackMultiplier(type, defenderTypes) }))
    .filter((item) => item.multiplier > 1)
    .sort((a, b) => b.multiplier - a.multiplier);
}

export function getTacticalNote(defenderTypes: PokemonType[]): string {
  const immunities = ALL_TYPES.filter((t) => getAttackMultiplier(t, defenderTypes) === 0);
  if (immunities.length > 0) {
    const names = immunities.map((t) => TYPE_META[t].label).join('/');
    return `주의: ${names} 기술 무효 (0x)`;
  }

  const quadWeak = ALL_TYPES.filter((t) => getAttackMultiplier(t, defenderTypes) >= 4);
  if (quadWeak.length > 0) {
    const names = quadWeak.map((t) => TYPE_META[t].label).join('/');
    return `${names} 기술 4.0x 이중약점`;
  }

  const resists = ALL_TYPES.filter((t) => {
    const m = getAttackMultiplier(t, defenderTypes);
    return m > 0 && m < 1;
  });
  if (resists.length > 0) {
    const names = resists
      .slice(0, 2)
      .map((t) => TYPE_META[t].label)
      .join('/');
    return `${names} 등 기술 반감 주의`;
  }

  return '약점 속성 기술로 집중 공략하세요';
}
