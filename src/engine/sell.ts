import { cook } from './cook';
import { BY_ID, byGameOrder } from './data';
import { plan, type PlanInput } from './plan';
import { PRICES } from './prices';
import type { Ingredient, Inventory, Recipe, Settings } from './types';

/*
 * Sale price of a cooked dish (CookingMgr::cookCalcItemPrice in the decompiled game, see
 * research/sell-prices.md): the ingredients' selling prices times a multiplier for the number of
 * ingredients, truncated, rounded up to a multiple of 10, capped at the ingredients' buying
 * prices, and at least 2. Effects, potency and critical cooks don't matter.
 */

/** num_material_multiplier from the game's CookData, as float32 like the game uses them. */
const MULTIPLIERS = [1.5, 1.8, 2.1, 2.4, 2.8].map(Math.fround);

/** Fairy Tonic, Dubious Food and Rock-Hard Food always sell for this. */
export const JUNK_PRICE = 2;

/** Dragon parts and Star Fragments (actor tag CookLowPrice) count as 1 rupee in a dish. */
const lowPrice = (i: Ingredient) => i.category === 'dragon';

export const sellPrice = (id: string) => PRICES[id]?.[0] ?? 0;

/** Price from the summed selling and buying prices of `n` ingredient copies. */
function formula(n: number, sell: number, buy: number): number {
  let p = Math.trunc(Math.fround(MULTIPLIERS[n - 1] * sell));
  if (p >= 1 && p % 10 !== 0) p += 10 - (p % 10);
  return Math.max(Math.min(p, buy), JUNK_PRICE);
}

/** What the dish cooked from `recipe` sells for (0 for an empty pot). */
export function dishPrice(recipe: Recipe): number {
  const dish = cook(recipe);
  if (dish.type === 'empty') return 0;
  if (dish.type === 'dubious' || dish.type === 'tonic') return JUNK_PRICE;
  let n = 0;
  let sell = 0;
  let buy = 0;
  for (const [id, count] of Object.entries(recipe)) {
    if (count <= 0) continue;
    const [s, b] = lowPrice(BY_ID[id]) ? [1, 1] : (PRICES[id] ?? [0, 0]);
    n += count;
    sell += s * count;
    buy += b * count;
  }
  return formula(n, sell, buy);
}

export interface SellInput {
  /** Ingredient ids never to sell. */
  keep: string[];
  /** Hold back what this cooking plan would use, or null to sell it too. */
  plan: PlanInput | null;
}

export interface SellDish {
  recipe: Recipe;
  type: 'meal' | 'elixir';
  /** Rupees for one dish. */
  price: number;
  /** What its ingredients would sell for uncooked. */
  raw: number;
  /** How many identical dishes to cook. */
  times: number;
}

export interface SellOutcome {
  /** Dishes to cook and sell, most valuable first. */
  dishes: SellDish[];
  /** Ingredients to sell uncooked: dragon parts and stars (worth 1 in a dish) and whatever no valid pot can take. */
  raw: { id: string; n: number; price: number }[];
  /** Ingredients held back for the cooking plan. */
  reserved: Inventory;
  /** Rupees from all of the above. */
  total: number;
  /** Rupees for selling every one of those ingredients uncooked. */
  rawTotal: number;
  ms: number;
}

/*
 * Packing ingredients into pots.
 *
 * Without rounding, a pot is worth multiplier(n) × the sum of its selling prices, and the multiplier
 * grows with n, so the most rupees come from cooking as many ingredients as possible in full pots of
 * 5. What limits that is validity: a meal needs at least one food (spices and fairies can't cook
 * alone), and an elixir needs at least one critter and one monster part (anything else is dubious).
 * So each pot needs its "anchors", and when anchors run out the cheapest leftovers are sold raw.
 * A local search then swaps ingredients between pots to collect more of the round-up to 10 and to
 * dodge the buying-price cap on cheap dishes.
 */

type Slot = 'food' | 'filler' | 'critter' | 'monster';

interface Unit {
  id: string;
  slot: Slot;
  sell: number;
  buy: number;
}

interface PoolSpec {
  type: 'meal' | 'elixir';
  /** Slots every pot needs at least one of. */
  anchors: Slot[];
}

const MEAL: PoolSpec = { type: 'meal', anchors: ['food'] };
const ELIXIR: PoolSpec = { type: 'elixir', anchors: ['critter', 'monster'] };

function slotOf(i: Ingredient): Slot | null {
  switch (i.category) {
    case 'food':
      return 'food';
    case 'spice':
    case 'fairy':
      return 'filler';
    case 'critter':
      return 'critter';
    case 'monster':
      return 'monster';
    default:
      return null;
  }
}

