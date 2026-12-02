import { describe, expect, it } from 'vitest';
import {
  ARMOR_DEFENSE,
  ARMOR_GROUPS,
  ARMOR_PIECES,
  materialsNeeded,
  upgradeCost,
  withhold,
  PIECE_BY_ID,
  SET_BONUSES,
} from './armor';
import { ITEM_BY_ID, OTHER_MATERIALS } from './data';
import { ARMOR_IDS } from './loadouts';
import researchJson from '../../research/armor-upgrades.json?raw';

interface ResearchPiece {
  id: string;
  name: string;
  set: string | null;
  slot: string;
  tiers: { tier: number; materials: { id: string; qty: number }[]; rupees: number }[];
  defense: { base: number; tiers: number[] } | null;
}
const research = JSON.parse(researchJson) as {
  pieces: ResearchPiece[];
  materialsNotInDataTs: Record<string, unknown>;
  setBonuses: { bonuses: { bonus: string; effect: string; sets: string[] }[] };
};
const setName = (s: string) => s.replace(/ Set.*$/, '');

describe('armor data', () => {
  it('matches research/armor-upgrades.json', () => {
    expect(ARMOR_PIECES.map((p) => p.id)).toEqual(research.pieces.map((p) => p.id));
    for (const r of research.pieces) {
      const p = PIECE_BY_ID[r.id];
      expect(p.name).toBe(r.name);
      expect(p.slot).toBe(r.slot);
      expect(p.set).toBe(r.set ? r.set.replace(/ Set.*$/, '') : null);
      expect(p.tiers).toEqual(r.tiers.map((t) => t.materials.map((m) => [m.id, m.qty])));
      for (const t of r.tiers) expect(t.rupees).toBe(0);
    }
  });

  it('tracks every material, as an ingredient or a non-cooking material', () => {
    const others = OTHER_MATERIALS.map((m) => m.id);
    for (const id of Object.keys(research.materialsNotInDataTs)) expect(others, id).toContain(id);
    for (const p of ARMOR_PIECES)
      for (const tier of p.tiers) for (const [id] of tier) expect(ITEM_BY_ID[id], id).toBeTruthy();
  });

  it('has the defense and set bonuses from research', () => {
    const defense = Object.fromEntries(
      research.pieces.filter((p) => p.defense).map((p) => [p.id, [p.defense!.base, ...p.defense!.tiers]]),
    );
    expect(ARMOR_DEFENSE).toEqual(defense);
    expect(SET_BONUSES).toEqual(
      research.setBonuses.bonuses.map((b) => ({ name: b.bonus, effect: b.effect, sets: b.sets.map(setName) })),
    );
    const sets = new Set(ARMOR_PIECES.map((p) => p.set));
    for (const b of SET_BONUSES) for (const s of b.sets) expect(sets.has(s), s).toBe(true);
  });

  it('covers the cooking plan armor that can be upgraded', () => {
    for (const id of ARMOR_IDS) if (id !== 'warm-doublet') expect(PIECE_BY_ID[id], id).toBeTruthy();
    expect(ARMOR_GROUPS.flatMap((g) => g.pieces)).toHaveLength(ARMOR_PIECES.length);
  });
});

describe('armor hold', () => {
  const helm = PIECE_BY_ID['flamebreaker-helm'];

  it('sums the tiers above the current level, up to the goal', () => {
    expect(upgradeCost(helm, 0, 4)).toEqual([
      ['fireproof-lizard', 4],
      ['moblin-horn', 2],
      ['moblin-fang', 4],
      ['smotherwing-butterfly', 8],
      ['moblin-guts', 3],
      ['hinox-guts', 2],
    ]);
    expect(upgradeCost(helm, 1, 2)).toEqual([
      ['fireproof-lizard', 3],
      ['moblin-fang', 4],
    ]);
    expect(upgradeCost(helm, 4, 4)).toEqual([]);
    expect(upgradeCost(helm, 2, 1)).toEqual([]);
  });

  it('adds up needs across pieces and remembers which piece needs what', () => {
    const needs = materialsNeeded({
      'flamebreaker-helm': { level: 0, goal: 2 },
      'flamebreaker-armor': { level: 1, goal: 2 },
      'warm-doublet': { level: 0, goal: 0 },
    });
    const lizard = needs.find((n) => n.id === 'fireproof-lizard');
    expect(lizard).toEqual({
      id: 'fireproof-lizard',
      qty: 7,
      for: [
        { piece: 'flamebreaker-helm', qty: 4 },
        { piece: 'flamebreaker-armor', qty: 3 },
      ],
    });
  });

  it('holds back up to the amount needed and leaves the rest to cook', () => {
    const needs = materialsNeeded({ 'flamebreaker-helm': { level: 0, goal: 2 } });
    const { available, held } = withhold({ 'fireproof-lizard': 6, 'moblin-horn': 1, 'apple': 3 }, needs);
    expect(held).toEqual({ 'fireproof-lizard': 4, 'moblin-horn': 1 });
    expect(available).toEqual({ 'fireproof-lizard': 2, 'apple': 3 });
  });
});
