import type { Category, Group, Ingredient, Item, Kind, OtherMaterial } from './types';

/*
 * Breath of the Wild ingredient table.
 * Values follow the game's cooking formulas (hearts in quarters, durations in seconds).
 * Entries are listed weakest → strongest within each family; that order becomes `rank`.
 */

type Def = Omit<Ingredient, 'rank' | 'id' | 'group'> & { group?: Group };

const slug = (name: string) =>
  name
    .toLowerCase()
    .replace(/'/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const base = (name: string, emoji: string, category: Category, kind: Kind, hearts: number): Def => ({
  name,
  emoji,
  category,
  kind,
  hearts,
  heartsNext: hearts,
  points: 0,
  duration: 30,
  durationNext: 30,
  critical: false,
  value: 1,
});

/** Plain food: hearts, +30s per copy. */
const food = (name: string, emoji: string, q: number) => base(name, emoji, 'food', 'neutral', q);

/** Food whose first copy adds more duration than the rest. */
const filler = (name: string, emoji: string, q: number, first: number): Def => ({
  ...base(name, emoji, 'food', 'neutral', q),
  duration: first,
});

/** Spice: needs real food alongside it. */
const spice = (name: string, emoji: string, q: number, first: number): Def => ({
  ...base(name, emoji, 'spice', 'neutral', q),
  duration: first,
});

const effect =
  (kind: Kind, seconds: number) =>
  (name: string, emoji: string, q: number, points: number, category: Category = 'food'): Def => ({
    ...base(name, emoji, category, kind, q),
    points,
    duration: seconds,
    durationNext: seconds,
  });

const hearty = (name: string, emoji: string, q: number, bonus: number, category: Category = 'food') => ({
  ...base(name, emoji, category, 'hearty', q),
  points: bonus,
});
const energizing = (name: string, emoji: string, q: number, fifths: number, category: Category = 'food') => ({
  ...base(name, emoji, category, 'energizing', q),
  points: fifths,
});
const enduring = (name: string, emoji: string, q: number, quarters: number, category: Category = 'food') => ({
  ...base(name, emoji, category, 'enduring', q),
  points: quarters,
});

const spicy = effect('spicy', 150);
const chilly = effect('chilly', 150);
const electro = effect('electro', 150);
const fireproof = effect('fireproof', 150);
const hasty = effect('hasty', 60);
const sneaky = effect('sneaky', 120);
const mighty = effect('mighty', 50);
const tough = effect('tough', 50);

const monster = (name: string, family: 'horn' | 'fang' | 'guts', value: number, emoji?: string): Def => {
  const seconds = family === 'horn' ? 70 : family === 'fang' ? 110 : 190;
  return {
    ...base(name, emoji ?? (family === 'guts' ? '🫀' : family === 'horn' ? '🦴' : '🦷'), 'monster', 'neutral', 0),
    duration: seconds,
    durationNext: seconds,
    value,
    family,
    group: 'monster',
  };
};

const dragon = (
  name: string,
  family: 'scale' | 'claw' | 'dragonFang' | 'dragonHorn',
  q: number,
  first: number,
  value: number,
): Def => ({
  ...base(name, '🐉', 'dragon', 'neutral', q),
  heartsNext: 0,
  duration: first,
  durationNext: 30,
  critical: true,
  value,
  family,
  group: 'special',
});

const C = 'critter' as const;

