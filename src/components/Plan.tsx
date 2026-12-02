import { ArrowUp, ChefHat, FlaskConical, Plus, RotateCcw, X } from 'lucide-react';
import { useState } from 'react';
import { MAX_POTENCY } from '../engine/cook';
import { BY_ID } from '../engine/data';
import { ARMOR_SETS, PRESETS } from '../engine/loadouts';
import { sortRecipe } from '../engine/optimize';
import type { PlanOutcome, PlanStep, PlanTarget, TargetStatus } from '../engine/plan';
import { isTimed, KINDS, type Kind, type Recipe, type Settings } from '../engine/types';
import type { OptimizerState } from '../hooks/useOptimizer';
import { Stepper } from './Controls';
import { KIND_META, KindIcon } from './Icons';
import { summary } from './Suggestions';

export interface Loadout {
  /** The preset the targets came from, or null once the user has edited them. */
  preset: string | null;
  /** In priority order. */
  targets: PlanTarget[];
}

export const loadoutFromPreset = (id: string, previous: PlanTarget[] = []): Loadout => {
  const preset = PRESETS.find((p) => p.id === id) ?? PRESETS[0];
  // Dishes on hand don't change with the loadout, so carry them over by kind.
  const have = new Map<Kind, number>();
  for (const t of previous) if (!have.has(t.kind)) have.set(t.kind, t.have);
  return { preset: preset.id, targets: preset.targets.map((t) => ({ ...t, have: have.get(t.kind) ?? 0 })) };
};

const threshold = (t: PlanTarget) =>
  t.minLevel ? `Lv ${t.minLevel}+` : t.minBonusHearts ? `+${t.minBonusHearts} hearts` : '';

function statusOf(t: PlanTarget, st: TargetStatus | undefined): { tone: string; text: string; detail?: string } {
  if (!st) return { tone: 'muted', text: '…' };
  if (st.skipped) return { tone: 'muted', text: 'Armor covers it', detail: st.skipped };
  if (st.need === 0) return { tone: 'ok', text: 'Stocked' };
  if (st.planned === st.need) return { tone: 'plan', text: `Cook ${st.need}` };
  const detail =
    st.shortfall?.reason === 'threshold'
      ? `Best possible with what's left: ${t.minBonusHearts ? `+${st.shortfall.best} hearts` : `Lv ${st.shortfall.best}`}`
      : st.planned === 0
        ? 'Not enough ingredients'
        : `Not enough ingredients for ${st.need - st.planned} more`;
  return { tone: 'warn', text: `${st.planned} of ${st.need}`, detail };
}

/** Groups consecutive identical dishes so "cook this 3 times" reads as one row. */
function group(steps: PlanStep[]): { step: PlanStep; times: number }[] {
  const out: { step: PlanStep; times: number; key: string }[] = [];
  for (const step of steps) {
    const key = `${step.target}|${JSON.stringify(sortRecipe(step.recipe))}`;
    const last = out[out.length - 1];
    if (last && last.key === key) last.times++;
    else out.push({ step, times: 1, key });
  }
  return out;
}

function TargetRow({
  target: t,
  index,
  status,
  open,
  onToggle,
  onChange,
  onMoveUp,
  onRemove,
  onClearHave,
}: {
  target: PlanTarget;
  index: number;
  status: TargetStatus | undefined;
  open: boolean;
  onToggle: () => void;
  onChange: (t: PlanTarget) => void;
  onMoveUp: () => void;
  onRemove: () => void;
  onClearHave: () => void;
}) {
  const s = statusOf(t, status);
  const label = KIND_META[t.kind].label;
  return (
    <li className={`target${open ? ' is-open' : ''}`} style={{ '--tone': `var(--k-${t.kind})` } as React.CSSProperties}>
      <div className="target-top">
        <button
          type="button"
          className="target-head"
          aria-expanded={open}
          onClick={onToggle}
          title={open ? 'Close' : `Edit ${label}`}
        >
          <KindIcon kind={t.kind} size={16} />
          <span className="target-name">
            <strong>{label}</strong> ×{t.count}
            {threshold(t) && <span className="target-threshold"> · {threshold(t)}</span>}
          </span>
          <span className={`target-status tone-${s.tone}`}>{s.text}</span>
        </button>
        {t.have > 0 && (
          <button
            type="button"
            className="chip target-have"
            onClick={onClearHave}
            title={`Set ${label} on hand to 0`}
            aria-label={`${label}: ${t.have} on hand. Set to 0`}
          >
            {t.have} on hand <X size={12} aria-hidden />
          </button>
        )}
      </div>
      {s.detail && <p className="target-detail">{s.detail}</p>}
      {open && (
        <div className="target-edit">
          <div className="target-field">
            <span>Keep</span>
            <Stepper
              label={`${label} dishes to keep`}
              value={t.count}
              min={0}
              max={30}
              size="sm"
              onChange={(count) => onChange({ ...t, count })}
            />
          </div>
          <div className="target-field">
            <span>On hand</span>
            <Stepper
              label={`${label} dishes on hand`}
              value={t.have}
              min={0}
              max={99}
              size="sm"
              onChange={(have) => onChange({ ...t, have })}
            />
          </div>
          {isTimed(t.kind) && (
            <div className="target-field">
              <span>Min level</span>
              <Stepper
                label={`minimum ${label} level`}
                value={t.minLevel ?? 1}
                min={1}
                max={MAX_POTENCY[t.kind]}
                size="sm"
                onChange={(minLevel) => onChange({ ...t, minLevel })}
              />
            </div>
          )}
          {t.kind === 'hearty' && (
            <div className="target-field">
              <span>Min bonus hearts</span>
              <Stepper
                label="minimum bonus hearts"
                value={t.minBonusHearts ?? 0}
                min={0}
                max={27}
                size="sm"
                format={(v) => (v === 0 ? 'Any' : `+${v}`)}
                onChange={(v) => onChange({ ...t, minBonusHearts: v || undefined })}
              />
            </div>
          )}
          {t.note && <p className="target-note">{t.note}</p>}
          <div className="target-actions">
            <button type="button" className="btn btn-ghost" onClick={onMoveUp} disabled={index === 0}>
              <ArrowUp size={14} aria-hidden /> Higher priority
            </button>
            <button type="button" className="btn btn-ghost" onClick={onRemove}>
              <X size={14} aria-hidden /> Remove
            </button>
          </div>
        </div>
      )}
    </li>
  );
}