const potPrice = (pot: Unit[]) =>
  formula(
    pot.length,
    pot.reduce((a, u) => a + u.sell, 0),
    pot.reduce((a, u) => a + u.buy, 0),
  );
const valid = (pot: Unit[], spec: PoolSpec) => spec.anchors.every((s) => pot.some((u) => u.slot === s));
const byValueDesc = (a: Unit, b: Unit) => b.sell - a.sell || a.id.localeCompare(b.id);

/** Splits a pool into the units to cook and the units to sell raw. */
function chooseCooked(units: Unit[], spec: PoolSpec): { cooked: Unit[]; raw: Unit[] } {
  const anchors = spec.anchors.map((s) => units.filter((u) => u.slot === s));
  const pots = Math.min(...anchors.map((a) => a.length));
  if (pots === 0) return { cooked: [], raw: units };
  if (units.length <= pots * 5) return { cooked: units, raw: [] };
  // More than fits: every pot is full. The scarcest anchor sets the pot count; keep all of it,
  // one of each other anchor per pot, and fill the rest with the most valuable units.
  const scarce = spec.anchors[anchors.findIndex((a) => a.length === pots)];
  const sorted = [...units].sort(byValueDesc);
  const cooked: Unit[] = [];
  const left: Unit[] = [];
  const need = new Map(spec.anchors.map((s) => [s, s === scarce ? Infinity : pots]));
  for (const u of sorted) {
    const n = need.get(u.slot) ?? 0;
    if (n > 0) {
      cooked.push(u);
      need.set(u.slot, n - 1);
    } else left.push(u);
  }
  const room = pots * 5 - cooked.length;
  return { cooked: [...cooked, ...left.slice(0, room)], raw: left.slice(room) };
}

/** Pot sizes for `n` units: full pots, then the remainder, which must still fit every anchor. */
function sizes(n: number, spec: PoolSpec): number[] {
  const out = Array<number>(Math.ceil(n / 5)).fill(5);
  const r = n - 5 * (out.length - 1);
  out[out.length - 1] = r;
  if (r < spec.anchors.length && out.length > 1) {
    out[out.length - 2] -= spec.anchors.length - r;
    out[out.length - 1] = spec.anchors.length;
  }
  return out;
}

/** Packs `units` into valid pots; units that are worth more uncooked come back in `raw`. */
function pack(units: Unit[], spec: PoolSpec, raw: Unit[]): { pots: Unit[][]; raw: Unit[] } {
  if (units.length === 0) return { pots: [], raw };
  const caps = sizes(units.length, spec);
  const pots: Unit[][] = caps.map(() => []);
  // The smallest pot has the lowest multiplier, so it takes the cheapest units.
  const asc = [...units].sort((a, b) => -byValueDesc(a, b));
  const last = pots.length - 1;
  for (const s of spec.anchors)
    pots[last].push(
      asc.splice(
        asc.findIndex((u) => u.slot === s),
        1,
      )[0],
    );
  while (pots[last].length < caps[last]) {
    // Keep enough anchors for the other pots.
    const i = asc.findIndex(
      (u) => !spec.anchors.includes(u.slot) || asc.filter((v) => v.slot === u.slot).length > last,
    );
    pots[last].push(asc.splice(i, 1)[0]);
  }
  // Fill the full pots from the most valuable down, so identical pots come out together. Pointers
  // keep this linear: big stashes have tens of thousands of units.
  const desc = asc.reverse();
  const used = new Uint8Array(desc.length);
  const lists = new Map(spec.anchors.map((s) => [s, desc.flatMap((u, k) => (u.slot === s ? [k] : []))]));
  const next = new Map(spec.anchors.map((s) => [s, 0]));
  const count = new Map(spec.anchors.map((s) => [s, lists.get(s)!.length]));
  let g = 0;
  for (let p = 0; p < last; p++) {
    const later = last - p - 1;
    for (const s of spec.anchors) {
      const list = lists.get(s)!;
      let k = next.get(s)!;
      while (used[list[k]]) k++;
      used[list[k]] = 1;
      pots[p].push(desc[list[k]]);
      next.set(s, k + 1);
      count.set(s, count.get(s)! - 1);
    }
    while (pots[p].length < caps[p]) {
      // Anchors that later pots need are skipped; once reserved they stay reserved.
      while (used[g] || (count.has(desc[g].slot) && count.get(desc[g].slot)! <= later)) g++;
      used[g] = 1;
      const u = desc[g];
      if (count.has(u.slot)) count.set(u.slot, count.get(u.slot)! - 1);
      pots[p].push(u);
    }
  }
  // Rounding and cap gains are small, and they live in the cheap pots: search only those.
  const order = pots.map((pot, k) => [potPrice(pot), k] as const).sort((a, b) => a[0] - b[0]);
  const active = order.slice(0, ACTIVE_POTS).map(([, k]) => pots[k]);
  const fixed = order.slice(ACTIVE_POTS).map(([, k]) => pots[k]);
  const sold = improve(active, spec, [...raw]);
  return { pots: [...fixed, ...active].filter((p) => p.length > 0), raw: sold };
}