const defs: Def[] = [
  // Plain food
  food('Apple', '🍎', 4),
  food('Wildberry', '🫐', 4),
  food('Hylian Shroom', '🍄', 4),
  food('Palm Fruit', '🥥', 8),
  food('Hyrule Herb', '🌿', 8),
  food('Hyrule Bass', '🐟', 8),
  food('Sanke Carp', '🐠', 8),
  food('Raw Meat', '🥩', 8),
  food('Raw Bird Drumstick', '🍗', 8),
  food('Raw Bird Thigh', '🍗', 12),
  food('Raw Prime Meat', '🥩', 12),
  food('Raw Gourmet Meat', '🥩', 24),
  food('Raw Whole Bird', '🐔', 24),
  // Fillers and spices (diminishing duration)
  filler('Chickaloo Tree Nut', '🌰', 4, 40),
  filler('Acorn', '🌰', 4, 50),
  spice('Rock Salt', '🧂', 0, 60),
  spice('Hylian Rice', '🍚', 8, 60),
  spice('Tabantha Wheat', '🌾', 8, 60),
  spice('Cane Sugar', '🍬', 0, 80),
  spice('Goat Butter', '🧈', 0, 80),
  filler('Fresh Milk', '🥛', 4, 80),
  spice('Goron Spice', '🌶️', 0, 90),
  filler('Bird Egg', '🥚', 8, 90),
  // Hearty
  hearty('Hearty Truffle', '🍄', 16, 1),
  hearty('Hearty Bass', '🐟', 16, 2),
  hearty('Hearty Radish', '🥕', 20, 3),
  hearty('Hearty Blueshell Snail', '🐌', 24, 3),
  hearty('Hearty Durian', '🍈', 24, 4),
  hearty('Big Hearty Truffle', '🍄', 24, 4),
  hearty('Hearty Salmon', '🐟', 32, 4),
  hearty('Hearty Lizard', '🦎', 32, 4, C),
  hearty('Big Hearty Radish', '🥕', 32, 5),
  // Energizing
  energizing('Stamella Shroom', '🍄', 4, 7),
  energizing('Restless Cricket', '🦗', 0, 7, C),
  energizing('Courser Bee Honey', '🍯', 16, 14),
  energizing('Bright-Eyed Crab', '🦀', 8, 14),
  energizing('Staminoka Bass', '🐟', 8, 28),
  energizing('Energetic Rhino Beetle', '🪲', 0, 42, C),
  // Enduring
  enduring('Endura Shroom', '🍄', 8, 2),
  enduring('Tireless Frog', '🐸', 16, 4, C),
  enduring('Endura Carrot', '🥕', 16, 8),
  // Spicy (cold resistance)
  spicy('Spicy Pepper', '🌶️', 4, 1),
  spicy('Warm Safflina', '🌺', 0, 1),
  spicy('Summerwing Butterfly', '🦋', 0, 1, C),
  spicy('Sunshroom', '🍄', 4, 2),
  spicy('Warm Darner', '🪰', 0, 2, C),
  spicy('Sizzlefin Trout', '🐟', 8, 3),
  // Chilly (heat resistance)
  chilly('Hydromelon', '🍉', 4, 1),
  chilly('Cool Safflina', '🌸', 0, 1),
  chilly('Winterwing Butterfly', '🦋', 0, 1, C),
  chilly('Chillshroom', '🍄', 4, 2),
  chilly('Cold Darner', '🪰', 0, 2, C),
  chilly('Chillfin Trout', '🐟', 8, 3),
  // Electro (shock resistance)
  electro('Voltfruit', '🍋', 4, 1),
  electro('Electric Safflina', '🌼', 0, 1),
  electro('Thunderwing Butterfly', '🦋', 0, 1, C),
  electro('Zapshroom', '🍄', 4, 2),
  electro('Electric Darner', '🪰', 0, 2, C),
  electro('Voltfin Trout', '🐟', 8, 3),
  // Fireproof
  fireproof('Fireproof Lizard', '🦎', 0, 1, C),
  fireproof('Smotherwing Butterfly', '🦋', 0, 2, C),
  // Hasty
  hasty('Rushroom', '🍄', 4, 1),
  hasty('Swift Carrot', '🥕', 4, 1),
  hasty('Hightail Lizard', '🦎', 0, 1, C),
  hasty('Fleet-Lotus Seeds', '🪷', 4, 2),
  hasty('Swift Violet', '💜', 0, 2),
  hasty('Hot-Footed Frog', '🐸', 0, 2, C),
  // Sneaky
  sneaky('Blue Nightshade', '🪻', 0, 1),
  sneaky('Sneaky River Snail', '🐌', 8, 1),
  sneaky('Sunset Firefly', '✨', 0, 1, C),
  sneaky('Silent Shroom', '🍄', 4, 2),
  sneaky('Stealthfin Trout', '🐟', 8, 2),
  sneaky('Silent Princess', '🌷', 8, 3),
  // Mighty
  mighty('Mighty Thistle', '🌱', 0, 1),
  mighty('Bladed Rhino Beetle', '🪲', 0, 1, C),
  mighty('Mighty Bananas', '🍌', 4, 2),
  mighty('Razorshroom', '🍄', 4, 2),
  mighty('Mighty Carp', '🐟', 8, 2),
  mighty('Razorclaw Crab', '🦀', 8, 2),
  mighty('Mighty Porgy', '🐡', 8, 3),
  // Tough
  tough('Armoranth', '🌾', 0, 1),
  tough('Rugged Rhino Beetle', '🪲', 0, 1, C),
  tough('Fortified Pumpkin', '🎃', 4, 2),
  tough('Ironshroom', '🍄', 4, 2),
  tough('Armored Carp', '🐟', 8, 2),
  tough('Ironshell Crab', '🦀', 8, 2),
  tough('Armored Porgy', '🐡', 8, 3),
  // Special
  {
    ...base('Fairy', '🧚', 'fairy', 'neutral', 40),
    group: 'special',
  },
  {
    ...base('Star Fragment', '⭐', 'dragon', 'neutral', 0),
    critical: true,
    family: 'star',
    group: 'special',
  },
  // Monster parts — horns (+70s)
  monster('Octo Balloon', 'horn', 1),
  monster('Keese Wing', 'horn', 1),
  monster('Chuchu Jelly', 'horn', 1),
  monster('Octorok Tentacle', 'horn', 3),
  monster('Bokoblin Horn', 'horn', 4),
  monster('Moblin Horn', 'horn', 6),
  monster('Hinox Toenail', 'horn', 7),
  monster('Lizalfos Horn', 'horn', 8),
  monster('Lynel Horn', 'horn', 1),
  monster('Ancient Screw', 'horn', 1, '🔩'),
  monster('Ancient Spring', 'horn', 1, '🌀'),
  // Monster parts — fangs (+110s)
  monster('Bokoblin Fang', 'fang', 2),
  monster('Electric Keese Wing', 'fang', 2),
  monster('Fire Keese Wing', 'fang', 2),
  monster('Ice Keese Wing', 'fang', 2),
  monster('Octorok Eyeball', 'fang', 3),
  monster('Moblin Fang', 'fang', 4),
  monster('Lizalfos Talon', 'fang', 5),
  monster('White Chuchu Jelly', 'fang', 1),
  monster('Red Chuchu Jelly', 'fang', 1),
  monster('Yellow Chuchu Jelly', 'fang', 1),
  monster('Hinox Tooth', 'fang', 8),
  monster('Lynel Hoof', 'fang', 10),
  monster('Molduga Fin', 'fang', 12),
  monster('Ancient Gear', 'fang', 1, '⚙️'),
  monster('Ancient Shaft', 'fang', 1, '🪛'),
  // Monster parts — guts (+190s)
  monster('Bokoblin Guts', 'guts', 1),
  monster('Moblin Guts', 'guts', 1),
  monster('Hinox Guts', 'guts', 1),
  monster('Lynel Guts', 'guts', 1),
  monster('Molduga Guts', 'guts', 1),
  monster('Keese Eyeball', 'guts', 1),
  monster('Lizalfos Tail', 'guts', 6),
  monster('Icy Lizalfos Tail', 'guts', 1),
  monster('Red Lizalfos Tail', 'guts', 1),
  monster('Yellow Lizalfos Tail', 'guts', 1),
  monster('Ancient Core', 'guts', 1, '🔷'),
  monster('Giant Ancient Core', 'guts', 1, '🔮'),
  // Dragon parts
  ...(['Dinraal', 'Naydra', 'Farosh'] as const).map((d) => dragon(`${d}'s Scale`, 'scale', 5, 90, 16)),
  ...(['Dinraal', 'Naydra', 'Farosh'] as const).map((d) => dragon(`${d}'s Claw`, 'claw', 8, 210, 18)),
  ...(['Dinraal', 'Naydra', 'Farosh'] as const).map((d) => dragon(`Shard of ${d}'s Fang`, 'dragonFang', 10, 630, 20)),
  ...(['Dinraal', 'Naydra', 'Farosh'] as const).map((d) => dragon(`Shard of ${d}'s Horn`, 'dragonHorn', 15, 1800, 26)),
];

