import { describe, expect, it } from 'vitest';
import { cook } from './cook';
import { BY_ID, GAME_ORDER, INGREDIENTS, OTHER_MATERIALS } from './data';
import { candidates, forEachCombination, optimize, sortRecipe, suggest } from './optimize';
import { isTimed, KINDS, type Recipe, type Settings } from './types';

const r = (...names: string[]): Recipe => {
  const out: Recipe = {};
  for (const n of names) {
    const ing = INGREDIENTS.find((i) => i.name === n);
    if (!ing) throw new Error(`no ingredient ${n}`);
    out[ing.id] = (out[ing.id] ?? 0) + 1;
  }
  return out;
};

const meal = (names: string[]) => {
  const d = cook(r(...names));
  if (d.type === 'dubious' || d.type === 'empty') throw new Error(`expected a dish, got ${d.type}`);
  return d;
};

// Expected values cross-checked against the original optimizer's test-suite (several verified in game).
describe('cook', () => {
  it('handles empty and dubious pots', () => {
    expect(cook({}).type).toBe('empty');
    expect(cook(r('Voltfruit', 'Electric Safflina', 'Electric Safflina', 'Thunderwing Butterfly')).type).toBe(
      'dubious',
    );
    expect(cook(r('Staminoka Bass', 'Summerwing Butterfly')).type).toBe('dubious');
  });

  it('enduring', () => {
    const d = meal(['Endura Shroom', 'Endura Shroom']);
    expect(d.type).toBe('meal');
    expect(d.meal.hearts).toEqual({ type: 'restores', quarters: 16 });
    expect(d.meal.stamina).toEqual({ type: 'fullPlus', potency: 1, wasted: 0 });
  });

  it('conflicting effects cancel', () => {
    const d = meal(['Endura Shroom', 'Endura Shroom', 'Big Hearty Radish']);
    expect(d.meal.hearts).toEqual({ type: 'restores', quarters: 48 });
    expect(d.meal.stamina.type).toBe('none');
  });

  it('hearty', () => {
    expect(meal(['Big Hearty Radish']).meal.hearts).toEqual({ type: 'fullPlus', bonus: 5 });
  });

  it('energizing with fillers', () => {
    const d = meal(['Hylian Rice', 'Bird Egg', 'Raw Meat', 'Staminoka Bass']);
    expect(d.meal.hearts).toEqual({ type: 'restores', quarters: 32 });
    expect(d.meal.stamina).toEqual({ type: 'restores', potency: 5, wasted: 3 });
    expect(d.meal.numEffectIngredients).toBe(1);
  });

  it('timed effects and levels', () => {
    expect(meal(['Voltfruit', 'Electric Safflina', 'Electric Safflina']).meal.effect).toEqual({
      kind: 'electro',
      potency: 1,
      wasted: 2,
      duration: 450,
    });
    expect(meal(['Chillshroom', 'Chillshroom', 'Hydromelon', 'Hydromelon', 'Hydromelon']).meal.effect).toEqual({
      kind: 'chilly',
      potency: 2,
      wasted: 1,
      duration: 750,
    });
    expect(meal(['Goron Spice', 'Voltfin Trout', 'Voltfin Trout', 'Bird Egg', 'Bird Egg']).meal.effect).toEqual({
      kind: 'electro',
      potency: 3,
      wasted: 0,
      duration: 510,
    });
    expect(meal(['Bird Egg', 'Blue Nightshade']).meal.effect).toEqual({
      kind: 'sneaky',
      potency: 1,
      wasted: 0,
      duration: 210,
    });
    expect(meal(['Rushroom', 'Rushroom', 'Swift Carrot']).meal.effect).toEqual({
      kind: 'hasty',
      potency: 1,
      wasted: 2,
      duration: 180,
    });
  });

  it('elixirs', () => {
    const d = meal(['Moblin Fang', 'Bladed Rhino Beetle', 'Bladed Rhino Beetle', 'Bladed Rhino Beetle']);
    expect(d.type).toBe('elixir');
    expect(d.meal.hearts.type).toBe('none');
    expect(d.meal.effect).toEqual({ kind: 'mighty', potency: 1, wasted: 2, duration: 260 });
  });

  it('stamina waste', () => {
    expect(meal(['Stamella Shroom', 'Stamella Shroom', 'Stamella Shroom']).meal.stamina).toEqual({
      type: 'restores',
      potency: 4,
      wasted: 1,
    });
    expect(meal(['Staminoka Bass', 'Staminoka Bass', 'Staminoka Bass', 'Stamella Shroom']).meal.stamina).toEqual({
      type: 'restores',
      potency: 18,
      wasted: 1,
    });
  });

  it('fairies', () => {
    const one = meal(['Fairy']);
    expect(one.type).toBe('tonic');
    expect(one.meal.hearts).toEqual({ type: 'restores', quarters: 28 });
    expect(meal(['Fairy', 'Fairy']).meal.hearts).toEqual({ type: 'restores', quarters: 68 });
    const rescued = meal(['Staminoka Bass', 'Restless Cricket', 'Fairy']);
    expect(rescued.type).toBe('tonic');
    expect(rescued.meal.hearts).toEqual({ type: 'restores', quarters: 36 });
    expect(rescued.meal.stamina).toEqual({ type: 'restores', potency: 7, wasted: 0 });
    const food = meal(['Endura Carrot', 'Endura Carrot', 'Endura Carrot', 'Endura Carrot', 'Fairy']);
    expect(food.type).toBe('meal');
    expect(food.meal.hearts).toEqual({ type: 'restores', quarters: 104 });
    expect(meal(['Hearty Lizard', 'Hearty Bass', 'Fairy']).meal.hearts).toEqual({ type: 'fullPlus', bonus: 6 });
    const sneaky = meal(['Fairy', 'Sneaky River Snail', 'Silent Princess', 'Silent Princess', 'Silent Princess']);
    expect(sneaky.meal.hearts).toEqual({ type: 'restores', quarters: 72 });
    expect(sneaky.meal.effect).toEqual({ kind: 'sneaky', potency: 3, wasted: 1, duration: 510 });
    expect(meal(['Fairy', 'Moblin Guts', 'Moblin Guts', 'Silent Shroom', 'Sunset Firefly']).type).toBe('tonic');
  });

  it('critical cooks', () => {
    expect(meal(['Hearty Radish', 'Star Fragment']).meal.hearts).toEqual({ type: 'fullPlus', bonus: 4 });
    const hasty = meal(['Swift Carrot', 'Star Fragment']);
    expect(hasty.meal.effect).toEqual({ kind: 'hasty', potency: 1, wasted: 0, duration: 90 });
    expect(hasty.meal.randomBonuses).toEqual(['potency', 'duration', 'redHearts']);
    expect(meal(['Swift Carrot', 'Hearty Radish', 'Star Fragment']).meal.hearts).toEqual({
      type: 'restores',
      quarters: 36,
    });
    expect(meal(['Chillshroom', 'Star Fragment', 'Star Fragment']).meal.effect?.duration).toBe(210);
    expect(meal(['Raw Gourmet Meat', 'Star Fragment']).meal.hearts).toEqual({ type: 'restores', quarters: 36 });
  });
});

