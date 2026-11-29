import { ChefHat, FlaskConical, Gem, Package } from 'lucide-react';
import { BY_ID } from '../engine/data';
import { sortRecipe } from '../engine/optimize';
import { sellPrice, type SellDish, type SellOutcome } from '../engine/sell';
import type { Inventory, Recipe } from '../engine/types';
import type { OptimizerState } from '../hooks/useOptimizer';
import { Switch } from './Controls';

const rupees = (n: number) => `${n.toLocaleString()} rupee${n === 1 ? '' : 's'}`;

function Pot({ recipe }: { recipe: Recipe }) {
  return (
    <span className="suggestion-pot">
      {sortRecipe(recipe).map(([id, n]) => (
        <span key={id} title={BY_ID[id].name}>
          <span aria-hidden>{BY_ID[id].emoji}</span> {BY_ID[id].name}
          {n > 1 && <b> ×{n}</b>}
        </span>
      ))}
    </span>
  );
}

function DishRow({ dish, onSold }: { dish: SellDish; onSold: (r: Recipe, price: number) => void }) {
  const TypeIcon = dish.type === 'meal' ? ChefHat : FlaskConical;
  return (
    <li className="suggestion sell-row">
      <div className="suggestion-main is-static">
        <span className="suggestion-icon">
          <TypeIcon size={18} aria-hidden />
        </span>
        <span className="suggestion-body">
          <span className="suggestion-head">
            {dish.times > 1 && <span className="step-times">{dish.times}×</span>}
            <strong className="sell-price">{rupees(dish.price)}</strong>
            <span className="sell-raw">
              {dish.times > 1 ? 'each, ' : ''}vs {dish.raw} raw
            </span>
            <span className={`badge badge-${dish.type}`}>{dish.type === 'meal' ? 'Meal' : 'Elixir'}</span>
          </span>
          <Pot recipe={dish.recipe} />
        </span>
      </div>
      <button
        type="button"
        className="btn btn-ghost suggestion-cook"
        onClick={() => onSold(dish.recipe, dish.price)}
        title="I cooked and sold one: take its ingredients out of the inventory"
      >
        Sold
      </button>
    </li>
  );
}

function RawRow({
  id,
  n,
  price,
  onSold,
}: {
  id: string;
  n: number;
  price: number;
  onSold: (r: Recipe, price: number) => void;
}) {
  const ing = BY_ID[id];
  return (
    <li className="suggestion sell-row is-raw">
      <div className="suggestion-main is-static">
        <span className="suggestion-icon">
          <Package size={18} aria-hidden />
        </span>
        <span className="suggestion-body">
          <span className="suggestion-head">
            <strong className="sell-price">{rupees(price * n)}</strong>
            {n > 1 && <span className="sell-raw">{price} each</span>}
          </span>
          <Pot recipe={{ [id]: n }} />
        </span>
      </div>
      <button
        type="button"
        className="btn btn-ghost suggestion-cook"
        onClick={() => onSold({ [id]: n }, price * n)}
        title={`I sold these: take ${n} ${ing.name} out of the inventory`}
      >
        Sold
      </button>
    </li>
  );
}

/** Why some ingredients are sold uncooked. */
function rawNote(raw: SellOutcome['raw']): string {
  const kinds = new Set(raw.map((r) => BY_ID[r.id].category));
  const notes: string[] = [];
  if (kinds.has('dragon')) notes.push('dragon parts and star fragments count as 1 rupee in a dish');
  if (kinds.has('monster')) notes.push('each elixir needs a critter, so catch critters to cook more monster parts');
  if (kinds.has('spice') || kinds.has('fairy')) notes.push('spices and fairies need food in the pot');
  if (kinds.has('critter')) notes.push('each elixir needs a monster part');
  return notes.length ? `Uncooked because ${notes.join('; ')}.` : 'These are worth more uncooked.';
}

