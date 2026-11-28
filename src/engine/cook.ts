import { BY_ID } from './data';
import type { Ingredient, Kind, Recipe, TimedKind } from './types';
import { isTimed } from './types';

export type HeartsResult =
  | { type: 'none' }
  /** Restores this many quarter hearts. */
  | { type: 'restores'; quarters: number }
  /** Full heal plus this many temporary (yellow) hearts. */
  | { type: 'fullPlus'; bonus: number };

export type StaminaResult =
  | { type: 'none' }
  /** Restores stamina; potency in fifths of a wheel. */
  | { type: 'restores'; potency: number; wasted: number }
  /** Full stamina plus temporary (yellow) fifths. */
  | { type: 'fullPlus'; potency: number; wasted: number };

export interface EffectResult {
  kind: TimedKind;
  /** Level 1–3. */
  potency: number;
  /** Points beyond what the level needed. */
  wasted: number;
  /** Seconds (uncapped; the game caps at 30:00). */
  duration: number;
}

export type Bonus = 'redHearts' | 'yellowHearts' | 'greenWheels' | 'yellowWheels' | 'potency' | 'duration';

export interface Meal {
  hearts: HeartsResult;
  stamina: StaminaResult;
  effect: EffectResult | null;
  value: number;
  numIngredients: number;
  numEffectIngredients: number;
  /** Possible critical-cook bonuses (one is picked at random). */
  randomBonuses: Bonus[];
}

export type Dish =
  | { type: 'meal'; meal: Meal }
  | { type: 'elixir'; meal: Meal }
  | { type: 'tonic'; meal: Meal }
  | { type: 'dubious' }
  | { type: 'empty' };

/** Points needed for level 2 and level 3 of each timed effect (99 = unreachable). */
const LEVELS: Record<TimedKind, [number, number]> = {
  spicy: [6, 99],
  chilly: [6, 99],
  electro: [4, 6],
  fireproof: [7, 99],
  hasty: [5, 7],
  sneaky: [6, 9],
  mighty: [5, 7],
  tough: [5, 9],
};

export const MAX_POTENCY: Record<TimedKind, number> = {
  spicy: 2,
  chilly: 2,
  electro: 3,
  fireproof: 2,
  hasty: 3,
  sneaky: 3,
  mighty: 3,
  tough: 3,
};

export const isMaxPotency = (e: EffectResult | null) => !e || e.potency === MAX_POTENCY[e.kind];

/** Combined category of everything in the pot. */
type Base = 'food' | 'spice' | 'critter' | 'monster' | 'elixir' | 'dragon' | 'dubious';

function combineBase(a: Base, b: Base): Base {
  if (a === 'dragon') return b;
  if (b === 'dragon') return a;
  if (a === b && a !== 'dubious') return a === 'elixir' ? 'elixir' : a;
  const pair = new Set([a, b]);
  if (pair.has('food') && pair.has('spice') && pair.size === 2) return 'food';
  if (pair.has('food') || pair.has('spice') || pair.has('dubious')) return 'dubious';
  // Any mix of critters, monster parts and elixir bases makes an elixir.
  return 'elixir';
}

const hasEffectOrSpecial = (i: Ingredient) => i.category === 'dragon' || i.kind !== 'neutral';

interface Pot {
  hearts: number;
  /** Effect kind, or null when two different effects cancel out. */
  kind: Kind | null;
  points: number;
  duration: number;
  base: Base;
  fairy: boolean;
  critical: boolean;
  value: number;
}

function potFor(i: Ingredient, count: number): Pot {
  return {
    hearts: i.hearts + i.heartsNext * (count - 1),
    kind: i.kind,
    points: i.points * count,
    duration: i.duration + i.durationNext * (count - 1),
    base: i.category === 'fairy' ? 'spice' : i.category,
    fairy: i.category === 'fairy',
    critical: i.critical,
    value: i.value * count,
  };
}

