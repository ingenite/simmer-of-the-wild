import type { Kind } from './types';

/** Hide a target when the user owns at least `atLeast` of these armor pieces. */
export interface SkipCondition {
  armor: string[];
  atLeast: number;
  reason: string;
}

export interface TargetSpec {
  kind: Kind;
  /** How many dishes to keep on hand. */
  count: number;
  /** Timed effects: the lowest acceptable level. */
  minLevel?: number;
  /** Hearty: the fewest acceptable bonus (yellow) hearts. */
  minBonusHearts?: number;
  note?: string;
  skipIf?: SkipCondition[];
}

export interface Preset {
  id: string;
  name: string;
  stage: string;
  /** Nothing can be carried in (Trial of the Sword, Eventide): eat these right before entering. */
  eatBeforeOnly?: boolean;
  /** In priority order: earlier targets get first pick of the ingredients. */
  targets: TargetSpec[];
}

/** Armor that can replace climate and shock food, as named by the presets' skip conditions. */
// prettier-ignore
export const ARMOR_SETS: { name: string; pieces: { id: string; slot: string }[] }[] = [
  { name: 'Snowquill', pieces: [{ id: 'snowquill-headdress', slot: 'Head' }, { id: 'snowquill-tunic', slot: 'Body' }, { id: 'snowquill-trousers', slot: 'Legs' }] },
  { name: 'Warm Doublet', pieces: [{ id: 'warm-doublet', slot: 'Body' }] },
  { name: 'Desert Voe', pieces: [{ id: 'desert-voe-headband', slot: 'Head' }, { id: 'desert-voe-spaulder', slot: 'Body' }, { id: 'desert-voe-trousers', slot: 'Legs' }] },
  { name: 'Flamebreaker', pieces: [{ id: 'flamebreaker-helm', slot: 'Head' }, { id: 'flamebreaker-armor', slot: 'Body' }, { id: 'flamebreaker-boots', slot: 'Legs' }] },
  { name: 'Rubber', pieces: [{ id: 'rubber-helm', slot: 'Head' }, { id: 'rubber-armor', slot: 'Body' }, { id: 'rubber-tights', slot: 'Legs' }] },
];

export const ARMOR_IDS = new Set(ARMOR_SETS.flatMap((s) => s.pieces.map((p) => p.id)));

/**
 * Preset loadouts, transcribed from research/cooking-loadouts.json (see research/cooking-loadouts.md
 * for sources). Counts are editorial defaults: no source gives per-stage quantities.
 */