export const INGREDIENTS: Ingredient[] = defs.map((d, rank) => ({
  ...d,
  id: slug(d.name),
  rank,
  group: d.group ?? (d.kind === 'neutral' ? 'none' : d.kind),
}));

export const BY_ID: Record<string, Ingredient> = Object.fromEntries(INGREDIENTS.map((i) => [i.id, i]));

/**
 * Materials tracked for armor upgrades and crafting that the optimizer never cooks: ores and wood aren't edible,
 * and Monster Extract's random effects aren't modelled.
 */
export const OTHER_MATERIALS: OtherMaterial[] = [
  { id: 'monster-extract', name: 'Monster Extract', emoji: '🧪', note: 'random effects · not used in recipes' },
  { id: 'flint', name: 'Flint', emoji: '🪨', note: 'ore' },
  { id: 'amber', name: 'Amber', emoji: '🟠', note: 'ore' },
  { id: 'opal', name: 'Opal', emoji: '🫧', note: 'ore' },
  { id: 'luminous-stone', name: 'Luminous Stone', emoji: '💠', note: 'ore' },
  { id: 'topaz', name: 'Topaz', emoji: '🟡', note: 'ore' },
  { id: 'ruby', name: 'Ruby', emoji: '🔴', note: 'ore' },
  { id: 'sapphire', name: 'Sapphire', emoji: '🔵', note: 'ore' },
  { id: 'diamond', name: 'Diamond', emoji: '💎', note: 'ore' },
  { id: 'wood', name: 'Wood', emoji: '🪵', note: 'bundle' },
];