function combine(a: Pot, b: Pot): Pot {
  let kind: Kind | null;
  let points = 0;
  let duration = 0;
  if (a.kind === null || b.kind === null) {
    kind = null;
  } else if (a.kind === b.kind) {
    kind = a.kind;
    points = a.points + b.points;
    duration = a.duration + b.duration;
  } else if (a.kind === 'neutral' || b.kind === 'neutral') {
    const [n, x] = a.kind === 'neutral' ? [a, b] : [b, a];
    kind = x.kind;
    points = x.points;
    // Neutral ingredients only extend timed effects.
    duration = isTimed(x.kind as Kind) ? n.duration + x.duration : x.duration;
  } else {
    kind = null;
  }
  return {
    hearts: a.hearts + b.hearts,
    kind,
    points,
    duration,
    base: combineBase(a.base, b.base),
    fairy: a.fairy || b.fairy,
    critical: a.critical || b.critical,
    value: a.value + b.value,
  };
}

export function cook(recipe: Recipe): Dish {
  let pot: Pot | null = null;
  let numIngredients = 0;
  let numEffectIngredients = 0;
  for (const [id, count] of Object.entries(recipe)) {
    if (count <= 0) continue;
    const ing = BY_ID[id];
    if (!ing) throw new Error(`Unknown ingredient: ${id}`);
    numIngredients += count;
    if (hasEffectOrSpecial(ing)) numEffectIngredients += count;
    const p = potFor(ing, count);
    pot = pot ? combine(pot, p) : p;
  }
  if (!pot) return { type: 'empty' };
  if (!pot.fairy && pot.base !== 'food' && pot.base !== 'elixir') return { type: 'dubious' };

  const isTonic = pot.fairy && pot.base !== 'food';

  let hearts: HeartsResult;
  if (pot.kind === 'hearty') hearts = { type: 'fullPlus', bonus: pot.points };
  else if (pot.hearts === 0) hearts = { type: 'none' };
  else if (isTonic) hearts = { type: 'restores', quarters: pot.hearts - 12 };
  else hearts = { type: 'restores', quarters: pot.hearts };

  let stamina: StaminaResult = { type: 'none' };
  if (pot.kind === 'energizing') {
    const wasted = pot.points % 5;
    stamina = { type: 'restores', potency: (pot.points - wasted) / 5, wasted };
  } else if (pot.kind === 'enduring') {
    const potency = Math.max(1, pot.points >> 2);
    stamina = { type: 'fullPlus', potency, wasted: Math.max(0, pot.points - (potency << 2)) };
  }

  let effect: EffectResult | null = null;
  if (!isTonic && pot.kind && isTimed(pot.kind)) {
    const [lvl2, lvl3] = LEVELS[pot.kind];
    const p = pot.points;
    const [potency, wasted] = p < lvl2 ? [1, p - 1] : p < lvl3 ? [2, p - lvl2] : [3, p - lvl3];
    effect = { kind: pot.kind, potency, wasted, duration: pot.duration };
  }

  let randomBonuses: Bonus[] = [];
  if (pot.critical) {
    if (hearts.type === 'fullPlus') randomBonuses = ['yellowHearts'];
    else if (stamina.type === 'fullPlus') randomBonuses = ['yellowWheels', 'redHearts'];
    else if (stamina.type === 'restores') randomBonuses = ['greenWheels', 'redHearts'];
    else if (!effect) randomBonuses = ['redHearts'];
    else randomBonuses = ['potency', 'duration', 'redHearts'];
  }

  // A guaranteed single bonus is applied directly.
  if (randomBonuses.length === 1) {
    if (randomBonuses[0] === 'yellowHearts' && hearts.type === 'fullPlus') {
      hearts = { type: 'fullPlus', bonus: hearts.bonus + 1 };
      randomBonuses = [];
    } else if (randomBonuses[0] === 'redHearts' && hearts.type !== 'fullPlus') {
      hearts = { type: 'restores', quarters: (hearts.type === 'restores' ? hearts.quarters : 0) + 12 };
      randomBonuses = [];
    }
  }

  const meal: Meal = {
    hearts,
    stamina,
    effect,
    value: pot.value,
    numIngredients,
    numEffectIngredients,
    randomBonuses,
  };
  if (pot.base === 'food') return { type: 'meal', meal };
  if (isTonic) return { type: 'tonic', meal };
  return { type: 'elixir', meal };
}
