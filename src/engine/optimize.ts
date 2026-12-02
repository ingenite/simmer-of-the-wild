import { cook, type Dish, type Meal } from './cook';
import { byGameOrder, INGREDIENTS } from './data';
import type { Algo, Ingredient, Inventory, Kind, Mode, Recipe, Settings } from './types';
import { isTimed, KINDS } from './types';

export const GAME_MAX_HEARTS = 30;
const MAX_DURATION = 1800;

/* ───────────────────────── Scoring ───────────────────────── */

export function scoreMeal(meal: Meal, s: Settings): number {
  const { maxHearts, maxStamina, kind, algo } = s;
  const randomBonus = meal.randomBonuses.length > 0;
  const nEff = meal.numEffectIngredients;

  if (kind === 'neutral') {
    if (meal.hearts.type !== 'restores') return -1000;
    const gain = Math.min(meal.hearts.quarters, maxHearts * 4);
    const wasted = meal.hearts.quarters - gain;
    return gain - (wasted + nEff + (meal.effect ? 8 : 0));
  }

  let hearts = 0;
  if (meal.hearts.type === 'restores') {
    hearts = -(meal.hearts.quarters - Math.min(meal.hearts.quarters, maxHearts * 4));
  } else if (meal.hearts.type === 'fullPlus') {
    const theoretical = maxHearts + meal.hearts.bonus;
    const actual = Math.min(theoretical, GAME_MAX_HEARTS);
    hearts = 100 + actual * 4 - (theoretical - actual) * 2;
  }

  let stamina = 0;
  if (meal.stamina.type !== 'none') {
    const { potency, wasted } = meal.stamina;
    const [theoretical, cap] =
      meal.stamina.type === 'restores' ? [potency, maxStamina] : [maxStamina + potency, maxStamina + 10];
    const actual = Math.min(theoretical, cap);
    stamina = 100 + actual * 8 + (randomBonus ? 2 : 0) - (theoretical - actual + wasted) - nEff * 2;
  }

  let effect = 0;
  if (meal.effect) {
    const { potency, wasted, duration } = meal.effect;
    const actual = Math.min(duration, MAX_DURATION);
    const wastedDuration = duration - actual;
    const penalty =
      algo === 'balanced'
        ? nEff * 32 + wasted * 16 + wastedDuration * 2 + (Math.max(0, actual - 500) >> 1)
        : wasted + nEff;
    effect = 100 + potency * 256 + (actual >> 3) + (randomBonus ? 12 : 0) - penalty;
  }

  return hearts + stamina + effect - meal.value;
}

/* ───────────────────── Candidate selection ───────────────────── */

/** Weakest first for heal/stamina effects, strongest first for timed buffs. */
const byKind = (kind: Kind) =>
  isTimed(kind) ? (a: Ingredient, b: Ingredient) => b.rank - a.rank : (a: Ingredient, b: Ingredient) => a.rank - b.rank;
const worst = (a: Ingredient, b: Ingredient) => a.rank - b.rank;
const lowestValue = (a: Ingredient, b: Ingredient) => a.value - b.value || a.rank - b.rank;

const repeat = <T>(x: T, n: number): T[] => Array.from({ length: Math.max(0, n) }, () => x);

/**
 * Narrows the inventory to the ingredients worth trying, returning one candidate
 * pool for meals and one for elixirs. Each pool contains an ingredient once per usable copy.
 */
