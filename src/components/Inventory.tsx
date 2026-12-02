import { Minus, Plus, Search, Shield, Trash2, X } from 'lucide-react';
import { memo, useMemo, useState, type KeyboardEvent } from 'react';
import { PIECE_BY_ID, type Need } from '../engine/armor';
import { GAME_ORDER, GROUPS, isIngredient } from '../engine/data';
import type { Group, Inventory as Inv, Item, Kind } from '../engine/types';
import { isTimed } from '../engine/types';
import { usePersistentState } from '../hooks/usePersistentState';
import { Segmented, Switch } from './Controls';
import { KIND_META } from './Icons';

type View = 'game' | 'effect';
const isView = (v: unknown): v is View => v === 'game' || v === 'effect';
/** `tiles`: cards with steppers and details. `list`: just a count box and a name per row, for fast typing. */
type Layout = 'tiles' | 'list';
const isLayout = (v: unknown): v is Layout => v === 'tiles' || v === 'list';

const MAX = 999;

function describe(item: Item): string {
  if (!isIngredient(item)) return item.note;
  const i = item;
  const parts: string[] = [];
  if (i.hearts > 0) parts.push(`♥ ${i.hearts % 4 === 0 ? i.hearts / 4 : (i.hearts / 4).toFixed(2).replace(/0$/, '')}`);
  switch (i.kind) {
    case 'hearty':
      parts.push(`+${i.points} extra ♥`);
      break;
    case 'energizing':
      parts.push(`+${i.points}/5 stamina`);
      break;
    case 'enduring':
      parts.push(`+${i.points}/4 bonus stamina`);
      break;
    case 'neutral':
      if (i.critical) parts.push('critical');
      else if (i.category !== 'fairy') {
        const m = Math.floor(i.duration / 60);
        const s = i.duration % 60;
        parts.push(`+${m ? `${m}:${String(s).padStart(2, '0')}` : `${s}s`}`);
      }
      break;
    default:
      parts.push(`${i.points} pt${i.points > 1 ? 's' : ''}`);
  }
  if (i.category === 'critter') parts.push('critter');
  if (i.category === 'spice') parts.push('spice');
  return parts.join(' · ');
}

/** Is this item useful for the effect being cooked? */
function relevant(i: Item, kind: Kind): boolean {
  if (!isIngredient(i)) return false;
  if (i.kind === kind && kind !== 'neutral') return true;
  if (kind === 'neutral') return i.hearts > 0 && i.category !== 'monster';
  if (isTimed(kind)) return i.kind === 'neutral' && i.category !== 'fairy';
  return false;
}

const Tile = memo(function Tile({
  ing,
  count,
  highlight,
  hint,
  held,
  heldFor,
  onSet,
}: {
  ing: Item;
  count: number;
  highlight: boolean;
  hint: string;
  /** How many are held back for armor upgrades (0 = none needed). */
  held: number;
  /** Which upgrades need it, for the tooltip; empty when none do. */
  heldFor: string;
  onSet: (id: string, n: number) => void;
}) {
  const [editing, setEditing] = useState(false);
  const set = (n: number) => onSet(ing.id, Math.max(0, Math.min(MAX, Math.floor(n) || 0)));
  return (
    <li
      className={`tile${count > 0 ? ' has' : ''}${highlight ? ' hl' : ''}`}
      title={highlight ? `Useful for ${hint}` : undefined}
    >
      <button type="button" className="tile-main" onClick={() => set(count + 1)} title={`Add one ${ing.name}`}>
        <span className="emoji" aria-hidden>
          {ing.emoji}
        </span>
        <span className="tile-text">
          <span className="tile-name">{ing.name}</span>
          <span className="tile-desc">{describe(ing)}</span>
          {heldFor && (
            <span className="tile-held" title={`Held back from recipes for ${heldFor}`}>
              <Shield size={11} aria-hidden /> {held > 0 ? `${held} held for armor` : 'needed for armor'}
            </span>
          )}
        </span>
      </button>
      <div className="tile-qty">
        <button
          type="button"
          aria-label={`Remove one ${ing.name}`}
          disabled={count === 0}
          onClick={() => set(count - 1)}
        >
          <Minus size={14} strokeWidth={2.5} />
        </button>
        {editing ? (
          <input
            autoFocus
            inputMode="numeric"
            aria-label={`${ing.name} quantity`}
            defaultValue={count || ''}
            onFocus={(e) => e.target.select()}
            onBlur={(e) => {
              set(Number(e.target.value));
              setEditing(false);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
              if (e.key === 'Escape') setEditing(false);
            }}
          />
        ) : (
          <button
            type="button"
            className="qty"
            aria-label={`${ing.name}: ${count}. Click to type a quantity`}
            onClick={() => setEditing(true)}
          >
            {count}
          </button>
        )}
        <button type="button" aria-label={`Add one ${ing.name}`} disabled={count >= MAX} onClick={() => set(count + 1)}>
          <Plus size={14} strokeWidth={2.5} />
        </button>
      </div>
    </li>
  );
});

