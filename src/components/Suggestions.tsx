import { ChefHat, FlaskConical } from 'lucide-react';
import type { Meal } from '../engine/cook';
import { BY_ID } from '../engine/data';
import { GAME_MAX_HEARTS, sortRecipe, type SuggestOutcome, type Suggestion } from '../engine/optimize';
import type { Kind, Recipe, Settings } from '../engine/types';
import type { OptimizerState } from '../hooks/useOptimizer';
import { KIND_META, KindIcon } from './Icons';
import { fmtDuration, fmtHearts, fmtWheels } from './Results';

/** One-line strength of a dish, in the terms that matter for its effect. */
export function summary(kind: Kind, meal: Meal, s: Settings): string {
  const h = meal.hearts;
  const st = meal.stamina;
  if (meal.effect) return `Lv ${meal.effect.potency} · ${fmtDuration(meal.effect.duration)}`;
  if (kind === 'hearty' && h.type === 'fullPlus')
    return `Full + ${Math.min(h.bonus, GAME_MAX_HEARTS - s.maxHearts)} hearts`;
  if (kind === 'energizing' && st.type === 'restores') return fmtWheels(Math.min(st.potency, s.maxStamina));
  if (kind === 'enduring' && st.type === 'fullPlus') return `Full + ${fmtWheels(Math.min(st.potency, 10))}`;
  if (h.type === 'restores') return `${fmtHearts(Math.min(h.quarters, s.maxHearts * 4))} hearts`;
  return '';
}

function Row({
  suggestion: { kind, result },
  settings,
  onOpen,
  onCook,
}: {
  suggestion: Suggestion & { result: NonNullable<Suggestion['result']> };
  settings: Settings;
  onOpen: (k: Kind) => void;
  onCook: (r: Recipe) => void;
}) {
  const { dish, recipe } = result;
  const TypeIcon = dish.type === 'meal' ? ChefHat : FlaskConical;
  const typeLabel = dish.type === 'meal' ? 'Meal' : dish.type === 'elixir' ? 'Elixir' : 'Tonic';
  const items = sortRecipe(recipe);
  return (
    <li className="suggestion" style={{ '--tone': `var(--k-${kind})` } as React.CSSProperties}>
      <button
        type="button"
        className="suggestion-main"
        onClick={() => onOpen(kind)}
        title={`See the top ${KIND_META[kind].label} recipes`}
      >
        <span className="suggestion-icon">
          <KindIcon kind={kind} size={18} />
        </span>
        <span className="suggestion-body">
          <span className="suggestion-head">
            <strong>{KIND_META[kind].label}</strong>
            <span className="suggestion-strength">{summary(kind, dish.meal, settings)}</span>
            <span className={`badge badge-${dish.type}`}>
              <TypeIcon size={12} aria-hidden /> {typeLabel}
            </span>
          </span>
          <span className="suggestion-pot">
            {items.map(([id, n]) => (
              <span key={id} title={BY_ID[id].name}>
                <span aria-hidden>{BY_ID[id].emoji}</span> {BY_ID[id].name}
                {n > 1 && <b> ×{n}</b>}
              </span>
            ))}
          </span>
        </span>
      </button>
      <button
        type="button"
        className="btn btn-ghost suggestion-cook"
        onClick={() => onCook(recipe)}
        title="I cooked this: take the ingredients out of the inventory"
      >
        Cooked
      </button>
    </li>
  );
}

/** The best recipe for every effect at once. */
export function Suggestions({
  state,
  settings,
  hasInventory,
  onOpen,
  onCook,
}: {
  state: OptimizerState<SuggestOutcome>;
  settings: Settings;
  hasInventory: boolean;
  onOpen: (k: Kind) => void;
  onCook: (r: Recipe) => void;
}) {
  if (!hasInventory) {
    return (
      <div className="empty">
        <p className="empty-title">Your pouch is empty</p>
        <p>Add what you're carrying and the best dish for every effect will appear here.</p>
      </div>
    );
  }
  if (state.status === 'error') return <div className="empty error">Something went wrong: {state.message}</div>;
  const outcome = state.status === 'done' ? state.outcome : state.status === 'running' ? state.previous : undefined;
  const running = state.status === 'running';
  if (!outcome) return <div className="empty">Cooking…</div>;

  const possible = outcome.suggestions.filter(
    (s): s is Suggestion & { result: NonNullable<Suggestion['result']> } => s.result !== null,
  );
  const impossible = outcome.suggestions.filter((s) => s.result === null);
  return (
    <div className={running ? 'results is-stale' : 'results'} aria-busy={running}>
      <p className="meta">
        Best dish per effect · {outcome.count.toLocaleString()} combinations in {Math.max(1, Math.round(outcome.ms))} ms
      </p>
      {possible.length > 0 && (
        <ul className="suggestions">
          {possible.map((s) => (
            <Row key={s.kind} suggestion={s} settings={settings} onOpen={onOpen} onCook={onCook} />
          ))}
        </ul>
      )}
      {impossible.length > 0 && (
        <p className="hint suggestions-none">
          Nothing to cook for: {impossible.map((s) => KIND_META[s.kind].label).join(', ')}.
        </p>
      )}
    </div>
  );
}