export function candidates(inv: Inventory, kind: Kind, mode: Mode, useSpecial: boolean): Ingredient[][] {
  const meals = mode !== 'elixirs';
  const elixirs = mode !== 'meals';
  const [limitNeutrals, limitPlenty] = kind === 'neutral' ? [5, 7] : [4, 4];

  const basics: Ingredient[] = [];
  const neutrals: Ingredient[] = [];
  const neutralsWasteful: Ingredient[] = [];
  const hearts = new Map<number, Ingredient[]>();
  const heartsWasteful = new Map<number, Ingredient[]>();
  const monster = { horn: [] as Ingredient[], fang: [] as Ingredient[], guts: [] as Ingredient[] };
  const monsterAll: Ingredient[] = [];
  const dragons = {
    scale: [] as Ingredient[],
    claw: [] as Ingredient[],
    dragonFang: [] as Ingredient[],
    dragonHorn: [] as Ingredient[],
  };
  const dragonsWasteful: Ingredient[] = [];
  const stars: Ingredient[] = [];

  const addHearts = (table: Map<number, Ingredient[]>, i: Ingredient, n: number) => {
    const list = table.get(i.hearts) ?? [];
    list.push(...repeat(i, n));
    table.set(i.hearts, list);
  };

  for (const ing of INGREDIENTS) {
    const count = inv[ing.id] ?? 0;
    if (count <= 0) continue;
    const { category: cat } = ing;
    const plain = ing.kind === 'neutral';
    const diminishing = ing.duration !== ing.durationNext;

    if (kind === 'neutral') {
      if (cat === 'food' && plain && meals) {
        if (ing.hearts > 0) addHearts(diminishing ? heartsWasteful : hearts, ing, Math.min(count, limitNeutrals));
        continue;
      }
      if (((cat === 'food' || cat === 'spice') && meals) || ((cat === 'critter' || cat === 'monster') && elixirs)) {
        if (ing.hearts > 0) addHearts(heartsWasteful, ing, Math.min(count, limitNeutrals));
        continue;
      }
    }
    if (plain && (cat === 'food' || cat === 'spice') && meals && isTimed(kind)) {
      if (diminishing) {
        // Only the first copy gives the bigger duration bonus.
        neutrals.push(ing);
        neutralsWasteful.push(...repeat(ing, Math.min(limitNeutrals - 1, count - 1)));
      } else {
        neutrals.push(...repeat(ing, Math.min(count, limitNeutrals)));
      }
      continue;
    }
    if (cat === 'dragon') {
      if (!useSpecial) continue;
      if (ing.family === 'star') {
        stars.push(...repeat(ing, count));
      } else {
        dragons[ing.family as keyof typeof dragons].push(ing);
        dragonsWasteful.push(...repeat(ing, count - 1));
      }
      continue;
    }
    if (cat === 'monster') {
      if (!elixirs) continue;
      monsterAll.push(...repeat(ing, Math.min(count, 4)));
      monster[ing.family as keyof typeof monster].push(...repeat(ing, Math.min(count, 4)));
      continue;
    }
    if (cat === 'food' && meals && ing.kind === kind) {
      basics.push(...repeat(ing, Math.min(count, 5)));
    } else if (cat === 'critter' && elixirs && ing.kind === kind) {
      basics.push(...repeat(ing, Math.min(count, 4)));
    } else if (cat === 'fairy' && useSpecial) {
      basics.push(...repeat(ing, Math.min(count, 4)));
    }
  }

  const sortDefault = byKind(kind);
  /** Keeps the best `upTo` of `queue`; with `overflow`, surplus copies move there first. */
  const top = (queue: Ingredient[], upTo: number, compare = sortDefault, overflow?: Ingredient[]) => {
    if (upTo <= 0) return [];
    if (overflow && queue.length > upTo) overflow.push(...queue.splice(0, queue.length - upTo));
    return [...queue].sort(compare).slice(0, upTo);
  };

  const numHorns = Math.min(1, dragons.dragonHorn.length);
  const fangsUpTo = dragons.dragonHorn.length === 0 ? 3 : 2;
  const numFangs = Math.min(fangsUpTo, dragons.dragonFang.length);
  const clawsUpTo = 4 - numFangs;
  const numClaws = Math.min(clawsUpTo, dragons.claw.length);
  const scalesUpTo = 4 - (numFangs + numClaws);
  const numScales = Math.min(scalesUpTo, dragons.scale.length);
  const numDragons = numScales + numClaws + numFangs + numHorns;

  let plenty = 0;
  for (const list of hearts.values()) plenty += Math.min(list.length, 2);
  const heartPools = new Map(hearts);
  if (plenty < limitPlenty) {
    for (const [q, list] of heartsWasteful) heartPools.set(q, [...(heartPools.get(q) ?? []), ...list]);
  }

  const pool: Ingredient[] = [
    ...basics,
    ...top(dragons.scale, scalesUpTo, sortDefault, dragonsWasteful),
    ...top(dragons.claw, clawsUpTo, sortDefault, dragonsWasteful),
    ...top(dragons.dragonFang, fangsUpTo, sortDefault, dragonsWasteful),
    ...top(dragons.dragonHorn, 1, sortDefault, dragonsWasteful),
    ...top(stars, numDragons === 0 ? 1 : 0, sortDefault, dragonsWasteful),
    ...top(neutrals, limitNeutrals),
    ...top(neutralsWasteful, 4 - neutrals.length),
    ...top(dragonsWasteful, 4 - (neutrals.length + neutralsWasteful.length + numDragons), worst),
    ...top(monster.horn, limitNeutrals, lowestValue),
    ...top(monster.fang, limitNeutrals, lowestValue),
    ...top(monster.guts, limitNeutrals, lowestValue),
    ...[...heartPools.values()].flatMap((list) => top(list, limitNeutrals)),
  ];

  const mealPool: Ingredient[] = [];
  const elixirPool: Ingredient[] = [];
  for (const i of pool) {
    if (i.category === 'food' || i.category === 'spice') mealPool.push(i);
    else if (i.category === 'critter' || i.category === 'monster') elixirPool.push(i);
    else {
      mealPool.push(i);
      elixirPool.push(i);
    }
  }
  // One monster part lets a fairy make a tonic from the meal pool.
  mealPool.push(...top(monsterAll, 1, lowestValue));
  return [mealPool, elixirPool];
}

/* ───────────────────────── Search ───────────────────────── */

