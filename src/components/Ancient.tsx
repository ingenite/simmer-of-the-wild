import { Check, Cog, Hammer } from 'lucide-react';
import {
  ANCIENT_PARTS,
  ANCIENT_RECIPES,
  ARROW,
  craftable,
  isArmorRecipe,
  requirements,
  RUPEES,
  type AncientRecipe,
  type Wallet,
} from '../engine/ancient';
import { BY_ID } from '../engine/data';
import type { Inventory } from '../engine/types';
import { Stepper, Switch } from './Controls';

/** Saved crafting state: the wallet, plus how many of each recipe the user wants. */
export interface Crafting extends Wallet {
  want: Record<string, number>;
}

const GROUPS: { label: string; match: (r: AncientRecipe) => boolean }[] = [
  { label: 'Arrows', match: (r) => r.kind === 'arrow' },
  { label: 'Weapons, bow & shield', match: (r) => !isArmorRecipe(r) && r.kind !== 'arrow' },
  { label: 'Armor', match: isArmorRecipe },
];

const label = (id: string) => (id === ARROW ? 'Arrow' : id === RUPEES ? 'Rupees' : (BY_ID[id]?.name ?? id));
const emoji = (id: string) => (id === ARROW ? '🏹' : id === RUPEES ? '💰' : (BY_ID[id]?.emoji ?? '❔'));
const short = (id: string) => label(id).replace(/^Ancient /, '');

function NumberField({
  value,
  onChange,
  label: text,
  max,
}: {
  value: number;
  onChange: (v: number) => void;
  label: string;
  max: number;
}) {
  return (
    <label className="ancient-wallet-field">
      <span className="field-label">{text}</span>
      <input
        type="number"
        inputMode="numeric"
        min={0}
        max={max}
        value={value || ''}
        placeholder="0"
        onFocus={(e) => e.target.select()}
        onChange={(e) => onChange(Math.max(0, Math.min(max, Math.floor(Number(e.target.value)) || 0)))}
      />
    </label>
  );
}

/**
 * What the Ancient Oven at Robbie's lab can craft from the inventory (after armor holds) and the wallet, and a
 * wish list that adds up shared parts, so it shows what can't all be crafted together.
 */