/** Every inventory item: cooking ingredients plus OTHER_MATERIALS. */
export const ITEM_BY_ID: Record<string, Item> = {
  ...BY_ID,
  ...Object.fromEntries(OTHER_MATERIALS.map((m) => [m.id, m])),
};

export const isIngredient = (item: Item): item is Ingredient => 'category' in item;

/**
 * The order the in-game "Sort" button arranges the Materials pouch (Breath of the Wild), from the decompiled
 * comparator (zeldaret/botw `compareMaterial`): first by category, in the order of the comments below (the first
 * matching cook tag wins, so Rock Salt, Monster Extract, the Star Fragment and dragon parts sort as spices), then by
 * raw hearts restored, most first, then by the actor's `sortKey` (leoetlino/botw ActorMeta).
 */
// prettier-ignore
const GAME_ORDER_NAMES = [
  // Fruit
  'Hearty Durian', 'Palm Fruit', 'Apple', 'Wildberry', 'Hydromelon', 'Spicy Pepper', 'Voltfruit', 'Fleet-Lotus Seeds',
  'Mighty Bananas',
  // Mushrooms
  'Big Hearty Truffle', 'Hearty Truffle', 'Endura Shroom', 'Hylian Shroom', 'Stamella Shroom', 'Chillshroom',
  'Sunshroom', 'Zapshroom', 'Rushroom', 'Razorshroom', 'Ironshroom', 'Silent Shroom',
  // Plants
  'Big Hearty Radish', 'Hearty Radish', 'Endura Carrot', 'Hyrule Herb', 'Swift Carrot', 'Fortified Pumpkin',
  'Cool Safflina', 'Warm Safflina', 'Electric Safflina', 'Swift Violet', 'Mighty Thistle', 'Armoranth',
  'Blue Nightshade', 'Silent Princess',
  // Meat
  'Raw Gourmet Meat', 'Raw Whole Bird', 'Raw Prime Meat', 'Raw Bird Thigh', 'Raw Meat', 'Raw Bird Drumstick',
  // Spices (then by raw HP: Fresh Milk 2 > Acorn 1), Monster Extract, Star Fragment, dragon parts
  'Courser Bee Honey', 'Hylian Rice', 'Bird Egg', 'Tabantha Wheat', 'Fresh Milk', 'Acorn', 'Chickaloo Tree Nut',
  'Cane Sugar', 'Goat Butter', 'Goron Spice', 'Rock Salt', 'Monster Extract', 'Star Fragment', "Dinraal's Scale",
  "Dinraal's Claw", "Shard of Dinraal's Fang", "Shard of Dinraal's Horn", "Naydra's Scale", "Naydra's Claw",
  "Shard of Naydra's Fang", "Shard of Naydra's Horn", "Farosh's Scale", "Farosh's Claw", "Shard of Farosh's Fang",
  "Shard of Farosh's Horn",
  // Fish, snails, crabs
  'Hearty Salmon', 'Hearty Blueshell Snail', 'Hearty Bass', 'Hyrule Bass', 'Staminoka Bass', 'Chillfin Trout',
  'Sizzlefin Trout', 'Voltfin Trout', 'Stealthfin Trout', 'Mighty Carp', 'Armored Carp', 'Sanke Carp', 'Mighty Porgy',
  'Armored Porgy', 'Sneaky River Snail', 'Razorclaw Crab', 'Ironshell Crab', 'Bright-Eyed Crab',
  // Fairy
  'Fairy',
  // Critters
  'Winterwing Butterfly', 'Summerwing Butterfly', 'Thunderwing Butterfly', 'Smotherwing Butterfly', 'Cold Darner',
  'Warm Darner', 'Electric Darner', 'Restless Cricket', 'Bladed Rhino Beetle', 'Rugged Rhino Beetle',
  'Energetic Rhino Beetle', 'Sunset Firefly', 'Hot-Footed Frog', 'Tireless Frog', 'Hightail Lizard', 'Hearty Lizard',
  'Fireproof Lizard',
  // Ores
  'Flint', 'Amber', 'Opal', 'Luminous Stone', 'Topaz', 'Ruby', 'Sapphire', 'Diamond',
  // Monster parts
  'Bokoblin Horn', 'Bokoblin Fang', 'Bokoblin Guts', 'Moblin Horn', 'Moblin Fang', 'Moblin Guts', 'Lizalfos Horn',
  'Lizalfos Talon', 'Lizalfos Tail', 'Icy Lizalfos Tail', 'Red Lizalfos Tail', 'Yellow Lizalfos Tail', 'Lynel Horn',
  'Lynel Hoof', 'Lynel Guts', 'Chuchu Jelly', 'White Chuchu Jelly', 'Red Chuchu Jelly', 'Yellow Chuchu Jelly',
  'Keese Wing', 'Ice Keese Wing', 'Fire Keese Wing', 'Electric Keese Wing', 'Keese Eyeball', 'Octorok Tentacle',
  'Octorok Eyeball', 'Octo Balloon', 'Molduga Fin', 'Molduga Guts', 'Hinox Toenail', 'Hinox Tooth', 'Hinox Guts',
  'Ancient Screw', 'Ancient Spring', 'Ancient Gear', 'Ancient Shaft', 'Ancient Core', 'Giant Ancient Core',
  // Wood
  'Wood',
];

