import { describe, expect, it } from 'vitest';
import { ARMOR_IDS, PRESETS } from './loadouts';
import { plan, type PlanTarget } from './plan';
import { KINDS, type Settings } from './types';
import researchJson from '../../research/cooking-loadouts.json?raw';

const s: Settings = {
  kind: 'neutral',
  mode: 'both',
  useSpecial: false,
  algo: 'balanced',
  maxHearts: 10,
  maxStamina: 10,
};
const t = (target: Omit<PlanTarget, 'have'> & { have?: number }): PlanTarget => ({ have: 0, ...target });
const used = (recipe: Record<string, number>, id: string) => recipe[id] ?? 0;

describe('plan', () => {
  it('stretches a threshold target: fewest effect ingredients per dish', () => {
    const { steps, status } = plan({ 'mighty-bananas': 8 }, s, {
      targets: [t({ kind: 'mighty', count: 3, minLevel: 1 })],
      armor: [],
    });
    expect(steps).toHaveLength(3);
    for (const step of steps) {
      expect(used(step.recipe, 'mighty-bananas')).toBe(1);
      expect(step.dish.meal.effect?.kind).toBe('mighty');
    }
    expect(status[0]).toEqual({ need: 3, planned: 3, skipped: null, shortfall: null });
  });

  it('meets the level, and reports when ingredients run out', () => {
    const { steps, status } = plan({ 'mighty-bananas': 8 }, s, {
      targets: [t({ kind: 'mighty', count: 3, minLevel: 3 })],
      armor: [],
    });
    expect(steps).toHaveLength(2);
    for (const step of steps) expect(step.dish.meal.effect?.potency).toBe(3);
    expect(status[0].shortfall).toEqual({ reason: 'ingredients' });
  });

  it('reports the best reachable level when the threshold is out of reach', () => {
    const { steps, status } = plan({ 'mighty-bananas': 2 }, s, {
      targets: [t({ kind: 'mighty', count: 1, minLevel: 3 })],
      armor: [],
    });
    expect(steps).toHaveLength(0);
    expect(status[0].shortfall).toEqual({ reason: 'threshold', best: 1 });
  });

  it('serves targets in priority order from a shared simulated inventory', () => {
    const targets = [t({ kind: 'mighty', count: 1, minLevel: 3 }), t({ kind: 'mighty', count: 4, minLevel: 1 })];
    const { steps, status } = plan({ 'mighty-bananas': 5 }, s, { targets, armor: [] });
    expect(steps[0].target).toBe(0);
    expect(status.map((x) => x.planned)).toEqual([1, 1]);
    const total = steps.reduce((n, step) => n + used(step.recipe, 'mighty-bananas'), 0);
    expect(total).toBeLessThanOrEqual(5);
  });

  it('subtracts dishes on hand and skips targets covered by armor', () => {
    const targets = [
      t({ kind: 'mighty', count: 3, have: 2, minLevel: 1 }),
      t({
        kind: 'spicy',
        count: 2,
        minLevel: 1,
        skipIf: [{ armor: ['snowquill-tunic', 'snowquill-trousers'], atLeast: 1, reason: 'Snowquill' }],
      }),
    ];
    const inv = { 'mighty-bananas': 4, 'spicy-pepper': 4 };
    const { status } = plan(inv, s, { targets, armor: ['snowquill-tunic'] });
    expect(status[0]).toMatchObject({ need: 1, planned: 1 });
    expect(status[1]).toMatchObject({ planned: 0, skipped: 'Snowquill', shortfall: null });
    expect(plan(inv, s, { targets, armor: [] }).status[1].planned).toBe(2);
  });

  it('uses single hearty ingredients when they meet the bonus-heart target', () => {
    const { steps } = plan({ 'hearty-durian': 2 }, s, {
      targets: [t({ kind: 'hearty', count: 2, minBonusHearts: 3 })],
      armor: [],
    });
    expect(steps.map((x) => x.recipe)).toEqual([{ 'hearty-durian': 1 }, { 'hearty-durian': 1 }]);
  });

  it("doesn't pad elixirs with monster parts a later target needs", () => {
    const targets = [t({ kind: 'fireproof', count: 2, minLevel: 1 }), t({ kind: 'hasty', count: 1, minLevel: 1 })];
    const { steps, status } = plan({ 'fireproof-lizard': 2, 'hot-footed-frog': 1, 'bokoblin-horn': 3 }, s, {
      targets,
      armor: [],
    });
    expect(status.map((x) => x.planned)).toEqual([2, 1]);
    for (const step of steps) expect(used(step.recipe, 'bokoblin-horn')).toBe(1);
  });

  it('cooks plain Hearts dishes from plain food first', () => {
    const { steps } = plan({ 'apple': 3, 'stamella-shroom': 2, 'endura-shroom': 1 }, s, {
      targets: [t({ kind: 'neutral', count: 1 })],
      armor: [],
    });
    expect(Object.keys(steps[0].recipe)).toEqual(['apple']);
  });

  it('honors the Meals/Elixirs mode', () => {
    const { steps, status } = plan(
      { 'mighty-bananas': 4 },
      { ...s, mode: 'elixirs' },
      { targets: [t({ kind: 'mighty', count: 1, minLevel: 1 })], armor: [] },
    );
    expect(steps).toHaveLength(0);
    expect(status[0].shortfall).toEqual({ reason: 'ingredients' });
  });
});

describe('presets', () => {
  const research = JSON.parse(researchJson) as {
    presets: { id: string; targets: { kind: string; count: number; minLevel?: number; minBonusHearts?: number }[] }[];
  };

  it('match research/cooking-loadouts.json', () => {
    const norm = (ts: { kind: string; count: number; minLevel?: number; minBonusHearts?: number }[]) =>
      ts
        .map(
          ({ kind, count, minLevel, minBonusHearts }) => `${kind}:${count}:${minLevel ?? ''}:${minBonusHearts ?? ''}`,
        )
        .sort();
    expect(PRESETS.map((p) => p.id)).toEqual(research.presets.map((p) => p.id));
    for (const p of PRESETS)
      expect(norm(p.targets)).toEqual(norm(research.presets.find((r) => r.id === p.id)!.targets));
  });

  it('use valid kinds and known armor', () => {
    for (const p of PRESETS)
      for (const target of p.targets) {
        expect(KINDS).toContain(target.kind);
        for (const c of target.skipIf ?? []) for (const id of c.armor) expect(ARMOR_IDS.has(id), id).toBe(true);
      }
  });
});
