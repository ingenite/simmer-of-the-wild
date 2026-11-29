import { cook, type Meal } from './cook';
import { BY_ID } from './data';
import { skipReason, type TargetSpec } from './loadouts';
import {
  candidates,
  forEachCombination,
  GAME_MAX_HEARTS,
  matchesMode,
  optimize,
  scoreMeal,
  type Result,
} from './optimize';
import type { Inventory, Kind, Recipe, Settings } from './types';

export interface PlanTarget extends TargetSpec {
  /** Dishes of this kind already on hand. */
  have: number;
}

export interface PlanInput {
  targets: PlanTarget[];
  /** Owned armor piece ids (see ARMOR_SETS). */
  armor: string[];
}

export interface PlanStep {
  /** Index into the input targets. */
  target: number;
  recipe: Recipe;
  dish: Result['dish'];
}

export type Shortfall =
  /** Nothing of this kind can be cooked from what is left. */
  | { reason: 'ingredients' }
  /** Dishes are possible, but none reach the target; `best` is the best level / bonus hearts reachable. */
  | { reason: 'threshold'; best: number };

export interface TargetStatus {
  /** Dishes still wanted: count − have. */
  need: number;
  planned: number;
  /** Why the target is skipped (owned armor covers it), or null. */
  skipped: string | null;
  /** Why fewer than `need` dishes could be planned, or null. */
  shortfall: Shortfall | null;
}

export interface PlanOutcome {
  /** Dishes to cook, in order. */
  steps: PlanStep[];
  status: TargetStatus[];
  ms: number;
}

/** Does the dish actually deliver this kind of effect? */
function hasKind(meal: Meal, kind: Kind): boolean {
  switch (kind) {
    case 'neutral':
      return meal.hearts.type === 'restores' && meal.hearts.quarters > 0;
    case 'hearty':
      return meal.hearts.type === 'fullPlus';
    case 'energizing':
      return meal.stamina.type === 'restores';
    case 'enduring':
      return meal.stamina.type === 'fullPlus';
    default:
      return meal.effect?.kind === kind;
  }
}

const hasThreshold = (t: TargetSpec) => !!(t.minLevel || t.minBonusHearts);

/** How far the dish goes on the target's threshold: effect level, or effective bonus hearts. */
function reach(meal: Meal, t: TargetSpec, s: Settings): number {
  if (t.minBonusHearts)
    return meal.hearts.type === 'fullPlus' ? Math.min(meal.hearts.bonus, GAME_MAX_HEARTS - s.maxHearts) : 0;
  return meal.effect?.potency ?? 0;
}

function required(t: TargetSpec, s: Settings): number {
  if (t.minBonusHearts) return Math.min(t.minBonusHearts, GAME_MAX_HEARTS - s.maxHearts);
  return t.minLevel ?? 0;
}

type Pick = { recipe: Recipe; dish: Result['dish'] };

/** Plain food and spices: the only things a filler slot should spend. */
const isPlain = (id: string) => {
  const i = BY_ID[id];
  return i.kind === 'neutral' && (i.category === 'food' || i.category === 'spice');
};

/** Ingredients that aren't plain filler: effect ingredients, monster parts, dragon parts, fairies. */
const scarce = (recipe: Recipe) => Object.entries(recipe).reduce((n, [id, k]) => (isPlain(id) ? n : n + k), 0);

/**
 * The dish to cook next for a target.
 * Without a threshold: the optimizer's top recipe (plain Hearts dishes try plain food first, so they
 * don't eat effect ingredients a later target needs). With one: the qualifying dish that uses the
 * fewest non-plain ingredients (so a count of dishes stretches as far as possible, and elixirs
 * aren't padded with monster parts), then the best score, then the one that eats the least of the stash.
 */
function pickFor(inv: Inventory, s: Settings, t: TargetSpec): { pick: Pick | null; best: number } {
  const settings = { ...s, kind: t.kind };
  if (!hasThreshold(t)) {
    const top = (i: Inventory) => optimize(i, settings).results.find((r) => hasKind(r.dish.meal, t.kind));
    const plain =
      t.kind === 'neutral' ? top(Object.fromEntries(Object.entries(inv).filter(([id]) => isPlain(id)))) : undefined;
    const r = plain ?? top(inv);
    return { pick: r ? { recipe: r.recipe, dish: r.dish } : null, best: 0 };
  }
  const need = required(t, s);
  let pick: Pick | null = null;
  let key: [number, number, number] = [Infinity, Infinity, Infinity];
  let best = 0;
  for (const pool of candidates(inv, t.kind, s.mode, s.useSpecial)) {
    forEachCombination(pool, (recipe) => {
      const dish = cook(recipe);
      if (dish.type === 'dubious' || dish.type === 'empty' || !matchesMode(dish.type, s.mode)) return;
      if (!hasKind(dish.meal, t.kind)) return;
      const r = reach(dish.meal, t, s);
      best = Math.max(best, r);
      if (r < need) return;
      const k: [number, number, number] = [
        scarce(recipe),
        -scoreMeal(dish.meal, settings),
        Object.entries(recipe).reduce((acc, [id, n]) => acc + n / (inv[id] || 1), 0),
      ];
      if (k[0] < key[0] || (k[0] === key[0] && (k[1] < key[1] || (k[1] === key[1] && k[2] < key[2])))) {
        key = k;
        pick = { recipe, dish };
      }
    });
  }
  return { pick, best };
}

/**
 * Plans what to cook to fill a loadout. Targets are served in order (earlier = higher priority),
 * each taking its dishes out of a simulated inventory before the next one is planned, so
 * low-priority dishes never use up ingredients a higher one needs.
 */
export function plan(inv: Inventory, s: Settings, { targets, armor }: PlanInput): PlanOutcome {
  const t0 = performance.now();
  const owned = new Set(armor);
  const sim: Inventory = { ...inv };
  const steps: PlanStep[] = [];
  const status = targets.map((t, index): TargetStatus => {
    const skipped = skipReason(t, owned);
    const need = Math.max(0, t.count - t.have);
    let planned = 0;
    let shortfall: Shortfall | null = null;
    while (!skipped && planned < need) {
      const { pick, best } = pickFor(sim, s, t);
      if (!pick) {
        shortfall = hasThreshold(t) && best > 0 ? { reason: 'threshold', best } : { reason: 'ingredients' };
        break;
      }
      steps.push({ target: index, ...(pick as Pick) });
      for (const [id, n] of Object.entries((pick as Pick).recipe)) {
        sim[id] -= n;
        if (sim[id] <= 0) delete sim[id];
      }
      planned++;
    }
    return { need, planned, skipped, shortfall };
  });
  return { steps, status, ms: performance.now() - t0 };
}
