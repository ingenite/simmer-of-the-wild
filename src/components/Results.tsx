import { ChefHat, FlaskConical, Sparkles } from 'lucide-react';
import { isMaxPotency, type Meal } from '../engine/cook';
import { BY_ID } from '../engine/data';
import { GAME_MAX_HEARTS, sortRecipe, type Result } from '../engine/optimize';
import type { Recipe, Settings } from '../engine/types';
import type { OptimizerState } from '../hooks/useOptimizer';
import { HeartRow, KIND_META, KindIcon, WheelRow } from './Icons';

export const fmtHearts = (q: number) => {
  const whole = Math.floor(q / 4);
  const frac = ['', '¼', '½', '¾'][q % 4];
  return whole === 0 && frac ? frac : `${whole}${frac}`;
};

export const fmtWheels = (f: number) => {
  const whole = Math.floor(f / 5);
  const frac = ['', '⅕', '⅖', '⅗', '⅘'][f % 5];
  return whole === 0 && frac
    ? `${frac} wheel`
    : `${whole}${frac} wheel${whole > 1 || (whole === 1 && frac) ? 's' : ''}`;
};

export const fmtDuration = (s: number) => {
  const t = Math.min(s, 1800);
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};

function Stats({ meal, settings }: { meal: Meal; settings: Settings }) {
  const rows: { label: string; value: React.ReactNode; note?: string }[] = [];
  const h = meal.hearts;
  if (h.type === 'restores') {
    const capped = Math.min(h.quarters, settings.maxHearts * 4);
    rows.push({
      label: 'Hearts',
      value: <HeartRow quarters={capped} />,
      note: h.quarters > capped ? `${fmtHearts(capped)} (of ${fmtHearts(h.quarters)})` : fmtHearts(h.quarters),
    });
  } else if (h.type === 'fullPlus') {
    const bonus = Math.min(h.bonus, GAME_MAX_HEARTS - settings.maxHearts);
    rows.push({ label: 'Hearts', value: <HeartRow quarters={bonus * 4} tone="gold" />, note: `Full + ${bonus} extra` });
  }
  const st = meal.stamina;
  if (st.type === 'restores') {
    const actual = Math.min(st.potency, settings.maxStamina);
    rows.push({ label: 'Stamina', value: <WheelRow fifths={actual} />, note: fmtWheels(actual) });
  } else if (st.type === 'fullPlus') {
    const extra = Math.min(st.potency, 10);
    rows.push({ label: 'Stamina', value: <WheelRow fifths={extra} tone="gold" />, note: `Full + ${fmtWheels(extra)}` });
  }
  if (meal.effect) {
    const e = meal.effect;
    rows.push({
      label: 'Effect',
      value: (
        <span className="effect-level">
          {Array.from({ length: e.potency }, (_, i) => (
            <KindIcon key={i} kind={e.kind} size={16} />
          ))}
        </span>
      ),
      note: `${KIND_META[e.kind].label} Lv ${e.potency}${isMaxPotency(e) ? ' · max' : ''}`,
    });
    rows.push({
      label: 'Duration',
      value: <span className="mono">{fmtDuration(e.duration)}</span>,
      note: e.duration >= 1800 ? 'max' : undefined,
    });
  }
  return (
    <dl className="stats">
      {rows.map((r) => (
        <div key={r.label} className="stat">
          <dt>{r.label}</dt>
          <dd>
            {r.value}
            {r.note && <span className="stat-note">{r.note}</span>}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function CritNote({ meal }: { meal: Meal }) {
  const parts = meal.randomBonuses.flatMap((b) => {
    switch (b) {
      case 'redHearts':
        return ['+3 hearts'];
      case 'greenWheels':
        return ['+⅖ stamina'];
      case 'yellowWheels':
        return ['+⅖ bonus stamina'];
      case 'potency':
        return isMaxPotency(meal.effect) ? [] : ['+1 level'];
      case 'duration':
        return meal.effect && meal.effect.duration >= 1800 ? [] : ['+5:00'];
      default:
        return [];
    }
  });
  if (!parts.length) return null;
  return (
    <p className="crit">
      <Sparkles size={14} aria-hidden /> Guaranteed critical — one of: {parts.join(' · ')}
    </p>
  );
}

function RecipeCard({
  result,
  rank,
  settings,
  onCook,
}: {
  result: Result;
  rank: number;
  settings: Settings;
  onCook: (r: Recipe) => void;
}) {
  const { dish, recipe } = result;
  const TypeIcon = dish.type === 'meal' ? ChefHat : FlaskConical;
  const typeLabel = dish.type === 'meal' ? 'Meal' : dish.type === 'elixir' ? 'Elixir' : 'Fairy tonic';
  return (
    <article className="card recipe">
      <header className="recipe-head">
        <span className="rank">{rank}</span>
        <span className={`badge badge-${dish.type}`}>
          <TypeIcon size={14} aria-hidden /> {typeLabel}
        </span>
        <span className={`rarity rarity-${result.rarityLabel.toLowerCase()}`} title="How much of your stash this uses">
          {result.rarityLabel}
        </span>
      </header>
      <Stats meal={dish.meal} settings={settings} />
      <CritNote meal={dish.meal} />
      <ul className="pot">
        {sortRecipe(recipe).map(([id, n]) => (
          <li key={id}>
            <span className="emoji" aria-hidden>
              {BY_ID[id].emoji}
            </span>
            <span className="pot-name">{BY_ID[id].name}</span>
            {n > 1 && <span className="pot-count">×{n}</span>}
          </li>
        ))}
      </ul>
      <button type="button" className="btn btn-primary btn-block" onClick={() => onCook(recipe)}>
        I cooked this
      </button>
    </article>
  );
}

export function Results({
  state,
  settings,
  hasInventory,
  onCook,
}: {
  state: OptimizerState;
  settings: Settings;
  hasInventory: boolean;
  onCook: (r: Recipe) => void;
}) {
  if (!hasInventory) {
    return (
      <div className="empty">
        <p className="empty-title">Your pouch is empty</p>
        <p>Add what you're carrying in the ingredients list and recipes will appear here instantly.</p>
      </div>
    );
  }
  if (state.status === 'error') return <div className="empty error">Something went wrong: {state.message}</div>;
  const outcome = state.status === 'done' ? state.outcome : state.status === 'running' ? state.previous : undefined;
  const running = state.status === 'running';
  if (!outcome) return <div className="empty">Cooking…</div>;

  const what = settings.mode === 'meals' ? 'meal' : settings.mode === 'elixirs' ? 'elixir' : 'meal or elixir';
  return (
    <div className={running ? 'results is-stale' : 'results'} aria-busy={running}>
      <p className="meta">
        {outcome.count.toLocaleString()} combinations checked in {Math.max(1, Math.round(outcome.ms))} ms
      </p>
      {outcome.results.length === 0 ? (
        <div className="empty">
          <p className="empty-title">
            No {KIND_META[settings.kind].label.toLowerCase()} {what} possible
          </p>
          <p>
            {settings.mode !== 'both'
              ? `Try switching to ${settings.mode === 'meals' ? 'Elixirs or Both' : 'Meals or Both'}, or add more ingredients.`
              : 'Add ingredients with this effect, or pick a different effect.'}
          </p>
        </div>
      ) : (
        outcome.results.map((r, i) => (
          <RecipeCard key={JSON.stringify(r.recipe)} result={r} rank={i + 1} settings={settings} onCook={onCook} />
        ))
      )}
    </div>
  );
}