describe('data', () => {
  it('game sort order lists every item exactly once', () => {
    const all = [...INGREDIENTS, ...OTHER_MATERIALS].map((i) => i.id);
    expect(GAME_ORDER.map((i) => i.id).sort()).toEqual(all.sort());
  });

  it('game sort order matches spots checked in game', () => {
    const at = (name: string) => GAME_ORDER.findIndex((i) => i.name === name);
    expect(at('Acorn')).toBe(at('Fresh Milk') + 1);
    expect(at('Chickaloo Tree Nut')).toBe(at('Acorn') + 1);
    expect(at('Monster Extract')).toBe(at('Rock Salt') + 1);
    expect(GAME_ORDER.at(-1)?.name).toBe('Wood');
  });

  it('lists recipe ingredients in game order', () => {
    const r = { 'fresh-milk': 1, 'mighty-thistle': 1, 'mighty-carp': 3 };
    expect(sortRecipe(r).map(([id]) => id)).toEqual(['mighty-thistle', 'fresh-milk', 'mighty-carp']);
  });
});

describe('combinations', () => {
  it('enumerates distinct multisets of up to 5', () => {
    const pool = r('Apple', 'Palm Fruit', 'Apple', 'Palm Fruit', 'Wildberry');
    const list = Object.entries(pool).flatMap(([id, n]) => Array(n).fill(BY_ID[id]));
    const seen: string[] = [];
    forEachCombination(list, (x) => seen.push(JSON.stringify(x)));
    // 3 + 5 + 5 + 3 + 1 per the original test-suite.
    expect(seen.length).toBe(17);
    expect(new Set(seen).size).toBe(17);
  });
});