/** Cook-to-sell: the dishes that turn the inventory into the most rupees. */
export function Sell({
  state,
  inventory,
  keep,
  onKeep,
  reserve,
  onReserve,
  hasInventory,
  holding,
  onSold,
}: {
  state: OptimizerState<SellOutcome>;
  /** What the sale can draw from (armor-upgrade ingredients already held back). */
  inventory: Inventory;
  keep: string[];
  onKeep: (ids: string[]) => void;
  reserve: boolean;
  onReserve: (v: boolean) => void;
  hasInventory: boolean;
  /** The armor hold is keeping some ingredients back. */
  holding: boolean;
  onSold: (r: Recipe, price: number) => void;
}) {
  if (!hasInventory) {
    return (
      <div className="empty">
        <p className="empty-title">Your pouch is empty</p>
        <p>Add what you're carrying to see what to cook and sell for the most rupees.</p>
      </div>
    );
  }
  if (state.status === 'error') return <div className="empty error">Something went wrong: {state.message}</div>;
  const outcome = state.status === 'done' ? state.outcome : state.status === 'running' ? state.previous : undefined;
  const running = state.status === 'running';

  const kept = new Set(keep);
  const kinds = Object.keys(inventory).sort(
    (a, b) => sellPrice(b) - sellPrice(a) || BY_ID[a].name.localeCompare(BY_ID[b].name),
  );
  const selling = kinds.filter((id) => !kept.has(id)).length;
  const toggle = (id: string) => onKeep(kept.has(id) ? keep.filter((k) => k !== id) : [...keep, id]);
  const reservedCount = outcome ? Object.values(outcome.reserved).reduce((a, n) => a + n, 0) : 0;
  const dishCount = outcome?.dishes.reduce((a, d) => a + d.times, 0) ?? 0;

  return (
    <div className={running ? 'results sell is-stale' : 'results sell'} aria-busy={running}>
      {outcome && (
        <div className="sell-summary">
          <span className="sell-gem" aria-hidden>
            <Gem size={22} />
          </span>
          <div>
            <p className="sell-total">{rupees(outcome.total)}</p>
            <p className="meta">
              {outcome.total > outcome.rawTotal
                ? `+${(outcome.total - outcome.rawTotal).toLocaleString()} over selling it all raw`
                : 'Nothing gains from cooking'}
              {dishCount > 0 && ` · ${dishCount} ${dishCount === 1 ? 'dish' : 'dishes'} to cook`}
            </p>
          </div>
        </div>
      )}

      <Switch checked={reserve} onChange={onReserve}>
        Keep what the cooking plan needs
      </Switch>
      {reserve && reservedCount > 0 && (
        <p className="hint sell-hint">{reservedCount} ingredients held back for the plan.</p>
      )}

      {!outcome ? (
        <div className="empty">Pricing…</div>
      ) : outcome.dishes.length === 0 && outcome.raw.length === 0 ? (
        <div className="empty">Nothing left to sell. Choose what to sell below.</div>
      ) : (
        <>
          {outcome.dishes.length > 0 && (
            <ul className="suggestions">
              {outcome.dishes.map((d) => (
                <DishRow key={JSON.stringify(sortRecipe(d.recipe))} dish={d} onSold={onSold} />
              ))}
            </ul>
          )}
          {outcome.raw.length > 0 && (
            <>
              <h3 className="sell-sub">Sell as is</h3>
              <p className="hint sell-hint">{rawNote(outcome.raw)}</p>
              <ul className="suggestions">
                {outcome.raw.map((r) => (
                  <RawRow key={r.id} {...r} onSold={onSold} />
                ))}
              </ul>
            </>
          )}
        </>
      )}

      <details className="sell-pick">
        <summary>
          What to sell{' '}
          <span className="meta">
            {selling === kinds.length ? 'everything' : `${selling} of ${kinds.length} kinds`}
          </span>
        </summary>
        <p className="hint">
          Click to keep an ingredient out of the sale.
          {holding && ' Ingredients held for armor upgrades are never sold.'}
        </p>
        <div className="sell-chips">
          {kinds.map((id) => (
            <button
              key={id}
              type="button"
              className="chip"
              aria-pressed={!kept.has(id)}
              onClick={() => toggle(id)}
              title={`${BY_ID[id].name}: ${sellPrice(id)} rupees each`}
            >
              <span aria-hidden>{BY_ID[id].emoji}</span> {BY_ID[id].name} ×{inventory[id]}
            </button>
          ))}
        </div>
      </details>
    </div>
  );
}