// prettier-ignore
export const PRESETS: Preset[] = [
  {
    id: 'early-game',
    name: 'Early game',
    stage: 'Great Plateau to first Divine Beast; few heart containers, no environment armor yet',
    targets: [
      { kind: 'hearty', count: 5, minBonusHearts: 3, note: 'Cook hearty ingredients one at a time (full heal + bonus hearts), per GameFAQs posters.' },
      { kind: 'spicy', count: 2, minLevel: 1, note: 'Level 1 below 0C, level 2 below -10C (Zelda Wiki Temperature).', skipIf: [{ armor: ['snowquill-headdress', 'snowquill-tunic', 'snowquill-trousers'], atLeast: 1, reason: 'Snowquill gives cold resistance' }, { armor: ['warm-doublet'], atLeast: 1, reason: 'Warm Doublet gives cold resistance (level unverified)' }] },
      { kind: 'neutral', count: 5, note: 'Plain meat/fish/fruit dishes for top-ups; Gamerant ranks basic healing B tier.' },
      { kind: 'energizing', count: 2, note: 'Stamina refill for climbs and escapes while the wheel is small.' },
      { kind: 'chilly', count: 2, minLevel: 1, note: 'Gerudo Desert by day; south/west desert needs level 2.', skipIf: [{ armor: ['desert-voe-headband', 'desert-voe-spaulder', 'desert-voe-trousers'], atLeast: 1, reason: 'One Desert Voe piece covers level 1' }] },
      { kind: 'fireproof', count: 2, minLevel: 1, note: 'Death Mountain from Medingo Pool; Fireproof Lizard elixirs give level 1, Smotherwing Butterfly level 2 (guides).', skipIf: [{ armor: ['flamebreaker-helm', 'flamebreaker-armor', 'flamebreaker-boots'], atLeast: 1, reason: 'Flamebreaker gives Flame Guard' }] },
      { kind: 'sneaky', count: 1, minLevel: 1, note: 'Taming horses, hunting, catching fairies (Zelda Wiki Sneaky Elixir via search).' },
      { kind: 'hasty', count: 1, minLevel: 1, note: 'Travel; a GameFAQs poster recommends carrying speed elixirs.' },
      { kind: 'mighty', count: 1, minLevel: 2, note: 'For a tough enemy or a Blight.' },
      { kind: 'tough', count: 1, minLevel: 2 },
    ],
  },
  {
    id: 'mid-game',
    name: 'Mid game (Divine Beasts)',
    stage: 'Doing the Divine Beasts; buying or finding environment armor',
    targets: [
      { kind: 'hearty', count: 6, minBonusHearts: 4 },
      { kind: 'mighty', count: 3, minLevel: 3, note: 'Four Mighty Bananas reach level 3 (+50% attack) per GameFAQs, Gamerant and Gamer Guides.' },
      { kind: 'tough', count: 2, minLevel: 2 },
      { kind: 'enduring', count: 2, note: 'Gamerant prefers Enduring over Energizing.' },
      { kind: 'fireproof', count: 2, minLevel: 2, note: 'Level 2 needed past the Abandoned North Mine / Bridge of Eldin (Zelda Wiki).', skipIf: [{ armor: ['flamebreaker-helm', 'flamebreaker-armor', 'flamebreaker-boots'], atLeast: 2, reason: 'Two Flamebreaker pieces (assumed level 2)' }] },
      { kind: 'chilly', count: 2, minLevel: 2, note: 'Extremely Hot Zones in the south/west desert need level 2.', skipIf: [{ armor: ['desert-voe-headband', 'desert-voe-spaulder', 'desert-voe-trousers'], atLeast: 2, reason: 'Two Desert Voe pieces reach the level-2 cap' }] },
      { kind: 'spicy', count: 2, minLevel: 2, note: 'Below -10C (Hebra, Mount Lanayru, Gerudo Highlands peaks).', skipIf: [{ armor: ['snowquill-headdress', 'snowquill-tunic', 'snowquill-trousers'], atLeast: 2, reason: 'Two Snowquill pieces (assumed level 2)' }] },
      { kind: 'electro', count: 2, minLevel: 3, note: 'Level 3 nullifies Thunderblight’s shock damage (GameWith, Zelda Dungeon via search); Prima calls it optional. Naboris’s own attacks still hurt.', skipIf: [{ armor: ['rubber-helm', 'rubber-armor', 'rubber-tights'], atLeast: 3, reason: 'Full Rubber set = level 3' }] },
      { kind: 'energizing', count: 1 },
      { kind: 'sneaky', count: 1, minLevel: 2 },
      { kind: 'hasty', count: 1, minLevel: 2 },
    ],
  },
  {
    id: 'hyrule-castle',
    name: 'Hyrule Castle and Calamity Ganon',
    stage: 'Final dungeon; Guardians, Lynels, then Calamity Ganon',
    targets: [
      { kind: 'hearty', count: 8, minBonusHearts: 5, note: 'GameFAQs posters describe stockpiles of ~25 hearty dishes mixed with attack/defense food for hard fights.' },
      { kind: 'mighty', count: 3, minLevel: 3, note: 'Eat attack food before entering the Sanctum (CyberPost via search summary; page blocked).' },
      { kind: 'tough', count: 3, minLevel: 3 },
      { kind: 'enduring', count: 1 },
      { kind: 'spicy', count: 1, minLevel: 1, note: 'Top of Hyrule Castle is a Freezing Climate (Zelda Wiki).', skipIf: [{ armor: ['snowquill-headdress', 'snowquill-tunic', 'snowquill-trousers', 'warm-doublet'], atLeast: 1, reason: 'Cold-resistant armor owned' }] },
    ],
  },
  {
    id: 'endgame-master-mode',
    name: 'Endgame: Lynels, Master Mode, Divine Beast rematches',
    stage: 'Most hearts/stamina unlocked, environment armor owned; hunting Lynels or playing Master Mode',
    targets: [
      { kind: 'hearty', count: 10, minBonusHearts: 5, note: 'Master Mode guides stress far more healing items (RPG Site).' },
      { kind: 'mighty', count: 5, minLevel: 3, note: 'Prefer 30-minute versions (dragon horn shard / critical cook).' },
      { kind: 'tough', count: 5, minLevel: 3 },
      { kind: 'enduring', count: 2 },
      { kind: 'hasty', count: 1, minLevel: 3 },
      { kind: 'sneaky', count: 1, minLevel: 3, note: 'Sneak strikes / avoiding fights; no source ties it to Lynels.' },
      { kind: 'electro', count: 1, minLevel: 3, note: 'Electric Lynels / Thunderblight rematch.', skipIf: [{ armor: ['rubber-helm', 'rubber-armor', 'rubber-tights'], atLeast: 3, reason: 'Full Rubber set = level 3' }] },
    ],
  },
  {
    id: 'trial-of-the-sword',
    name: 'Trial of the Sword / Eventide (eat before entering)',
    stage: 'Master Trials DLC or Stranded on Eventide',
    eatBeforeOnly: true,
    targets: [
      { kind: 'hearty', count: 1, minBonusHearts: 20, note: 'Shacknews: overheal before entering; 25-30 hearts ideal. Five Big Hearty Radishes give +25 (Explopyro guide via search).' },
      { kind: 'tough', count: 1, minLevel: 3, note: 'Shacknews: eat a defense or attack meal before entering; Gamer Guides: a 30-minute buffed meal. Pick tough OR mighty: a new timed food effect is commonly said to replace the active one (not verified in the sources used here).' },
      { kind: 'enduring', count: 1, note: 'Extra stamina also carries in.' },
      { kind: 'mighty', count: 1, minLevel: 3, note: 'Alternative to tough (guides advise attack for Master Mode where enemies take long to kill).' },
    ],
  },
];

/** The first skip condition the owned armor satisfies, if any. */
export const skipReason = (t: Pick<TargetSpec, 'skipIf'>, armor: ReadonlySet<string>): string | null =>
  t.skipIf?.find((c) => c.armor.filter((id) => armor.has(id)).length >= c.atLeast)?.reason ?? null;