export const GAME_ORDER: Item[] = GAME_ORDER_NAMES.map((name) => {
  const item = ITEM_BY_ID[slug(name)];
  if (!item) throw new Error(`GAME_ORDER: unknown item ${name}`);
  return item;
});

const GAME_RANK: Record<string, number> = Object.fromEntries(GAME_ORDER.map((item, i) => [item.id, i]));

/** Compares item ids by the in-game sort order. */
export const byGameOrder = (a: string, b: string) => (GAME_RANK[a] ?? Infinity) - (GAME_RANK[b] ?? Infinity);

export const GROUPS: { id: Group; label: string; description?: string }[] = [
  { id: 'none', label: 'No effect', description: 'Hearts & filler' },
  { id: 'hearty', label: 'Hearty', description: 'Bonus hearts' },
  { id: 'energizing', label: 'Energizing', description: 'Restore stamina' },
  { id: 'enduring', label: 'Enduring', description: 'Bonus stamina' },
  { id: 'spicy', label: 'Spicy', description: 'Cold resistance' },
  { id: 'chilly', label: 'Chilly', description: 'Heat resistance' },
  { id: 'electro', label: 'Electro', description: 'Shock resistance' },
  { id: 'fireproof', label: 'Fireproof', description: 'Flame guard' },
  { id: 'hasty', label: 'Hasty', description: 'Movement speed' },
  { id: 'sneaky', label: 'Sneaky', description: 'Stealth' },
  { id: 'mighty', label: 'Mighty', description: 'Attack up' },
  { id: 'tough', label: 'Tough', description: 'Defense up' },
  { id: 'monster', label: 'Monster parts', description: 'For elixirs' },
  { id: 'special', label: 'Special', description: 'Fairies, stars, dragon parts' },
];