describe('optimize', () => {
  const base: Settings = {
    kind: 'mighty',
    mode: 'both',
    useSpecial: false,
    algo: 'balanced',
    maxHearts: 10,
    maxStamina: 5,
  };
  const inv = {
    'mighty-bananas': 10,
    'razorshroom': 3,
    'bladed-rhino-beetle': 5,
    'bokoblin-horn': 4,
    'apple': 10,
    'bird-egg': 4,
  };

  it('honors the Meals / Elixirs mode', () => {
    for (const mode of ['meals', 'elixirs', 'both'] as const) {
      const out = optimize(inv, { ...base, mode });
      expect(out.results.length).toBeGreaterThan(0);
      for (const res of out.results) {
        if (mode === 'meals') expect(res.dish.type).toBe('meal');
        if (mode === 'elixirs') expect(['elixir', 'tonic']).toContain(res.dish.type);
      }
    }
  });

  it('elixir mode never offers food, meal mode never offers critters', () => {
    const [mealPool] = candidates(inv, 'mighty', 'meals', false);
    expect(mealPool.some((i) => i.category === 'critter' || i.category === 'monster')).toBe(false);
    const pools = candidates(inv, 'mighty', 'elixirs', false);
    expect(pools.flat().some((i) => i.category === 'food' || i.category === 'spice')).toBe(false);
  });

  it('finds a max-level mighty meal', () => {
    const best = optimize(inv, { ...base, mode: 'meals' }).results[0];
    expect(best.dish.meal.effect?.potency).toBe(3);
  });
});

describe('suggest', () => {
  const inv = {
    'hearty-radish': 3,
    'mighty-bananas': 4,
    'spicy-pepper': 5,
    'hot-footed-frog': 2,
    'bokoblin-horn': 3,
    'apple': 5,
  };
  const s: Settings = {
    kind: 'neutral',
    mode: 'both',
    useSpecial: false,
    algo: 'balanced',
    maxHearts: 10,
    maxStamina: 10,
  };

  it('returns the top optimize() result for every effect', () => {
    const { suggestions } = suggest(inv, s);
    expect(suggestions.map((x) => x.kind)).toEqual(KINDS);
    for (const { kind, result } of suggestions) {
      expect(result).toEqual(optimize(inv, { ...s, kind }).results[0] ?? null);
      if (result && isTimed(kind)) expect(result.dish.meal.effect?.kind).toBe(kind);
    }
    const byKind = Object.fromEntries(suggestions.map((x) => [x.kind, x.result]));
    expect(byKind.mighty).not.toBeNull();
    expect(byKind.hasty).not.toBeNull();
    expect(byKind.electro).toBeNull();
  });

  it('honors the Meals/Elixirs mode for every effect', () => {
    for (const { result } of suggest(inv, { ...s, mode: 'meals' }).suggestions) {
      if (result) expect(result.dish.type).toBe('meal');
    }
    const elixirs = suggest(inv, { ...s, mode: 'elixirs' }).suggestions;
    for (const { result } of elixirs) if (result) expect(result.dish.type).not.toBe('meal');
    expect(elixirs.find((x) => x.kind === 'hasty')?.result).not.toBeNull();
    expect(elixirs.find((x) => x.kind === 'mighty')?.result).toBeNull();
  });
});
