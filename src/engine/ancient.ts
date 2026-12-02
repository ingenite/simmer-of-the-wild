import type { Material } from './armor';
import type { Inventory } from './types';

/*
 * Robbie's Ancient Tech Lab in Akkala: what the Ancient Oven (Cherry) crafts. Transcribed from
 * research/ancient-lab.json (game data, cross-checked with Zelda Wiki); a test keeps the two in sync.
 */

export type AncientKind = 'arrow' | 'weapon' | 'shield' | 'bow' | 'armor-head' | 'armor-body' | 'armor-legs';

export interface AncientRecipe {
  /** Unique per recipe: the three arrow bundles share an item. */
  id: string;
  /** What it makes. For armor, this is the armor.ts piece id. */
  item: string;
  name: string;
  quantity: number;
  kind: AncientKind;
  /** Ingredient ids from data.ts, plus ARROW. */
  materials: Material[];
  rupees: number;
}

/** Plain arrows: a bow-pouch item, so they're counted in the wallet rather than the inventory. */
export const ARROW = 'arrow';

/** The ancient parts dropped by Guardians, all of them cookable as elixir monster parts. */
export const ANCIENT_PARTS = [
  'ancient-screw',
  'ancient-spring',
  'ancient-gear',
  'ancient-shaft',
  'ancient-core',
  'giant-ancient-core',
];

// prettier-ignore
export const ANCIENT_RECIPES: AncientRecipe[] = [
  { id: 'ancient-arrow', item: 'ancient-arrow', name: 'Ancient Arrow', quantity: 1, kind: 'arrow', materials: [['ancient-screw', 2], ['ancient-shaft', 1], ['arrow', 1]], rupees: 90 },
  { id: 'ancient-arrow-x3', item: 'ancient-arrow', name: 'Ancient Arrow ×3', quantity: 3, kind: 'arrow', materials: [['ancient-screw', 6], ['ancient-shaft', 3], ['arrow', 3]], rupees: 250 },
  { id: 'ancient-arrow-x5', item: 'ancient-arrow', name: 'Ancient Arrow ×5', quantity: 5, kind: 'arrow', materials: [['ancient-spring', 5], ['ancient-shaft', 5], ['arrow', 5]], rupees: 400 },
  { id: 'ancient-short-sword', item: 'ancient-short-sword', name: 'Ancient Short Sword', quantity: 1, kind: 'weapon', materials: [['ancient-spring', 15], ['ancient-shaft', 5], ['ancient-core', 2]], rupees: 1000 },
  { id: 'ancient-shield', item: 'ancient-shield', name: 'Ancient Shield', quantity: 1, kind: 'shield', materials: [['ancient-gear', 10], ['ancient-spring', 15], ['giant-ancient-core', 1]], rupees: 1000 },
  { id: 'ancient-bladesaw', item: 'ancient-bladesaw', name: 'Ancient Bladesaw', quantity: 1, kind: 'weapon', materials: [['ancient-screw', 15], ['ancient-shaft', 5], ['ancient-core', 2]], rupees: 1000 },
  { id: 'ancient-spear', item: 'ancient-spear', name: 'Ancient Spear', quantity: 1, kind: 'weapon', materials: [['ancient-gear', 15], ['ancient-shaft', 5], ['ancient-core', 2]], rupees: 1000 },
  { id: 'ancient-bow', item: 'ancient-bow', name: 'Ancient Bow', quantity: 1, kind: 'bow', materials: [['ancient-gear', 10], ['ancient-spring', 15], ['giant-ancient-core', 1]], rupees: 1000 },
  { id: 'ancient-helm', item: 'ancient-helm', name: 'Ancient Helm', quantity: 1, kind: 'armor-head', materials: [['ancient-gear', 20], ['ancient-shaft', 5], ['ancient-core', 3]], rupees: 2000 },
  { id: 'ancient-cuirass', item: 'ancient-cuirass', name: 'Ancient Cuirass', quantity: 1, kind: 'armor-body', materials: [['ancient-gear', 20], ['ancient-screw', 5], ['ancient-core', 3]], rupees: 2000 },
  { id: 'ancient-greaves', item: 'ancient-greaves', name: 'Ancient Greaves', quantity: 1, kind: 'armor-legs', materials: [['ancient-gear', 20], ['ancient-spring', 5], ['ancient-core', 3]], rupees: 2000 },
];

export const RECIPE_BY_ID: Record<string, AncientRecipe> = Object.fromEntries(ANCIENT_RECIPES.map((r) => [r.id, r]));

export const isArmorRecipe = (r: AncientRecipe) => r.kind.startsWith('armor-');

/** Rupees and plain arrows on hand: crafting spends both, and neither is a material. */
export interface Wallet {
  rupees: number;
  arrows: number;
}

/** Everything a craft can spend, keyed like materials: ingredient ids, ARROW, and RUPEES. */
export const RUPEES = 'rupees';

const stock = (inv: Inventory, wallet: Wallet): Record<string, number> => ({
  ...inv,
  [ARROW]: wallet.arrows,
  [RUPEES]: wallet.rupees,
});

/** A recipe's full cost, `times` over: its materials and its rupees. */
export function cost(recipe: AncientRecipe, times = 1): Material[] {
  return [...recipe.materials.map(([id, qty]) => [id, qty * times] as const), [RUPEES, recipe.rupees * times] as const];
}

/** How many times the recipe can be crafted right now. */
export function craftable(recipe: AncientRecipe, inv: Inventory, wallet: Wallet): number {
  const have = stock(inv, wallet);
  return Math.min(...cost(recipe).map(([id, qty]) => Math.floor((have[id] ?? 0) / qty)));
}

export interface Requirement {
  id: string;
  need: number;
  have: number;
}

/**
 * The combined cost of a wish list (recipe id → how many), against what is on hand. Ancient parts are shared
 * between recipes, so this is where the trade-offs show: each item may be craftable alone but not all together.
 */
export function requirements(want: Record<string, number>, inv: Inventory, wallet: Wallet): Requirement[] {
  const have = stock(inv, wallet);
  const need = new Map<string, number>();
  for (const [id, times] of Object.entries(want)) {
    const recipe = RECIPE_BY_ID[id];
    if (!recipe || times <= 0) continue;
    for (const [m, qty] of cost(recipe, times)) need.set(m, (need.get(m) ?? 0) + qty);
  }
  return [...need].map(([id, n]) => ({ id, need: n, have: have[id] ?? 0 }));
}
