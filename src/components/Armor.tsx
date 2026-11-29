import { Check, Plus, Shield, Sparkles, X } from 'lucide-react';
import {
  ARMOR_GROUPS,
  MAX_LEVEL,
  materialEmoji,
  materialName,
  PIECE_BY_ID,
  type ArmorPiece,
  type ArmorState,
  type Need,
} from '../engine/armor';
import { BY_ID } from '../engine/data';
import type { Inventory } from '../engine/types';
import { usePersistentState } from '../hooks/usePersistentState';
import { Switch } from './Controls';

const SLOT_ORDER = { head: 0, body: 1, legs: 2 } as const;
const stars = (n: number) => (n === 0 ? 'base' : `★${n}`);

/** Four stars; clicking the current top star steps down one level. Stars at or below `floor` are already done. */
function Stars({
  value,
  floor = 0,
  label,
  onChange,
}: {
  value: number;
  floor?: number;
  label: string;
  onChange: (v: number) => void;
}) {
  return (
    <span className="stars" role="group" aria-label={`${label}: ${stars(value)}`}>
      {Array.from({ length: MAX_LEVEL }, (_, i) => i + 1).map((n) => (
        <button
          key={n}
          type="button"
          className={n <= floor ? 'is-done' : n <= value ? 'is-on' : ''}
          disabled={n <= floor}
          aria-label={`${label}: set to ★${n}`}
          aria-pressed={n <= value}
          onClick={() => onChange(Math.max(floor, value === n ? n - 1 : n))}
        >
          ★
        </button>
      ))}
    </span>
  );
}

/** What stops the next upgrade, as far as the inventory can tell (gems aren't tracked). */
function nextUpgrade(piece: ArmorPiece, level: number, inv: Inventory): { missing: string[]; untracked: string[] } {
  const tier = piece.tiers[level] ?? [];
  const missing = tier
    .filter(([id, qty]) => BY_ID[id] && (inv[id] ?? 0) < qty)
    .map(([id, qty]) => `${qty - (inv[id] ?? 0)} more ${materialName(id)}`);
  const untracked = tier.filter(([id]) => !BY_ID[id]).map(([id, qty]) => `${qty} ${materialName(id)}`);
  return { missing, untracked };
}

/**
 * Armor upgrades the user is saving for. They only declare the piece, its level and a goal;
 * the ingredients for the remaining Great Fairy upgrades are held back from every recipe.
 */