function StepRow({
  step,
  times,
  target,
  settings,
  onCook,
}: {
  step: PlanStep;
  times: number;
  target: PlanTarget;
  settings: Settings;
  onCook: (r: Recipe, target: number) => void;
}) {
  const { dish, recipe } = step;
  const TypeIcon = dish.type === 'meal' ? ChefHat : FlaskConical;
  const typeLabel = dish.type === 'meal' ? 'Meal' : dish.type === 'elixir' ? 'Elixir' : 'Tonic';
  return (
    <li className="suggestion" style={{ '--tone': `var(--k-${target.kind})` } as React.CSSProperties}>
      <div className="suggestion-main is-static">
        <span className="suggestion-icon">
          <KindIcon kind={target.kind} size={18} />
        </span>
        <span className="suggestion-body">
          <span className="suggestion-head">
            {times > 1 && <span className="step-times">{times}×</span>}
            <strong>{KIND_META[target.kind].label}</strong>
            <span className="suggestion-strength">{summary(target.kind, dish.meal, settings)}</span>
            <span className={`badge badge-${dish.type}`}>
              <TypeIcon size={12} aria-hidden /> {typeLabel}
            </span>
          </span>
          <span className="suggestion-pot">
            {sortRecipe(recipe).map(([id, n]) => (
              <span key={id} title={BY_ID[id].name}>
                <span aria-hidden>{BY_ID[id].emoji}</span> {BY_ID[id].name}
                {n > 1 && <b> ×{n}</b>}
              </span>
            ))}
          </span>
        </span>
      </div>
      <button
        type="button"
        className="btn btn-ghost suggestion-cook"
        onClick={() => onCook(recipe, step.target)}
        title="I cooked one: take its ingredients out of the inventory and count it as on hand"
      >
        Cooked
      </button>
    </li>
  );
}

