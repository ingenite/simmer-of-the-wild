import { describe, expect, it } from 'vitest';
import { cook } from './cook';
import { BY_ID, INGREDIENTS } from './data';
import { PRICES } from './prices';
import { dishPrice, JUNK_PRICE, sellPlan, sellPrice, type SellOutcome } from './sell';
import type { Inventory, Recipe, Settings } from './types';
import researchJson from '../../research/sell-prices.json?raw';

const research = JSON.parse(researchJson) as {
  ingredients: Record<string, { sell: number; buyBase: number; cookLowPrice?: boolean }>;
  examples: { ingredients: string[]; expected: number | null }[];
};
const s: Settings = {
  kind: 'neutral',
  mode: 'both',
  useSpecial: false,
  algo: 'balanced',
  maxHearts: 10,
  maxStamina: 10,
};
const recipeOf = (ids: string[]): Recipe => {
  const r: Recipe = {};
  for (const id of ids) r[id] = (r[id] ?? 0) + 1;
  return r;
};

/** Every ingredient the outcome sells, cooked or raw. */
function sold(o: SellOutcome): Inventory {
  const out: Inventory = {};
  for (const d of o.dishes) for (const [id, n] of Object.entries(d.recipe)) out[id] = (out[id] ?? 0) + n * d.times;
  for (const r of o.raw) out[r.id] = (out[r.id] ?? 0) + r.n;
  return out;
}

function expectConsistent(o: SellOutcome) {
  for (const d of o.dishes) {
    const dish = cook(d.recipe);
    expect(dish.type).toBe(d.type);
    expect(dishPrice(d.recipe)).toBe(d.price);
    expect(Object.values(d.recipe).reduce((a, n) => a + n, 0)).toBeLessThanOrEqual(5);
  }
  const total = o.dishes.reduce((a, d) => a + d.price * d.times, 0) + o.raw.reduce((a, r) => a + r.price * r.n, 0);
  expect(o.total).toBe(total);
  expect(o.total).toBeGreaterThanOrEqual(o.rawTotal);
}

describe('prices', () => {
  it('match research/sell-prices.json for every ingredient', () => {
    expect(Object.keys(PRICES).sort()).toEqual(INGREDIENTS.map((i) => i.id).sort());
    for (const [id, [sell, buy]] of Object.entries(PRICES)) {
      expect([id, sell, buy]).toEqual([id, research.ingredients[id].sell, research.ingredients[id].buyBase]);
    }
  });

  it('count dragon parts and stars as low-price exactly where the datamine tags CookLowPrice', () => {
    for (const i of INGREDIENTS)
      expect([i.id, i.category === 'dragon']).toEqual([i.id, !!research.ingredients[i.id].cookLowPrice]);
  });
});

describe('dishPrice', () => {
  it('reproduces the sourced examples', () => {
    for (const ex of research.examples) {
      if (ex.expected === null) continue;
      expect([ex.ingredients.join('+'), dishPrice(recipeOf(ex.ingredients))]).toEqual([
        ex.ingredients.join('+'),
        ex.expected,
      ]);
    }
  });

  it('caps cheap dishes at the buying price and rounds up to 10', () => {
    expect(dishPrice({ acorn: 1 })).toBe(8); // 2 × 1.5 = 3 → 10 → capped at 8
    expect(dishPrice({ apple: 5 })).toBe(50); // 15 × 2.8 = 42 → 50
  });

  it('uses the float32 product: 1.8 × 45 is 81, not 80.99', () => {
    const pair = Object.keys(PRICES)
      .flatMap((a) => Object.keys(PRICES).map((b) => [a, b] as const))
      .find(
        ([a, b]) =>
          BY_ID[a].category === 'food' && BY_ID[b].category === 'food' && a !== b && sellPrice(a) + sellPrice(b) === 45,
      );
    expect(pair).toBeDefined();
    expect(dishPrice(recipeOf([...pair!]))).toBe(90);
  });

  it('sells junk for 2 and counts dragon parts as 1 rupee', () => {
    expect(dishPrice({ fairy: 1 })).toBe(JUNK_PRICE);
    expect(dishPrice({ 'bokoblin-horn': 1, 'apple': 1 })).toBe(JUNK_PRICE);
    expect(dishPrice({ 'shard-of-dinraals-horn': 1, 'raw-gourmet-meat': 1 })).toBe(70); // (1 + 35) × 1.8 = 64.8 → 70
  });
});