/** How many of the cheapest pots the local search works on. */
const ACTIVE_POTS = 200;

/** Best a unit can do outside a pot: sold raw, or cooked alone when that pays more. */
const aloneValue = (u: Unit, spec: PoolSpec) => (valid([u], spec) ? Math.max(potPrice([u]), u.sell) : u.sell);

/** A pot's worth: cooked if valid, or each unit on its own (`scatter`) if that's worth more. */
function settle(pot: Unit[], spec: PoolSpec): { value: number; scatter: boolean } {
  const scatter = pot.reduce((sum, u) => sum + aloneValue(u, spec), 0);
  const cooked = pot.length > 0 && valid(pot, spec) ? potPrice(pot) : -Infinity;
  return cooked >= scatter ? { value: cooked, scatter: false } : { value: scatter, scatter: true };
}

/** Sends units out of their pot: single-ingredient dishes are added to `pots`; the rest are returned to sell raw. */
function scatterOut(units: Unit[], spec: PoolSpec, pots: Unit[][], prices: number[]): Unit[] {
  const raw: Unit[] = [];
  for (const u of units) {
    if (valid([u], spec) && potPrice([u]) > u.sell) {
      pots.push([u]);
      prices.push(potPrice([u]));
    } else raw.push(u);
  }
  return raw;
}

/**
 * Local search, repeated while the total rises: take units out of a pot (to sell raw or cook
 * alone), move a unit into a pot with room, swap units between pots, and swap a pot's unit with one
 * being sold raw. `ejected` starts as the units already headed for raw sale. Rounding up to
 * 10 and the buying-price cap make these pay: one cheap ingredient alone rounds up to 10, so it can
 * be worth more by itself than in a pot of 5. Returns the units to sell raw.
 */
function improve(pots: Unit[][], spec: PoolSpec, ejected: Unit[]): Unit[] {
  const prices = pots.map(potPrice);
  for (let pass = 0; pass < 8; pass++) {
    let changed = false;
    // Take a subset out of a pot (one unit at a time can stall on a tie).
    const n = pots.length;
    for (let i = 0; i < n; i++) {
      const pot = pots[i];
      const alone = pot.map((u) => aloneValue(u, spec));
      let best = { gain: 0, mask: 0 };
      for (let mask = 1; mask < 1 << pot.length; mask++) {
        const rest = pot.filter((_, x) => !(mask & (1 << x)));
        if (rest.length > 0 && !valid(rest, spec)) continue;
        const out = pot.reduce((a, _, x) => (mask & (1 << x) ? a + alone[x] : a), 0);
        const gain = (rest.length ? potPrice(rest) : 0) + out - prices[i];
        if (gain > best.gain) best = { gain, mask };
      }
      if (best.mask === 0) continue;
      pots[i] = pot.filter((_, x) => !(best.mask & (1 << x)));
      prices[i] = pots[i].length ? potPrice(pots[i]) : 0;
      ejected.push(
        ...scatterOut(
          pot.filter((_, x) => best.mask & (1 << x)),
          spec,
          pots,
          prices,
        ),
      );
      changed = true;
    }
    // Move a unit into a pot with room. If what's left behind can't cook, it sells on its own.
    for (let i = 0; i < pots.length; i++) {
      for (let j = 0; j < pots.length; j++) {
        const a = pots[i];
        const b = pots[j];
        if (i === j || b.length >= 5 || b.length === 0) continue;
        for (let x = a.length - 1; x >= 0 && b.length < 5; x--) {
          const [u] = a.splice(x, 1);
          b.push(u);
          const pb = valid(b, spec) ? potPrice(b) : -Infinity;
          const sa = settle(a, spec);
          if (pb + sa.value > prices[i] + prices[j]) {
            prices[j] = pb;
            prices[i] = sa.scatter ? 0 : sa.value;
            changed = true;
            if (sa.scatter) {
              ejected.push(...scatterOut(a.splice(0), spec, pots, prices));
              break;
            }
          } else {
            b.pop();
            a.splice(x, 0, u);
          }
        }
      }
    }
    for (let i = 0; i < pots.length; i++) {
      for (let j = i + 1; j < pots.length; j++) {
        const a = pots[i];
        const b = pots[j];
        for (let x = 0; x < a.length; x++) {
          for (let y = 0; y < b.length; y++) {
            const ux = a[x];
            const uy = b[y];
            if (ux.id === uy.id) continue;
            a[x] = uy;
            b[y] = ux;
            const sa = settle(a, spec);
            const sb = settle(b, spec);
            if (sa.value + sb.value > prices[i] + prices[j]) {
              for (const [k, pot, st] of [
                [i, a, sa],
                [j, b, sb],
              ] as const) {
                prices[k] = st.scatter ? 0 : st.value;
                if (st.scatter) ejected.push(...scatterOut(pot.splice(0), spec, pots, prices));
              }
              changed = true;
              break;
            } else {
              a[x] = ux;
              b[y] = uy;
            }
          }
        }
      }
    }
    // Put a unit being sold raw into a pot with room, or swap it with one of the pot's units.
    for (let i = 0; i < pots.length && ejected.length > 0; i++) {
      const pot = pots[i];
      if (pot.length === 0) continue;
      for (let r = ejected.length - 1; r >= 0; r--) {
        if (ejected.findIndex((u) => u.id === ejected[r].id) !== r) continue; // each id once
        const inn = ejected[r];
        if (pot.length < 5) {
          pot.push(inn);
          const price = valid(pot, spec) ? potPrice(pot) : -Infinity;
          if (price > prices[i] + inn.sell) {
            prices[i] = price;
            ejected.splice(r, 1);
            changed = true;
            continue;
          }
          pot.pop();
        }
        for (let x = 0; x < pot.length; x++) {
          const out = pot[x];
          if (out.id === inn.id) continue;
          pot[x] = inn;
          const price = valid(pot, spec) ? potPrice(pot) : -Infinity;
          if (price + aloneValue(out, spec) > prices[i] + inn.sell) {
            prices[i] = price;
            ejected.splice(r, 1);
            ejected.push(...scatterOut([out], spec, pots, prices));
            changed = true;
            break;
          }
          pot[x] = out;
        }
      }
    }
    if (!changed) break;
  }
  return ejected;
}