/** Enter and the arrow keys move between count boxes, in page order (Tab already does). */
function moveFocus(e: KeyboardEvent<HTMLInputElement>) {
  const step = e.key === 'Enter' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
  if (!step) return;
  e.preventDefault();
  const boxes = [...document.querySelectorAll<HTMLInputElement>('.inv-list input')];
  boxes[boxes.indexOf(e.currentTarget) + step]?.focus();
}

const ListRow = memo(function ListRow({
  item,
  count,
  onSet,
}: {
  item: Item;
  count: number;
  onSet: (id: string, n: number) => void;
}) {
  const id = `count-${item.id}`;
  return (
    <li className={count > 0 ? 'has' : undefined}>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        placeholder="0"
        value={count || ''}
        onFocus={(e) => e.target.select()}
        onChange={(e) => onSet(item.id, Math.min(MAX, Number(e.target.value.replace(/D/g, '')) || 0))}
        onKeyDown={moveFocus}
      />
      <label htmlFor={id}>{item.name}</label>
    </li>
  );
});

export function Inventory({
  inventory,
  kind,
  held,
  needs,
  onSet,
  onClear,
}: {
  inventory: Inv;
  kind: Kind;
  /** Ingredients held back for armor upgrades. */
  held: Inv;
  needs: Need[];
  onSet: (id: string, n: number) => void;
  onClear: () => void;
}) {
  const [query, setQuery] = useState('');
  const [ownedOnly, setOwnedOnly] = useState(false);
  const [view, setView] = usePersistentState<View>('inventory-view', 'game', isView);
  const [layout, setLayout] = usePersistentState<Layout>('inventory-layout', 'tiles', isLayout);

  const heldFor = useMemo(
    () =>
      Object.fromEntries(
        needs.map((n) => [
          n.id,
          `${n.for.map((f) => `${PIECE_BY_ID[f.piece].name} (${f.qty})`).join(', ')}: ${n.qty} needed`,
        ]),
      ),
    [needs],
  );
  const total = useMemo(() => Object.values(inventory).reduce((a, b) => a + b, 0), [inventory]);
  const kinds = Object.values(inventory).filter((n) => n > 0).length;

  const sections = useMemo(() => {
    const q = query.trim().toLowerCase();
    const keep = (ing: Item) => (!q || ing.name.toLowerCase().includes(q)) && (!ownedOnly || inventory[ing.id] > 0);
    if (view === 'game') {
      const items = GAME_ORDER.filter(keep);
      return items.length ? [{ id: 'all', label: '', description: undefined, items }] : [];
    }
    const byGroup = new Map<Group, Item[]>();
    for (const ing of GAME_ORDER.filter(keep).filter(isIngredient)) {
      const list = byGroup.get(ing.group) ?? [];
      list.push(ing);
      byGroup.set(ing.group, list);
    }
    const others = GAME_ORDER.filter(keep).filter((i) => !isIngredient(i));
    return [
      ...GROUPS.filter((g) => byGroup.has(g.id)).map((g) => ({ ...g, items: byGroup.get(g.id)! })),
      ...(others.length
        ? [{ id: 'materials', label: 'Other materials', description: 'Ores, wood, Monster Extract', items: others }]
        : []),
    ];
  }, [query, ownedOnly, inventory, view]);

  const legend = isTimed(kind)
    ? `Useful for ${KIND_META[kind].label}: the effect itself, or fillers that add duration`
    : kind === 'neutral'
      ? 'Useful for Hearts: anything that restores hearts'
      : `Useful for ${KIND_META[kind].label}`;

  return (
    <section className="inventory" aria-labelledby="inv-title">
      <div className="inv-toolbar">
        <div className="inv-title-row">
          <h2 id="inv-title">Ingredients</h2>
          <span className="meta">
            {total} item{total === 1 ? '' : 's'} · {kinds} kind{kinds === 1 ? '' : 's'}
          </span>
        </div>
        <div className="inv-controls">
          <label className="search">
            <Search size={16} aria-hidden />
            <input
              type="search"
              placeholder="Search ingredients"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search ingredients"
            />
            {query && (
              <button type="button" className="icon-btn" aria-label="Clear search" onClick={() => setQuery('')}>
                <X size={14} />
              </button>
            )}
          </label>
          <div className="view-toggle">
            <Segmented<View>
              label="Sort ingredients"
              value={view}
              onChange={setView}
              options={[
                { value: 'game', label: 'Game order', title: 'The order the in-game Sort button uses' },
                { value: 'effect', label: 'By effect', title: 'Grouped by cooking effect' },
              ]}
            />
          </div>
          <div className="view-toggle">
            <Segmented<Layout>
              label="Layout"
              value={layout}
              onChange={setLayout}
              options={[
                { value: 'tiles', label: 'Tiles', title: 'Cards with + and − buttons and details' },
                { value: 'list', label: 'List', title: 'Count and name only: Tab moves to the next count' },
              ]}
            />
          </div>
          <Switch checked={ownedOnly} onChange={setOwnedOnly}>
            Owned only
          </Switch>
          <button
            type="button"
            className="btn btn-ghost"
            disabled={total === 0}
            onClick={() => {
              if (confirm('Set every ingredient to 0?')) onClear();
            }}
          >
            <Trash2 size={15} aria-hidden /> Clear
          </button>
        </div>
        {view === 'effect' && sections.length > 1 && (
          <nav className="jump" aria-label="Jump to group">
            {sections.map((s) => (
              <a key={s.id} href={`#g-${s.id}`}>
                {s.label}
              </a>
            ))}
          </nav>
        )}
        {layout === 'tiles' ? (
          <p className="legend">
            <span className="legend-mark" aria-hidden /> {legend}
          </p>
        ) : (
          <p className="legend">Type a count, then Tab (or Enter, or ↓) to the next one. ↑ goes back.</p>
        )}
      </div>

      {sections.length === 0 && (
        <div className="empty">
          <p className="empty-title">Nothing matches</p>
          <p>{ownedOnly ? 'Turn off "Owned only" to see everything.' : 'Try a different search.'}</p>
        </div>
      )}

      {sections.map((s) => (
        <div key={s.id} className="group" id={`g-${s.id}`}>
          {s.label && (
            <h3>
              {s.label}
              {s.description && <span>{s.description}</span>}
            </h3>
          )}
          {layout === 'list' ? (
            <ol className="inv-list">
              {s.items.map((ing) => (
                <ListRow key={ing.id} item={ing} count={inventory[ing.id] ?? 0} onSet={onSet} />
              ))}
            </ol>
          ) : (
            <ul className="tiles">
              {s.items.map((ing) => (
                <Tile
                  key={ing.id}
                  ing={ing}
                  count={inventory[ing.id] ?? 0}
                  highlight={relevant(ing, kind)}
                  hint={KIND_META[kind].label}
                  held={held[ing.id] ?? 0}
                  heldFor={heldFor[ing.id] ?? ''}
                  onSet={onSet}
                />
              ))}
            </ul>
          )}
        </div>
      ))}
    </section>
  );
}
