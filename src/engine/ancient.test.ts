import { describe, expect, it } from 'vitest';
import { ANCIENT_PARTS, ANCIENT_RECIPES, ARROW, craftable, isArmorRecipe, requirements } from './ancient';
import { PIECE_BY_ID } from './armor';
import { BY_ID } from './data';
import researchJson from '../../research/ancient-lab.json?raw';

interface ResearchRecipe {
  item: string;
  name: string;
  quantity: number;
  kind: string;
  materials: { id: string; qty: number }[];
  rupees: number;
}
const research = JSON.parse(researchJson) as { recipes: ResearchRecipe[] };

describe('ancient lab data', () => {
  it('matches research/ancient-lab.json', () => {
    expect(ANCIENT_RECIPES).toHaveLength(research.recipes.length);
    ANCIENT_RECIPES.forEach((r, i) => {
      const x = research.recipes[i];
      expect(r.item).toBe(x.item);
      expect(r.name.replace('×', 'x')).toBe(x.name);
      expect(r.quantity).toBe(x.quantity);
      expect(r.kind).toBe(x.kind);
      expect(r.materials).toEqual(x.materials.map((m) => [m.id, m.qty]));
      expect(r.rupees).toBe(x.rupees);
    });
    expect(new Set(ANCIENT_RECIPES.map((r) => r.id)).size).toBe(ANCIENT_RECIPES.length);
  });

  it('knows every material', () => {
    for (const id of ANCIENT_PARTS) expect(BY_ID[id], id).toBeTruthy();
    for (const r of ANCIENT_RECIPES) for (const [id] of r.materials) expect(id === ARROW || !!BY_ID[id], id).toBe(true);
  });

  it('names armor by its armor piece id', () => {
    for (const r of ANCIENT_RECIPES.filter(isArmorRecipe)) expect(PIECE_BY_ID[r.item], r.item).toBeTruthy();
  });
});

describe('crafting', () => {
  const sword = ANCIENT_RECIPES.find((r) => r.id === 'ancient-short-sword')!;
  const arrows5 = ANCIENT_RECIPES.find((r) => r.id === 'ancient-arrow-x5')!;

  it('counts how many times a recipe can be crafted', () => {
    const inv = { 'ancient-spring': 31, 'ancient-shaft': 12, 'ancient-core': 9 };
    expect(craftable(sword, inv, { rupees: 5000, arrows: 0 })).toBe(2);
    expect(craftable(sword, inv, { rupees: 1999, arrows: 0 })).toBe(1);
    expect(craftable(sword, {}, { rupees: 5000, arrows: 0 })).toBe(0);
  });

  it('needs plain arrows for ancient arrows', () => {
    const inv = { 'ancient-spring': 10, 'ancient-shaft': 10 };
    expect(craftable(arrows5, inv, { rupees: 800, arrows: 4 })).toBe(0);
    expect(craftable(arrows5, inv, { rupees: 800, arrows: 10 })).toBe(2);
  });

  it('adds up a wish list, so shared parts show their trade-offs', () => {
    const inv = { 'ancient-spring': 20, 'ancient-shaft': 10, 'ancient-core': 2 };
    const wallet = { rupees: 1500, arrows: 5 };
    expect(craftable(sword, inv, wallet)).toBe(1);
    expect(craftable(arrows5, inv, wallet)).toBe(1);
    const need = Object.fromEntries(
      requirements({ 'ancient-short-sword': 1, 'ancient-arrow-x5': 1 }, inv, wallet).map((r) => [r.id, r]),
    );
    expect(need['ancient-spring']).toEqual({ id: 'ancient-spring', need: 20, have: 20 });
    expect(need['ancient-shaft']).toEqual({ id: 'ancient-shaft', need: 10, have: 10 });
    expect(need.rupees).toEqual({ id: 'rupees', need: 1400, have: 1500 });
    expect(need.arrow).toEqual({ id: 'arrow', need: 5, have: 5 });
  });
});