const toRecipe = (pot: Unit[]): Recipe => {
  const r: Recipe = {};
  for (const u of pot) r[u.id] = (r[u.id] ?? 0) + 1;
  return r;
};

const recipeKey = (r: Recipe) =>
  Object.keys(r)
    .sort()
    .map((id) => `${id}:${r[id]}`)
    .join(',');

/** What to cook and sell from `inv` for the most rupees. */
export function sellPlan(inv: Inventory, settings: Settings, input: SellInput): SellOutcome {
  const t0 = performance.now();
  const keep = new Set(input.keep);

  const reserved: Inventory = {};
  if (input.plan) {
    for (const step of plan(inv, settings, input.plan).steps) {
      for (const [id, n] of Object.entries(step.recipe)) reserved[id] = (reserved[id] ?? 0) + n;
    }
  }

  const meal: Unit[] = [];
  const elixir: Unit[] = [];
  const rawCounts = new Map<string, number>();
  let rawTotal = 0;
  for (const [id, owned] of Object.entries(inv)) {
    const ing = BY_ID[id];
    const n = owned - (reserved[id] ?? 0);
    if (!ing || keep.has(id) || n <= 0) continue;
    const [sell, buy] = PRICES[id] ?? [0, 0];
    rawTotal += sell * n;
    const slot = slotOf(ing);
    if (!slot) {
      rawCounts.set(id, n);
      continue;
    }
    const pool = slot === 'critter' || slot === 'monster' ? elixir : meal;
    for (let k = 0; k < n; k++) pool.push({ id, slot, sell, buy });
  }

  const dishes = new Map<string, SellDish>();
  for (const [units, spec] of [
    [meal, MEAL],
    [elixir, ELIXIR],
  ] as const) {
    const { cooked, raw } = chooseCooked(units, spec);
    const packed = pack(cooked, spec, raw);
    for (const u of packed.raw) rawCounts.set(u.id, (rawCounts.get(u.id) ?? 0) + 1);
    for (const pot of packed.pots) {
      const recipe = toRecipe(pot);
      const key = recipeKey(recipe);
      const found = dishes.get(key);
      if (found) found.times++;
      else
        dishes.set(key, {
          recipe,
          type: spec.type,
          price: potPrice(pot),
          raw: pot.reduce((a, u) => a + u.sell, 0),
          times: 1,
        });
    }
  }

  const sortedDishes = [...dishes.values()].sort((a, b) => b.price - a.price || b.times - a.times);
  const raw = [...rawCounts]
    .map(([id, n]) => ({ id, n, price: sellPrice(id) }))
    .sort((a, b) => byGameOrder(a.id, b.id));
  const total = sortedDishes.reduce((a, d) => a + d.price * d.times, 0) + raw.reduce((a, r) => a + r.price * r.n, 0);
  return { dishes: sortedDishes, raw, reserved, total, rawTotal, ms: performance.now() - t0 };
}