export function Ancient({
  inventory,
  held,
  crafting,
  onCrafting,
  ownedArmor,
  useAncient,
  onUseAncient,
  onCraft,
}: {
  /** What's left after armor holds. */
  inventory: Inventory;
  held: Inventory;
  crafting: Crafting;
  onCrafting: (c: Crafting) => void;
  ownedArmor: Set<string>;
  useAncient: boolean;
  onUseAncient: (v: boolean) => void;
  onCraft: (recipeId: string) => void;
}) {
  const wallet: Wallet = { rupees: crafting.rupees, arrows: crafting.arrows };
  const setWant = (id: string, n: number) => {
    const want = { ...crafting.want };
    if (n > 0) want[id] = n;
    else delete want[id];
    onCrafting({ ...crafting, want });
  };
  const needs = requirements(crafting.want, inventory, wallet);
  const missing = needs.filter((r) => r.have < r.need);
  const wanted = Object.values(crafting.want).reduce((a, b) => a + b, 0);
  const heldParts = ANCIENT_PARTS.filter((id) => held[id]);
  const ready = ANCIENT_RECIPES.filter((r) => craftable(r, inventory, wallet) > 0).length;

  return (
    <section className="panel ancient-panel" aria-labelledby="ancient-title">
      <div className="armor-head">
        <Cog size={16} aria-hidden />
        <h2 className="panel-title" id="ancient-title">
          Ancient Tech Lab
        </h2>
        <span className="meta">
          {ready ? `${ready} of ${ANCIENT_RECIPES.length} craftable now` : 'Nothing craftable yet'}
        </span>
      </div>
      <p className="hint">
        Robbie&apos;s lab in Akkala. Its Ancient Oven works once the Blue Flame is carried there from Tumlea Heights.
      </p>

      <div className="ancient-top">
        <NumberField
          label="Rupees"
          value={crafting.rupees}
          max={999_999}
          onChange={(rupees) => onCrafting({ ...crafting, rupees })}
        />
        <NumberField
          label="Arrows"
          value={crafting.arrows}
          max={999}
          onChange={(arrows) => onCrafting({ ...crafting, arrows })}
        />
        <ul className="ancient-parts" aria-label="Ancient parts on hand">
          {ANCIENT_PARTS.map((id) => (
            <li key={id} className={inventory[id] ? '' : 'is-none'} title={label(id)}>
              <span aria-hidden>{emoji(id)}</span> {short(id)} <strong>{inventory[id] ?? 0}</strong>
            </li>
          ))}
        </ul>
        <Switch checked={useAncient} onChange={onUseAncient}>
          Use ancient materials in cooking
        </Switch>
      </div>
      <p className="hint">
        {useAncient
          ? 'Recipes, plans and Sell may use ancient parts as elixir monster parts.'
          : 'Ancient parts are saved for crafting: recipes, plans and Sell leave them alone.'}
        {heldParts.length > 0 &&
          ` Not counted here: ${heldParts.map((id) => `${held[id]} ${short(id)}`).join(', ')} held for armor upgrades.`}
      </p>

      <div className="ancient-body">
        <div className="ancient-recipes">
          {GROUPS.map((g) => (
            <div key={g.label} className="ancient-group">
              <h3 className="field-label">{g.label}</h3>
              <ul>
                {ANCIENT_RECIPES.filter(g.match).map((r) => {
                  const n = craftable(r, inventory, wallet);
                  const owned = isArmorRecipe(r) && ownedArmor.has(r.item);
                  const want = crafting.want[r.id] ?? 0;
                  return (
                    <li key={r.id} className={`ancient-row${n > 0 ? ' is-ready' : ''}`}>
                      <div className="ancient-name">
                        <strong>{r.name}</strong>
                        {owned && <span className="badge">Owned</span>}
                        <span className={n > 0 ? 'ancient-can' : 'ancient-cant'}>
                          {n > 0 ? `Can craft ×${n}` : 'Not yet'}
                        </span>
                      </div>
                      <ul className="ancient-cost">
                        {r.materials.map(([id, qty]) => {
                          const have = id === ARROW ? wallet.arrows : (inventory[id] ?? 0);
                          return (
                            <li
                              key={id}
                              className={have >= qty ? 'is-ok' : 'is-short'}
                              title={`${label(id)}: ${have} of ${qty}`}
                            >
                              <span aria-hidden>{emoji(id)}</span> {short(id)} ×{qty}
                            </li>
                          );
                        })}
                        <li className={wallet.rupees >= r.rupees ? 'is-ok' : 'is-short'}>
                          {r.rupees.toLocaleString()} rupees
                        </li>
                      </ul>
                      <div className="ancient-actions">
                        <Stepper
                          label={`${r.name} wanted`}
                          value={want}
                          min={0}
                          max={99}
                          onChange={(v) => setWant(r.id, v)}
                          size="sm"
                        />
                        <button
                          type="button"
                          className="btn btn-ghost"
                          disabled={n === 0}
                          onClick={() => onCraft(r.id)}
                          title={
                            n > 0
                              ? `I crafted this: take its parts, arrows and rupees out${isArmorRecipe(r) && !owned ? ', and add it to my armor' : ''}`
                              : 'Not enough materials or rupees'
                          }
                        >
                          <Hammer size={14} aria-hidden /> Crafted
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        <aside className="ancient-wish" aria-labelledby="wish-title">
          <h3 className="field-label" id="wish-title">
            Wish list
          </h3>
          {wanted === 0 ? (
            <p className="hint">
              Set how many of each item you want. The parts are shared between items, so this adds them up and shows
              what you can&apos;t craft all together.
            </p>
          ) : (
            <>
              <p className={missing.length ? 'ancient-verdict is-short' : 'ancient-verdict is-ok'}>
                {missing.length
                  ? `Short for all ${wanted} item${wanted === 1 ? '' : 's'}`
                  : `You can craft all ${wanted} item${wanted === 1 ? '' : 's'}`}
              </p>
              <ul className="ancient-needs">
                {needs.map((r) => (
                  <li key={r.id} className={r.have >= r.need ? 'is-done' : ''}>
                    <span aria-hidden>{emoji(r.id)}</span>
                    <span className="armor-need-name">{label(r.id)}</span>
                    <span className="armor-need-qty">
                      {r.have >= r.need ? (
                        <>
                          <Check size={12} aria-hidden /> {r.need.toLocaleString()}
                        </>
                      ) : (
                        <>
                          {r.have.toLocaleString()} of {r.need.toLocaleString()} · {(r.need - r.have).toLocaleString()}{' '}
                          short
                        </>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
              <button type="button" className="btn btn-ghost" onClick={() => onCrafting({ ...crafting, want: {} })}>
                Clear wish list
              </button>
            </>
          )}
        </aside>
      </div>
    </section>
  );
}