export function ArmorHold({
  armor,
  onArmor,
  holdOn,
  onHoldOn,
  needs,
  inventory,
  held,
  onUpgrade,
}: {
  armor: ArmorState;
  onArmor: (a: ArmorState | ((a: ArmorState) => ArmorState)) => void;
  holdOn: boolean;
  onHoldOn: (v: boolean) => void;
  needs: Need[];
  /** Everything owned, before the hold. */
  inventory: Inventory;
  held: Inventory;
  onUpgrade: (pieceId: string) => void;
}) {
  const [open, setOpen] = usePersistentState<boolean>('armor-open', false, (v): v is boolean => typeof v === 'boolean');

  const tracked = ARMOR_GROUPS.map((g) => ({
    ...g,
    pieces: g.pieces.filter((p) => armor[p.id]).sort((a, b) => (g.set ? SLOT_ORDER[a.slot] - SLOT_ORDER[b.slot] : 0)),
  })).filter((g) => g.pieces.length > 0);
  const saving = Object.entries(armor).filter(([id, e]) => PIECE_BY_ID[id] && e.goal > e.level).length;
  const heldTotal = Object.values(held).reduce((a, b) => a + b, 0);

  const setEntry = (id: string, level: number, goal: number) =>
    onArmor((a) => ({ ...a, [id]: { level, goal: Math.max(level, goal) } }));
  const remove = (ids: string[]) =>
    onArmor((a) => {
      const next = { ...a };
      for (const id of ids) delete next[id];
      return next;
    });
  const add = (value: string) => {
    const ids = value.startsWith('set:')
      ? (ARMOR_GROUPS.find((g) => g.name === value.slice(4))?.pieces.map((p) => p.id) ?? [])
      : [value];
    // A piece already owned (ticked in the cooking plan) keeps its level and starts saving for the max.
    onArmor((a) => ({
      ...a,
      ...Object.fromEntries(ids.map((id) => [id, { level: a[id]?.level ?? 0, goal: MAX_LEVEL }])),
    }));
  };

  const sortedNeeds = [...needs].sort(
    (a, b) => Number(!BY_ID[a.id]) - Number(!BY_ID[b.id]) || materialName(a.id).localeCompare(materialName(b.id)),
  );
  const forText = (n: Need) => n.for.map((f) => `${PIECE_BY_ID[f.piece].name} ×${f.qty}`).join(', ');

  const status =
    saving === 0
      ? 'Not saving for any upgrades'
      : !holdOn
        ? 'Hold paused'
        : heldTotal > 0
          ? `Holding ${heldTotal} ingredient${heldTotal === 1 ? '' : 's'}`
          : 'Nothing to hold yet';

  return (
    <section className="panel armor-panel" aria-label="Armor upgrades">
      <details open={open} onToggle={(e) => setOpen((e.target as HTMLDetailsElement).open)}>
        <summary>
          <Shield size={16} aria-hidden />
          <span className="panel-title">Armor upgrades</span>
          <span className="meta">{status}</span>
        </summary>

        <div className="armor-body">
          <p className="hint">
            Add the armor you're upgrading and its current level. The ingredients for the upgrades up to the goal are
            kept out of every recipe and plan.
          </p>

          {saving > 0 && (
            <Switch checked={holdOn} onChange={onHoldOn}>
              Hold back upgrade ingredients
            </Switch>
          )}

          {tracked.map((g) => (
            <div key={g.name} className="armor-group">
              <div className="armor-group-head">
                <strong>{g.name}</strong>
                {g.set && g.pieces.length > 1 && (
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => remove(g.pieces.map((p) => p.id))}
                    aria-label={`Remove the ${g.name} set`}
                    title="Remove set"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
              <ul className="armor-rows">
                {g.pieces.map((p) => {
                  const { level, goal } = armor[p.id];
                  const { missing, untracked } = nextUpgrade(p, level, inventory);
                  const canUpgrade = level < MAX_LEVEL;
                  const title = !canUpgrade
                    ? 'Fully upgraded'
                    : missing.length
                      ? `To reach ★${level + 1} you still need ${missing.join(', ')}`
                      : `I upgraded it to ★${level + 1}: take the ingredients out of the inventory${untracked.length ? ` (also uses ${untracked.join(', ')})` : ''}`;
                  return (
                    <li key={p.id} className="armor-row">
                      <span className="armor-name" title={p.name}>
                        {g.set ? p.slot[0].toUpperCase() + p.slot.slice(1) : p.name}
                      </span>
                      <Stars label={`${p.name} level`} value={level} onChange={(v) => setEntry(p.id, v, goal)} />
                      <span className="armor-arrow" aria-hidden>
                        →
                      </span>
                      <Stars
                        label={`${p.name} goal`}
                        value={goal}
                        floor={level}
                        onChange={(v) => setEntry(p.id, level, v)}
                      />
                      <button
                        type="button"
                        className="icon-btn"
                        disabled={!canUpgrade || missing.length > 0}
                        onClick={() => onUpgrade(p.id)}
                        aria-label={`${p.name}: upgraded`}
                        title={title}
                      >
                        {canUpgrade ? <Sparkles size={15} /> : <Check size={15} />}
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => remove([p.id])}
                        aria-label={`Remove ${p.name}`}
                        title="Remove"
                      >
                        <X size={14} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}

          <label className="plan-add armor-add">
            <Plus size={14} aria-hidden />
            <select
              value=""
              aria-label="Add armor"
              onChange={(e) => {
                if (e.target.value) add(e.target.value);
              }}
            >
              <option value="">Add armor…</option>
              {ARMOR_GROUPS.map((g) => {
                const left = g.pieces.filter((p) => !armor[p.id] || armor[p.id].goal === armor[p.id].level);
                if (left.length === 0) return null;
                return (
                  <optgroup key={g.name} label={g.name}>
                    {g.set && left.length > 1 && <option value={`set:${g.name}`}>Whole {g.name} set</option>}
                    {left.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </optgroup>
                );
              })}
            </select>
          </label>

          {sortedNeeds.length > 0 && (
            <div className="armor-needs">
              <h3 className="field-label">Still needed</h3>
              <ul>
                {sortedNeeds.map((n) => {
                  const cooking = !!BY_ID[n.id];
                  const have = cooking ? Math.min(inventory[n.id] ?? 0, n.qty) : 0;
                  return (
                    <li
                      key={n.id}
                      title={`For ${forText(n)}`}
                      className={cooking ? (have >= n.qty ? 'is-done' : '') : 'is-other'}
                    >
                      <span aria-hidden>{materialEmoji(n.id)}</span>
                      <span className="armor-need-name">{materialName(n.id)}</span>
                      <span className="armor-need-qty">
                        {!cooking ? (
                          <>×{n.qty} · not tracked</>
                        ) : have >= n.qty ? (
                          <>
                            <Check size={12} aria-hidden /> {n.qty}
                          </>
                        ) : (
                          <>
                            {have} of {n.qty}
                          </>
                        )}
                      </span>
                    </li>
                  );
                })}
              </ul>
              <p className="hint">Gems and flint aren't in the ingredient list, so they're shown but not tracked.</p>
            </div>
          )}
        </div>
      </details>
    </section>
  );
}
