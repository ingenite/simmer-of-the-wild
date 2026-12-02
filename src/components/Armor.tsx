import { Check, Plus, Shield, Sparkles, X } from 'lucide-react';
import {
  ARMOR_DEFENSE,
  ARMOR_GROUPS,
  MAX_LEVEL,
  materialEmoji,
  materialName,
  PIECE_BY_ID,
  SET_BONUS_LEVEL,
  setBonusesFor,
  type ArmorPiece,
  type ArmorState,
  type Need,
} from '../engine/armor';
import { byGameOrder } from '../engine/data';
import type { Inventory } from '../engine/types';
import { usePersistentState } from '../hooks/usePersistentState';
import { Segmented, Switch } from './Controls';

const SLOT_ORDER = { head: 0, body: 1, legs: 2 } as const;
type Detail = 'compact' | 'detailed';
const isDetail = (v: unknown): v is Detail => v === 'compact' || v === 'detailed';
const DIVINE_HELMS = ARMOR_GROUPS.flatMap((g) => g.pieces).filter((p) => p.id.endsWith('-divine-helm'));

/** How many of a set's three slots are covered by owned pieces at ★2 or higher (a Divine Beast helm counts as the Ancient Helm). */
function setProgress(set: string, armor: ArmorState): { done: number; of: number } {
  const pieces = ARMOR_GROUPS.find((g) => g.set && g.name === set)?.pieces ?? [];
  const ok = (id: string) => (armor[id]?.level ?? 0) >= SET_BONUS_LEVEL;
  const done = pieces.filter(
    (p) => ok(p.id) || (set === 'Ancient' && p.slot === 'head' && DIVINE_HELMS.some((h) => ok(h.id))),
  ).length;
  return { done, of: pieces.length };
}

/** The next upgrade in full: what it costs against the inventory, and the defense it adds. */
function UpgradeDetail({ piece, level, inv }: { piece: ArmorPiece; level: number; inv: Inventory }) {
  const defense = ARMOR_DEFENSE[piece.id];
  if (level >= MAX_LEVEL) {
    return (
      <div className="armor-detail">
        <span className="armor-detail-label">Fully upgraded</span>
        {defense && <span className="armor-def">{defense[MAX_LEVEL]} defense</span>}
      </div>
    );
  }
  return (
    <div className="armor-detail">
      <span className="armor-detail-label">To ★{level + 1}</span>
      <ul className="armor-cost">
        {piece.tiers[level].map(([id, qty]) => {
          const have = inv[id] ?? 0;
          return (
            <li
              key={id}
              className={have >= qty ? 'is-ok' : 'is-short'}
              title={`${materialName(id)}: ${have} of ${qty}`}
            >
              <span aria-hidden>{materialEmoji(id)}</span> {materialName(id)}{' '}
              <span className="armor-cost-qty">
                {Math.min(have, qty)}/{qty}
              </span>
            </li>
          );
        })}
      </ul>
      {defense ? (
        <span className="armor-def" title={`Defense ${defense[level]} → ${defense[level + 1]}`}>
          <strong>+{defense[level + 1] - defense[level]} Defense</strong> ({defense[level]} → {defense[level + 1]})
        </span>
      ) : (
        <span className="armor-def is-unknown">Defense not recorded</span>
      )}
    </div>
  );
}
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

/** What stops the next upgrade. */
function nextUpgrade(piece: ArmorPiece, level: number, inv: Inventory): string[] {
  return (piece.tiers[level] ?? [])
    .filter(([id, qty]) => (inv[id] ?? 0) < qty)
    .map(([id, qty]) => `${qty - (inv[id] ?? 0)} more ${materialName(id)}`);
}

function SetBonusNote({ set, armor }: { set: string; armor: ArmorState }) {
  const bonuses = setBonusesFor(set);
  if (bonuses.length === 0) return <p className="armor-bonus is-none">No set bonus</p>;
  const { done, of } = setProgress(set, armor);
  const active = done === of;
  return (
    <div className={active ? 'armor-bonus is-active' : 'armor-bonus'}>
      {bonuses.map((b) => (
        <p key={b.name}>
          <strong>{b.name}</strong> · {b.effect}
        </p>
      ))}
      <p className="armor-bonus-status">
        {active
          ? 'Set bonus active when all three are worn'
          : `Needs all ${of} pieces at ★${SET_BONUS_LEVEL}+ · ${done} of ${of} there`}
      </p>
    </div>
  );
}

/**
 * Armor upgrades the user is saving for. They only declare the piece, its level and a goal;
 * the materials for the remaining Great Fairy upgrades are held back from every recipe.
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
  const [detail, setDetail] = usePersistentState<Detail>('armor-view', 'compact', isDetail);
  const detailed = detail === 'detailed';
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

  const sortedNeeds = [...needs].sort((a, b) => byGameOrder(a.id, b.id));
  const forText = (n: Need) => n.for.map((f) => `${PIECE_BY_ID[f.piece].name} ×${f.qty}`).join(', ');

  const status =
    saving === 0
      ? 'Not saving for any upgrades'
      : !holdOn
        ? 'Hold paused'
        : heldTotal > 0
          ? `Holding ${heldTotal} material${heldTotal === 1 ? '' : 's'}`
          : 'Nothing to hold yet';

  return (
    <section className="panel armor-panel" aria-labelledby="armor-title">
      <div className="armor-head">
        <Shield size={16} aria-hidden />
        <h2 className="panel-title" id="armor-title">
          Armor upgrades
        </h2>
        <span className="meta">{status}</span>
        <Segmented<Detail>
          label="Armor view"
          value={detail}
          onChange={setDetail}
          options={[
            { value: 'compact', label: 'Compact', title: 'One line per piece' },
            { value: 'detailed', label: 'Detailed', title: 'Next upgrade materials, defense gain and set bonus' },
          ]}
        />
      </div>

      <div className="armor-body">
        <div className="armor-owned">
          <p className="hint">
            Add the armor you're upgrading and its current level. The materials for the upgrades up to the goal are kept
            out of every recipe and plan.
          </p>

          {saving > 0 && (
            <Switch checked={holdOn} onChange={onHoldOn}>
              Hold back upgrade materials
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
              {detailed && g.set && <SetBonusNote set={g.name} armor={armor} />}
              <ul className="armor-rows">
                {g.pieces.map((p) => {
                  const { level, goal } = armor[p.id];
                  const missing = nextUpgrade(p, level, inventory);
                  const canUpgrade = level < MAX_LEVEL;
                  const title = !canUpgrade
                    ? 'Fully upgraded'
                    : missing.length
                      ? `To reach ★${level + 1} you still need ${missing.join(', ')}`
                      : `I upgraded it to ★${level + 1}: take the materials out of the inventory`;
                  return (
                    <li key={p.id} className={detailed ? 'armor-item is-detailed' : 'armor-item'}>
                      <div className="armor-row">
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
                      </div>
                      {detailed && <UpgradeDetail piece={p} level={level} inv={inventory} />}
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
        </div>

        {sortedNeeds.length > 0 && (
          <div className="armor-needs">
            <h3 className="field-label">Still needed</h3>
            <ul>
              {sortedNeeds.map((n) => {
                const have = Math.min(inventory[n.id] ?? 0, n.qty);
                return (
                  <li key={n.id} title={`For ${forText(n)}`} className={have >= n.qty ? 'is-done' : ''}>
                    <span aria-hidden>{materialEmoji(n.id)}</span>
                    <span className="armor-need-name">{materialName(n.id)}</span>
                    <span className="armor-need-qty">
                      {have >= n.qty ? (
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
          </div>
        )}
      </div>
    </section>
  );
}