describe('sellPlan', () => {
  const none = { keep: [], plan: null };

  it('cooks in full pots of 5 and puts the remainder in one smaller pot', () => {
    const o = sellPlan({ 'raw-gourmet-meat': 7 }, s, none);
    expect(o.dishes.map((d) => [d.recipe['raw-gourmet-meat'], d.times])).toEqual([
      [5, 1],
      [2, 1],
    ]);
    expect(o.total).toBe(490 + 130); // 70 × 1.8 = 126 → 130
    expect(o.rawTotal).toBe(245);
    expectConsistent(o);
  });

  it('needs a critter to carry monster parts; without one they sell raw', () => {
    expect(sellPlan({ 'lynel-guts': 4 }, s, none).dishes).toEqual([]);
    const o = sellPlan({ 'lynel-guts': 4, 'energetic-rhino-beetle': 1 }, s, none);
    expect(o.dishes).toHaveLength(1);
    expect(o.total).toBe(2330);
    expectConsistent(o);
  });

  it('cooks the most valuable monster parts when critters run short', () => {
    const o = sellPlan({ 'lynel-guts': 4, 'bokoblin-horn': 5, 'hightail-lizard': 1 }, s, none);
    expect(o.dishes).toHaveLength(1);
    expect(o.dishes[0].recipe).toEqual({ 'lynel-guts': 4, 'hightail-lizard': 1 });
    expect(o.raw).toEqual([{ id: 'bokoblin-horn', n: 5, price: 3 }]);
    expectConsistent(o);
  });

  it("never cooks spices or fairies without food, and doesn't mix meals with elixirs", () => {
    const alone = sellPlan({ 'goron-spice': 3, 'fairy': 1 }, s, none);
    expect(alone.dishes).toEqual([]);
    const mixed = sellPlan({ 'goron-spice': 3, 'raw-gourmet-meat': 1, 'lynel-guts': 2, 'hightail-lizard': 2 }, s, none);
    expect(mixed.dishes.map((d) => d.type).sort()).toEqual(['elixir', 'meal']);
    expectConsistent(mixed);
  });

  it('sells dragon parts and stars raw, and leaves kept ingredients alone', () => {
    const o = sellPlan({ 'star-fragment': 1, 'dinraals-scale': 2, 'apple': 5, 'raw-gourmet-meat': 5 }, s, {
      keep: ['raw-gourmet-meat'],
      plan: null,
    });
    expect(o.raw.map((r) => r.id).sort()).toEqual(['dinraals-scale', 'star-fragment']);
    expect(sold(o)['raw-gourmet-meat']).toBeUndefined();
    expect(o.dishes).toHaveLength(1);
    expectConsistent(o);
  });

  it('holds back what the cooking plan needs', () => {
    const inv = { 'mighty-bananas': 3, 'raw-gourmet-meat': 5 };
    const o = sellPlan(inv, s, {
      keep: [],
      plan: { targets: [{ kind: 'mighty', count: 1, minLevel: 1, have: 0 }], armor: [] },
    });
    const reserved = Object.values(o.reserved).reduce((a, n) => a + n, 0);
    expect(reserved).toBeGreaterThan(0);
    const total = (i: Inventory) => Object.values(i).reduce((a, n) => a + n, 0);
    expect(total(sold(o)) + reserved).toBe(total(inv));
  });

  it('sells every ingredient exactly once and is consistent on a large mixed stash', () => {
    const inv: Inventory = {};
    INGREDIENTS.forEach((i, k) => (inv[i.id] = (k * 7) % 11));
    const o = sellPlan(inv, s, none);
    const expected = Object.fromEntries(Object.entries(inv).filter(([, n]) => n > 0));
    expect(sold(o)).toEqual(expected);
    expectConsistent(o);
  });

  it('stays fast on a huge stash', () => {
    const inv: Inventory = {};
    for (const i of INGREDIENTS) inv[i.id] = 999;
    const o = sellPlan(inv, s, none);
    expectConsistent(o);
    expect(o.ms).toBeLessThan(3000);
  });

  it('matches a brute-force optimum on small stashes', () => {
    const ids = [
      'apple',
      'raw-gourmet-meat',
      'goron-spice',
      'hylian-rice',
      'lynel-guts',
      'bokoblin-horn',
      'hightail-lizard',
      'energetic-rhino-beetle',
      'acorn',
    ];
    let seed = 7;
    const rand = () => (seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31;
    for (let trial = 0; trial < 300; trial++) {
      const units = Array.from({ length: 2 + Math.floor(rand() * 7) }, () => ids[Math.floor(rand() * ids.length)]);
      const best = bruteForce(units);
      const o = sellPlan(recipeOf(units), s, none);
      expect([units.join('+'), o.total]).toEqual([units.join('+'), best]);
    }
  });
});

/** Best total over every way to split `units` into pots (cooked when valid, else sold raw). */
function bruteForce(units: string[]): number {
  const blockValue = (block: string[]) => {
    const raw = block.reduce((a, id) => a + sellPrice(id), 0);
    if (block.length > 5) return -Infinity;
    const dish = cook(recipeOf(block));
    const cooked = dish.type === 'meal' || dish.type === 'elixir' ? dishPrice(recipeOf(block)) : -Infinity;
    // A block can also be sold raw, piece by piece.
    return Math.max(cooked, raw);
  };
  let best = 0;
  const blocks: string[][] = [];
  const go = (i: number) => {
    if (i === units.length) {
      best = Math.max(
        best,
        blocks.reduce((a, b) => a + blockValue(b), 0),
      );
      return;
    }
    for (const b of blocks) {
      if (b.length < 5) {
        b.push(units[i]);
        go(i + 1);
        b.pop();
      }
    }
    blocks.push([units[i]]);
    go(i + 1);
    blocks.pop();
  };
  go(0);
  return best;
}