/** Cooking plan: the dishes to cook, in order, to fill a loadout of targets. */
export function Plan({
  state,
  loadout,
  onLoadout,
  armor,
  onArmor,
  settings,
  hasInventory,
  onCook,
  onClearHave,
}: {
  state: OptimizerState<PlanOutcome>;
  loadout: Loadout;
  onLoadout: (l: Loadout) => void;
  armor: string[];
  onArmor: (a: string[]) => void;
  settings: Settings;
  hasInventory: boolean;
  onCook: (r: Recipe, target: number) => void;
  /** Sets one target's on-hand count to 0, or every target's when no index is given. */
  onClearHave: (target?: number) => void;
}) {
  const [open, setOpen] = useState<number | null>(null);
  const outcome = state.status === 'done' ? state.outcome : state.status === 'running' ? state.previous : undefined;
  // A stale outcome may describe a different target list; only trust it when the shape matches.
  const fresh = outcome && outcome.status.length === loadout.targets.length ? outcome : undefined;
  const running = state.status === 'running';
  const preset = PRESETS.find((p) => p.id === loadout.preset);
  const owned = new Set(armor);
  const onHand = loadout.targets.reduce((a, t) => a + t.have, 0);

  const edit = (targets: PlanTarget[]) => onLoadout({ preset: null, targets });
  const setTarget = (i: number, t: PlanTarget) => edit(loadout.targets.map((x, j) => (j === i ? t : x)));
  const moveUp = (i: number) => {
    if (i === 0) return;
    const next = [...loadout.targets];
    [next[i - 1], next[i]] = [next[i], next[i - 1]];
    edit(next);
    setOpen(i - 1);
  };
  const remove = (i: number) => {
    edit(loadout.targets.filter((_, j) => j !== i));
    setOpen(null);
  };
  const add = (kind: Kind) => {
    edit([...loadout.targets, { kind, count: 1, have: 0, ...(isTimed(kind) ? { minLevel: 1 } : {}) }]);
    setOpen(loadout.targets.length);
  };
  const toggleArmor = (id: string) => onArmor(owned.has(id) ? armor.filter((a) => a !== id) : [...armor, id]);

  const groups = fresh ? group(fresh.steps) : [];
  const dishes = fresh?.steps.length ?? 0;
  const short = fresh?.status.filter((st) => !st.skipped && st.planned < st.need).length ?? 0;

  return (
    <div className="plan">
      <label className="plan-preset">
        <span className="field-label">Loadout</span>
        <select
          value={loadout.preset ?? ''}
          onChange={(e) => {
            if (e.target.value) onLoadout(loadoutFromPreset(e.target.value, loadout.targets));
            setOpen(null);
          }}
        >
          {loadout.preset === null && <option value="">Custom</option>}
          {PRESETS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </label>
      {preset && <p className="hint">{preset.stage}</p>}
      {preset?.eatBeforeOnly && (
        <p className="hint plan-warn">Nothing can be carried in: eat these right before you enter.</p>
      )}

      <section aria-label="Dishes to cook" className={running ? 'results is-stale' : 'results'} aria-busy={running}>
        {!hasInventory ? (
          <div className="empty">
            <p className="empty-title">Your pouch is empty</p>
            <p>Add what you're carrying, and the plan will show what to cook for this loadout.</p>
          </div>
        ) : state.status === 'error' ? (
          <div className="empty error">Something went wrong: {state.message}</div>
        ) : !fresh ? (
          <div className="empty">Planning…</div>
        ) : (
          <>
            <p className="meta">
              {dishes === 0 ? 'Nothing to cook' : `${dishes} dish${dishes === 1 ? '' : 'es'} to cook, in this order`}
              {short > 0 && ` · ${short} target${short === 1 ? '' : 's'} can't be filled`} ·{' '}
              {Math.max(1, Math.round(fresh.ms))} ms
            </p>
            {groups.length > 0 ? (
              <ol className="suggestions">
                {groups.map(({ step, times }, i) => (
                  <StepRow
                    key={i}
                    step={step}
                    times={times}
                    target={loadout.targets[step.target]}
                    settings={settings}
                    onCook={onCook}
                  />
                ))}
              </ol>
            ) : (
              <div className="empty">
                <p className="empty-title">
                  {short > 0 ? 'Nothing you can cook toward this loadout' : 'Loadout stocked'}
                </p>
                <p>
                  {short > 0
                    ? 'Gather more ingredients, or lower the targets below.'
                    : 'You have everything this loadout asks for.'}
                </p>
              </div>
            )}
          </>
        )}
      </section>

      <section aria-labelledby="targets-title" className="plan-targets">
        <div className="targets-head">
          <h3 className="field-label" id="targets-title">
            Targets, highest priority first
          </h3>
          <button
            type="button"
            className="btn btn-ghost"
            disabled={onHand === 0}
            onClick={() => onClearHave()}
            title="Set every target's on-hand count to 0, e.g. after eating your stock"
          >
            <RotateCcw size={14} aria-hidden /> Clear all on hand
          </button>
        </div>
        <ol className="targets">
          {loadout.targets.map((t, i) => (
            <TargetRow
              key={i}
              target={t}
              index={i}
              status={fresh?.status[i]}
              open={open === i}
              onToggle={() => setOpen(open === i ? null : i)}
              onChange={(next) => setTarget(i, next)}
              onMoveUp={() => moveUp(i)}
              onRemove={() => remove(i)}
              onClearHave={() => onClearHave(i)}
            />
          ))}
        </ol>
        <label className="plan-add">
          <Plus size={14} aria-hidden />
          <select
            value=""
            aria-label="Add a target"
            onChange={(e) => {
              if (e.target.value) add(e.target.value as Kind);
            }}
          >
            <option value="">Add a target…</option>
            {KINDS.map((k) => (
              <option key={k} value={k}>
                {KIND_META[k].label}
              </option>
            ))}
          </select>
        </label>
      </section>

      <details className="armor">
        <summary>
          Armor you own{armor.length > 0 ? ` (${armor.length})` : ''}
          <span className="hint"> · skips food it replaces</span>
        </summary>
        <div className="armor-sets">
          {ARMOR_SETS.map((set) => (
            <div key={set.name} className="armor-set">
              <span>{set.name}</span>
              <span className="armor-pieces">
                {set.pieces.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className="chip"
                    aria-pressed={owned.has(p.id)}
                    onClick={() => toggleArmor(p.id)}
                    title={`${set.name} ${p.slot.toLowerCase()}`}
                  >
                    {p.slot}
                  </button>
                ))}
              </span>
            </div>
          ))}
        </div>
        <p className="hint">
          Snowquill and Flamebreaker are assumed to give one resistance level per piece (unverified).
        </p>
      </details>
    </div>
  );
}