/** Calls `f` with every multiset of 1–5 items drawn from `pool` (respecting copy counts). */
export function forEachCombination(pool: Ingredient[], f: (r: Recipe) => void) {
  const counts = new Map<string, number>();
  for (const i of pool) counts.set(i.id, (counts.get(i.id) ?? 0) + 1);
  const ids = [...counts.keys()];
  const max = ids.map((id) => counts.get(id)!);
  const current: Recipe = {};
  const rec = (start: number, remaining: number, size: number) => {
    if (size > 0) f({ ...current });
    if (remaining === 0) return;
    for (let k = start; k < ids.length; k++) {
      const id = ids[k];
      const used = current[id] ?? 0;
      if (used >= max[k]) continue;
      current[id] = used + 1;
      // Stay on k so the same ingredient can be added again.
      rec(k, remaining - 1, size + 1);
      if (used === 0) delete current[id];
      else current[id] = used;
    }
  };
  rec(0, 5, 0);
}

const recipeKey = (r: Recipe) =>
  Object.keys(r)
    .sort()
    .map((id) => `${id}:${r[id]}`)
    .join(',');

export type Rarity = 'Abundant' | 'Plenty' | 'Enough' | 'Limited' | 'Rare';

export interface Result {
  recipe: Recipe;
  dish: Exclude<Dish, { type: 'dubious' } | { type: 'empty' }>;
  score: number;
  /** Sum of (used / owned) over ingredients: higher means it eats more of your stash. */
  rarity: number;
  rarityLabel: Rarity;
}

export interface Outcome {
  results: Result[];
  /** Recipes evaluated. */
  count: number;
  ms: number;
}

const rarityLabel = (r: number): Rarity =>
  r < 0.05 ? 'Abundant' : r < 0.15 ? 'Plenty' : r < 0.45 ? 'Enough' : r < 1.3 ? 'Limited' : 'Rare';

/** Does this dish belong to the selected Meals / Elixirs mode? */
export function matchesMode(type: Dish['type'], mode: Mode): boolean {
  if (mode === 'meals') return type === 'meal';
  if (mode === 'elixirs') return type === 'elixir' || type === 'tonic';
  return type === 'meal' || type === 'elixir' || type === 'tonic';
}

export function optimize(inv: Inventory, s: Settings): Outcome {
  const t0 = performance.now();
  // Keep the three best distinct scores, with every recipe that reached each.
  const tiers: { score: number; recipes: Recipe[] }[] = [
    { score: 0, recipes: [] },
    { score: 0, recipes: [] },
    { score: 0, recipes: [] },
  ];
  let count = 0;
  const consider = (recipe: Recipe) => {
    count++;
    const dish = cook(recipe);
    if (dish.type === 'dubious' || dish.type === 'empty') return;
    // The mode is enforced on the final dish too, so the toggle is always honored.
    if (!matchesMode(dish.type, s.mode)) return;
    const score = scoreMeal(dish.meal, s);
    const [a, b, c] = tiers;
    if (score < c.score) return;
    if (score === c.score) c.recipes.push(recipe);
    else if (score < b.score) tiers[2] = { score, recipes: [recipe] };
    else if (score === b.score) b.recipes.push(recipe);
    else if (score < a.score) tiers.splice(1, 2, { score, recipes: [recipe] }, b);
    else if (score === a.score) a.recipes.push(recipe);
    else tiers.splice(0, 3, { score, recipes: [recipe] }, a, b);
  };

  for (const pool of candidates(inv, s.kind, s.mode, s.useSpecial)) forEachCombination(pool, consider);

  const results: Result[] = [];
  const seen = new Set<string>();
  for (const tier of tiers) {
    const ranked = tier.recipes
      .filter((r) => {
        const k = recipeKey(r);
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      })
      .map((recipe) => {
        const dish = cook(recipe) as Result['dish'];
        const rarity = Object.entries(recipe).reduce((acc, [id, n]) => acc + n / (inv[id] || 1), 0);
        const heartsWhole =
          dish.type !== 'tonic' && dish.meal.hearts.type === 'restores' ? dish.meal.hearts.quarters >> 2 : 0;
        return {
          recipe,
          dish,
          score: tier.score,
          rarity,
          rarityLabel: rarityLabel(rarity),
          tiebreak: heartsWhole - rarity,
        };
      })
      .sort((x, y) => y.tiebreak - x.tiebreak);
    for (const { tiebreak: _t, ...r } of ranked) {
      if (results.length >= 3) break;
      results.push(r);
    }
    if (results.length >= 3) break;
  }

  return { results, count, ms: performance.now() - t0 };
}

export interface Suggestion {
  kind: Kind;
  /** The top recipe for this effect, or null when nothing can be cooked for it. */
  result: Result | null;
}

export interface SuggestOutcome {
  suggestions: Suggestion[];
  count: number;
  ms: number;
}

/** The best recipe for every effect, so the user can see what their stash is good for at a glance. */
export function suggest(inv: Inventory, s: Settings): SuggestOutcome {
  const t0 = performance.now();
  let count = 0;
  const suggestions = KINDS.map((kind) => {
    const outcome = optimize(inv, { ...s, kind });
    count += outcome.count;
    return { kind, result: outcome.results[0] ?? null };
  });
  return { suggestions, count, ms: performance.now() - t0 };
}

/** A recipe's ingredients in the in-game sort order, the order you find them in the Materials pouch. */
export const sortRecipe = (r: Recipe) => Object.entries(r).sort(([a], [b]) => byGameOrder(a, b));

export type { Algo };
