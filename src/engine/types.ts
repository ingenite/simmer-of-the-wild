/** Effect an ingredient carries. `neutral` = no effect, but still extends durations. */
export type Kind =
  | 'neutral'
  | 'hearty'
  | 'energizing'
  | 'enduring'
  | 'spicy'
  | 'chilly'
  | 'electro'
  | 'fireproof'
  | 'hasty'
  | 'sneaky'
  | 'mighty'
  | 'tough';

/** Every effect, in the order the UI lists them. */
export const KINDS: Kind[] = [
  'neutral',
  'hearty',
  'energizing',
  'enduring',
  'spicy',
  'chilly',
  'electro',
  'fireproof',
  'hasty',
  'sneaky',
  'mighty',
  'tough',
];

/** Effects that grant a timed buff (and therefore have a duration). */
export const TIMED_KINDS = ['spicy', 'chilly', 'electro', 'fireproof', 'hasty', 'sneaky', 'mighty', 'tough'] as const;
export type TimedKind = (typeof TIMED_KINDS)[number];

export const isTimed = (k: Kind): k is TimedKind => (TIMED_KINDS as readonly string[]).includes(k);

/**
 * Ingredient category, which decides what the pot produces.
 * `spice` needs at least one `food` or the dish is dubious.
 * `fairy` behaves like a spice that also turns non-food results into a tonic.
 * `dragon` (dragon parts, star fragments) is neutral for category purposes and guarantees a critical cook.
 */
export type Category = 'food' | 'spice' | 'critter' | 'monster' | 'fairy' | 'dragon';

export type Group =
  | 'none'
  | 'hearty'
  | 'energizing'
  | 'enduring'
  | 'spicy'
  | 'chilly'
  | 'electro'
  | 'fireproof'
  | 'hasty'
  | 'sneaky'
  | 'mighty'
  | 'tough'
  | 'monster'
  | 'special';

export interface Ingredient {
  id: string;
  name: string;
  emoji: string;
  category: Category;
  kind: Kind;
  /** Hearts restored, in quarter hearts. `heartsNext` applies to each copy after the first. */
  hearts: number;
  heartsNext: number;
  /**
   * Effect strength. Hearty: bonus hearts. Energizing: fifths of a wheel. Enduring: quarters.
   * Timed effects: potency points. Neutral: 0.
   */
  points: number;
  /** Seconds added to the buff. `durationNext` applies to each copy after the first. */
  duration: number;
  durationNext: number;
  /** Guarantees a critical cook (dragon parts, star fragments). */
  critical: boolean;
  /** Small penalty that steers the optimizer away from valuable monster parts. */
  value: number;
  /** Strength order within its family; used to prefer stronger or weaker fillers. */
  rank: number;
  group: Group;
  /** Sub-family for monster parts and dragon parts, used by the candidate filter. */
  family?: 'horn' | 'fang' | 'guts' | 'scale' | 'claw' | 'dragonFang' | 'dragonHorn' | 'star';
}

/** An inventory item that isn't a cooking ingredient (ores, wood, Monster Extract). */
export interface OtherMaterial {
  id: string;
  name: string;
  emoji: string;
  /** Short description for the inventory tile. */
  note: string;
}

/** Anything the inventory tracks. */
export type Item = Ingredient | OtherMaterial;

export type Mode = 'meals' | 'elixirs' | 'both';
export type Algo = 'balanced' | 'maximize';

export interface Settings {
  kind: Kind;
  mode: Mode;
  useSpecial: boolean;
  algo: Algo;
  maxHearts: number;
  /** Stamina in fifths of a wheel (5–15). */
  maxStamina: number;
}

export type Inventory = Record<string, number>;
/** A recipe: ingredient id → how many to put in the pot. */
export type Recipe = Record<string, number>;
