import { Backpack, Cog, CookingPot, Monitor, Moon, Shield, Sun, Undo2 } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Ancient, type Crafting } from './components/Ancient';
import { ArmorHold } from './components/Armor';
import { Segmented, Stepper, Switch, Tabs } from './components/Controls';
import { HeartRow, KIND_META, KindIcon, WheelRow } from './components/Icons';
import { Inventory } from './components/Inventory';
import { loadoutFromPreset, Plan, type Loadout } from './components/Plan';
import { Results } from './components/Results';
import { Sell } from './components/Sell';
import { Suggestions } from './components/Suggestions';
import { ANCIENT_PARTS, ARROW, craftable, isArmorRecipe, RECIPE_BY_ID, ANCIENT_RECIPES } from './engine/ancient';
import { MAX_LEVEL, materialsNeeded, PIECE_BY_ID, withhold, type ArmorEntry, type ArmorState } from './engine/armor';
import { BY_ID, INGREDIENTS, ITEM_BY_ID } from './engine/data';
import { ARMOR_IDS, PRESETS } from './engine/loadouts';
import type { PlanInput } from './engine/plan';
import type { SellInput } from './engine/sell';
import type { Algo, Inventory as Inv, Kind, Mode, Recipe, Settings } from './engine/types';
import { isTimed, KINDS } from './engine/types';
import { usePersistentState } from './hooks/usePersistentState';
import { useMediaQuery } from './hooks/useMediaQuery';
import { useOptimizer } from './hooks/useOptimizer';

const DEFAULT_SETTINGS: Settings = {
  kind: 'neutral',
  mode: 'both',
  useSpecial: false,
  algo: 'balanced',
  maxHearts: 3,
  maxStamina: 5,
};

const isSettings = (v: unknown): v is Settings =>
  !!v &&
  typeof v === 'object' &&
  KINDS.includes((v as Settings).kind) &&
  ['meals', 'elixirs', 'both'].includes((v as Settings).mode) &&
  ['balanced', 'maximize'].includes((v as Settings).algo) &&
  Number.isInteger((v as Settings).maxHearts) &&
  Number.isInteger((v as Settings).maxStamina);

const isInventory = (v: unknown): v is Inv =>
  !!v && typeof v === 'object' && Object.values(v).every((n) => Number.isInteger(n) && n >= 0);

type Theme = 'system' | 'light' | 'dark';
/** The workflow steps, in order: stock the pouch, declare armor upgrades, then cook. */
type Step = 'ingredients' | 'armor' | 'cook' | 'ancient';
const isStep = (v: unknown): v is Step => v === 'ingredients' || v === 'armor' || v === 'cook' || v === 'ancient';
/**
 * The Cook step's tabs. `effect` (Manual): top recipes for the picked effect. `all`: the best recipe for every
 * effect. `plan` (Optimized): what to cook to fill a loadout. `sell`: what to cook and sell for the most rupees.
 */
type ResultsView = 'effect' | 'all' | 'plan' | 'sell';
const isResultsView = (v: unknown): v is ResultsView => v === 'effect' || v === 'all' || v === 'plan' || v === 'sell';
const VIEW_LABELS: Record<ResultsView, string> = {
  effect: 'Manual',
  all: 'Best per effect',
  plan: 'Optimized',
  sell: 'Sell',
};
/** Page width. `auto` follows the window: wide on large screens, narrow otherwise. */
type Width = 'auto' | 'narrow' | 'wide';
const isWidth = (v: unknown): v is Width => v === 'auto' || v === 'narrow' || v === 'wide';
/** Where "Wide" becomes the default, and where the toggle starts to make a difference. */
const LARGE = '(min-width: 1280px)';

/** Kept out of the sale until the user says otherwise: fairies revive, dragon parts and stars make critical cooks. */
const DEFAULT_SELL_KEEP = INGREDIENTS.filter((i) => i.category === 'fairy' || i.category === 'dragon').map((i) => i.id);
const isIdList = (v: unknown): v is string[] =>
  Array.isArray(v) && v.every((id) => typeof id === 'string' && !!BY_ID[id]);

const isCount = (n: unknown, max = 99) => Number.isInteger(n) && (n as number) >= 0 && (n as number) <= max;
const isLoadout = (v: unknown): v is Loadout => {
  if (!v || typeof v !== 'object') return false;
  const { preset, targets } = v as Loadout;
  return (
    (preset === null || PRESETS.some((p) => p.id === preset)) &&
    Array.isArray(targets) &&
    targets.every(
      (t) =>
        !!t &&
        KINDS.includes(t.kind) &&
        isCount(t.count) &&
        isCount(t.have) &&
        (t.minLevel === undefined || (isCount(t.minLevel, 3) && t.minLevel > 0)) &&
        (t.minBonusHearts === undefined || isCount(t.minBonusHearts, 30)),
    )
  );
};
const isArmorId = (id: string) => ARMOR_IDS.has(id) || !!PIECE_BY_ID[id];
const isArmor = (v: unknown): v is ArmorState =>
  !!v &&
  typeof v === 'object' &&
  !Array.isArray(v) &&
  Object.entries(v).every(
    ([id, e]) =>
      isArmorId(id) &&
      !!e &&
      isCount((e as ArmorEntry).level, MAX_LEVEL) &&
      isCount((e as ArmorEntry).goal, MAX_LEVEL) &&
      (e as ArmorEntry).goal >= (e as ArmorEntry).level,
  );
/** Owned armor used to be a list of piece ids, before upgrade levels were tracked. */
const migrateArmor = (v: unknown): ArmorState | undefined =>
  Array.isArray(v)
    ? Object.fromEntries(
        v.filter((id) => typeof id === 'string' && isArmorId(id)).map((id) => [id, { level: 0, goal: 0 }]),
      )
    : undefined;

const DEFAULT_CRAFTING: Crafting = { rupees: 0, arrows: 0, want: {} };
const isCrafting = (v: unknown): v is Crafting =>
  !!v &&
  typeof v === 'object' &&
  isCount((v as Crafting).rupees, 999_999) &&
  isCount((v as Crafting).arrows, 999) &&
  !!(v as Crafting).want &&
  typeof (v as Crafting).want === 'object' &&
  Object.entries((v as Crafting).want).every(([id, n]) => !!RECIPE_BY_ID[id] && isCount(n));
const isBool = (v: unknown): v is boolean => typeof v === 'boolean';

type Undo = {
  before: Inv;
  loadoutBefore?: Loadout;
  armorBefore?: ArmorState;
  craftingBefore?: Crafting;
  message: ReactNode;
};

export default function App() {
  const [settings, setSettings] = usePersistentState<Settings>('settings', DEFAULT_SETTINGS, isSettings);
  const [inventory, setInventory] = usePersistentState<Inv>('inventory', {}, isInventory);
  const [theme, setTheme] = usePersistentState<Theme>('theme', 'system');
  const [view, setView] = usePersistentState<ResultsView>('results-view', 'effect', isResultsView);
  const [savedStep, setStep] = usePersistentState<Step | null>(
    'step',
    null,
    (v): v is Step | null => v === null || isStep(v),
  );
  const [width, setWidth] = usePersistentState<Width>('width', 'auto', isWidth);
  const large = useMediaQuery(LARGE);
  const wide = width === 'wide' || (width === 'auto' && large);
  const [loadout, setLoadout] = usePersistentState<Loadout>('loadout', loadoutFromPreset(PRESETS[0].id), isLoadout);
  const [armor, setArmor] = usePersistentState<ArmorState>('armor', {}, isArmor, migrateArmor);
  const [holdOn, setHoldOn] = usePersistentState<boolean>(
    'armor-hold',
    true,
    (v): v is boolean => typeof v === 'boolean',
  );
  const [sellKeep, setSellKeep] = usePersistentState<string[]>('sell-keep', DEFAULT_SELL_KEEP, isIdList);
  const [sellReserve, setSellReserve] = usePersistentState<boolean>(
    'sell-reserve',
    true,
    (v): v is boolean => typeof v === 'boolean',
  );
  const [crafting, setCrafting] = usePersistentState<Crafting>('crafting', DEFAULT_CRAFTING, isCrafting);
  // Off by default: ancient parts are worth more crafted than cooked into elixirs.
  const [useAncient, setUseAncient] = usePersistentState<boolean>('use-ancient', false, isBool);
  const [undo, setUndo] = useState<Undo | null>(null);

  useEffect(() => {
    if (theme === 'system') delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    if (!undo) return;
    const t = setTimeout(() => setUndo(null), 8000);
    return () => clearTimeout(t);
  }, [undo]);

  const update = <K extends keyof Settings>(key: K, value: Settings[K]) => setSettings((s) => ({ ...s, [key]: value }));

  const setCount = useCallback(
    (id: string, n: number) =>
      setInventory((inv) => {
        const next = { ...inv };
        if (n > 0) next[id] = n;
        else delete next[id];
        return next;
      }),
    [setInventory],
  );

  // Everything owned (ingredients, ores, wood…); a stable object avoids needless re-runs.
  const owned = useMemo(
    () => Object.fromEntries(Object.entries(inventory).filter(([id, n]) => n > 0 && ITEM_BY_ID[id])),
    [inventory],
  );
  // Materials saved for armor upgrades are held back, and the optimizer only sees the cooking ingredients left.
  const needs = useMemo(() => materialsNeeded(armor), [armor]);
  const { available: left, held } = useMemo(
    () => (holdOn ? withhold(owned, needs) : { available: owned, held: {} }),
    [owned, needs, holdOn],
  );
  const available = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(left).filter(([id]) => BY_ID[id] && (useAncient || !ANCIENT_PARTS.includes(id))),
      ),
    [left, useAncient],
  );
  const hasInventory = Object.keys(owned).some((id) => BY_ID[id]);
  const step = savedStep ?? (hasInventory ? 'cook' : 'ingredients');
  const cooking = hasInventory && step === 'cook';
  const state = useOptimizer('optimize', available, settings, cooking && view === 'effect');
  // The selected effect doesn't change the per-effect overview, so it doesn't trigger a re-run.
  const { mode, useSpecial, algo, maxHearts, maxStamina } = settings;
  const overviewSettings = useMemo<Settings>(
    () => ({ kind: 'neutral', mode, useSpecial, algo, maxHearts, maxStamina }),
    [mode, useSpecial, algo, maxHearts, maxStamina],
  );
  const overview = useOptimizer('suggest', available, overviewSettings, cooking && view === 'all');
  const ownedArmor = useMemo(() => Object.keys(armor), [armor]);
  const planInput = useMemo<PlanInput>(
    () => ({ targets: loadout.targets, armor: ownedArmor }),
    [loadout.targets, ownedArmor],
  );
  const planned = useOptimizer('plan', available, overviewSettings, cooking && view === 'plan', planInput);
  const sellInput = useMemo<SellInput>(
    () => ({ keep: sellKeep, plan: sellReserve ? planInput : null }),
    [sellKeep, sellReserve, planInput],
  );
  const forSale = useOptimizer('sell', available, overviewSettings, cooking && view === 'sell', sellInput);

  const openEffect = (k: Kind) => {
    update('kind', k);
    setView('effect');
  };

  /** The cooking plan's armor chips: owned pieces keep their levels, new ones start at base with no goal. */
  const setOwnedArmor = (ids: string[]) =>
    setArmor((a) => Object.fromEntries(ids.map((id) => [id, a[id] ?? { level: 0, goal: 0 }])));

  const take = (inv: Inv, items: Iterable<readonly [string, number]>) => {
    const next = { ...inv };
    for (const [id, n] of items) {
      if (!ITEM_BY_ID[id]) continue;
      const left = (next[id] ?? 0) - n;
      if (left > 0) next[id] = left;
      else delete next[id];
    }
    return next;
  };

  /** One Great Fairy upgrade done: raise the level and take that tier's ingredients out of the inventory. */
  const upgraded = (pieceId: string) => {
    const piece = PIECE_BY_ID[pieceId];
    const entry = armor[pieceId];
    if (!piece || !entry || entry.level >= MAX_LEVEL) return;
    const level = entry.level + 1;
    setUndo({
      before: inventory,
      armorBefore: armor,
      message: (
        <>
          Upgraded <strong>{piece.name}</strong> to ★{level}
        </>
      ),
    });
    setArmor((a) => ({ ...a, [pieceId]: { level, goal: Math.max(level, entry.goal) } }));
    setInventory((inv) => take(inv, piece.tiers[level - 1]));
  };

  const sold = (recipe: Recipe, price: number) => {
    const before = inventory;
    setInventory((inv) => take(inv, Object.entries(recipe)));
    const label = Object.entries(recipe)
      .map(([id, n]) => (n > 1 ? `${BY_ID[id].name} ×${n}` : BY_ID[id].name))
      .join(', ');
    setUndo({
      before,
      message: (
        <>
          Sold <strong>{label}</strong> for {price.toLocaleString()} rupees
        </>
      ),
    });
  };

  /** One Ancient Oven craft: spend its parts, arrows and rupees; new Ancient armor joins the owned armor. */
  const crafted = (id: string) => {
    const r = RECIPE_BY_ID[id];
    if (!r || craftable(r, left, crafting) === 0) return;
    const addsArmor = isArmorRecipe(r) && !armor[r.item];
    setUndo({
      before: inventory,
      craftingBefore: crafting,
      armorBefore: addsArmor ? armor : undefined,
      message: (
        <>
          Crafted <strong>{r.name}</strong>
        </>
      ),
    });
    setInventory((inv) => take(inv, r.materials));
    const arrows = r.materials.find(([m]) => m === ARROW)?.[1] ?? 0;
    const wantLeft = (crafting.want[id] ?? 0) - 1;
    const want = { ...crafting.want };
    if (wantLeft > 0) want[id] = wantLeft;
    else delete want[id];
    setCrafting({ rupees: crafting.rupees - r.rupees, arrows: crafting.arrows - arrows, want });
    if (addsArmor) setArmor((a) => ({ ...a, [r.item]: { level: 0, goal: 0 } }));
  };

  /** The plan's on-hand counts back to 0: one target, or all of them. The loadout keeps its preset. */
  const clearHave = (target?: number) => {
    const hit = loadout.targets.filter((t, i) => t.have > 0 && (target === undefined || i === target));
    if (hit.length === 0) return;
    setUndo({
      before: inventory,
      loadoutBefore: loadout,
      message:
        target === undefined ? (
          <>Cleared every on-hand count</>
        ) : (
          <>
            Cleared <strong>{KIND_META[loadout.targets[target].kind].label}</strong> on hand
          </>
        ),
    });
    setLoadout((l) => ({
      ...l,
      targets: l.targets.map((t, i) => (target === undefined || i === target ? { ...t, have: 0 } : t)),
    }));
  };

  const cooked = (recipe: Recipe, planTarget?: number) => {
    const before = inventory;
    const loadoutBefore = planTarget === undefined ? undefined : loadout;
    if (planTarget !== undefined) {
      setLoadout((l) => ({
        ...l,
        targets: l.targets.map((t, i) => (i === planTarget ? { ...t, have: t.have + 1 } : t)),
      }));
    }
    setInventory((inv) => take(inv, Object.entries(recipe)));
    const label = Object.entries(recipe)
      .map(([id, n]) => (n > 1 ? `${BY_ID[id].name} ×${n}` : BY_ID[id].name))
      .join(', ');
    setUndo({
      before,
      loadoutBefore,
      message: (
        <>
          Cooked <strong>{label}</strong>
        </>
      ),
    });
  };

  const ThemeIcon = theme === 'light' ? Sun : theme === 'dark' ? Moon : Monitor;
  const nextTheme: Theme = theme === 'system' ? 'light' : theme === 'light' ? 'dark' : 'system';

  const itemCount = Object.values(owned).reduce((a, b) => a + b, 0);
  const upgrades = Object.entries(armor).filter(([id, e]) => PIECE_BY_ID[id] && e.goal > e.level).length;
  const canCraft = ANCIENT_RECIPES.filter((r) => craftable(r, left, crafting) > 0).length;
  const showAlgo = view === 'all' || view === 'plan' || (view === 'effect' && isTimed(settings.kind));

  return (
    <div className={`app ${wide ? 'is-wide' : 'is-narrow'}`}>
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden>
            🍲
          </span>
          <div>
            <h1>Simmer of the Wild</h1>
            <p>Breath of the Wild cooking optimizer · runs entirely on your device</p>
          </div>
        </div>
        <div className="topbar-actions">
          <div className="width-toggle">
            <Segmented<'narrow' | 'wide'>
              label="Page width"
              value={wide ? 'wide' : 'narrow'}
              onChange={(v) => setWidth(v === (large ? 'wide' : 'narrow') ? 'auto' : v)}
              options={[
                { value: 'narrow', label: 'Narrow', title: 'A single centred column' },
                { value: 'wide', label: 'Wide', title: 'Use the full width of the window' },
              ]}
            />
          </div>
          <button
            type="button"
            className="icon-btn theme"
            onClick={() => setTheme(nextTheme)}
            title={`Theme: ${theme} (click for ${nextTheme})`}
            aria-label={`Theme: ${theme}. Switch to ${nextTheme}`}
          >
            <ThemeIcon size={18} />
          </button>
        </div>
      </header>

      <nav className="steps-nav" aria-label="Steps">
        <Tabs<Step>
          label="Steps"
          variant="steps"
          idPrefix="step"
          value={step}
          onChange={setStep}
          tabs={[
            {
              value: 'ingredients',
              label: 'Ingredients',
              icon: <Backpack size={18} aria-hidden />,
              status: itemCount ? `${itemCount.toLocaleString()} item${itemCount === 1 ? '' : 's'}` : 'Empty pouch',
              title: 'Set what you carry',
            },
            {
              value: 'armor',
              label: 'Armor',
              icon: <Shield size={18} aria-hidden />,
              status: upgrades ? `Saving for ${upgrades} upgrade${upgrades === 1 ? '' : 's'}` : 'No upgrades',
              title: 'Armor you own, its level and the level you want',
            },
            {
              value: 'cook',
              label: 'Cook',
              icon: <CookingPot size={18} aria-hidden />,
              status: VIEW_LABELS[view],
              title: 'What to cook',
            },
            {
              value: 'ancient',
              label: 'Ancient crafting',
              icon: <Cog size={18} aria-hidden />,
              status: canCraft ? `${canCraft} craftable now` : 'Nothing craftable yet',
              title: "What Robbie's Ancient Oven can make from your parts and rupees",
            },
          ]}
        />
      </nav>

      <main className="step-panel" id="step-panel" role="tabpanel" aria-labelledby={`step-tab-${step}`}>
        {step === 'ingredients' && (
          <Inventory
            inventory={inventory}
            kind={settings.kind}
            held={held}
            needs={holdOn ? needs : []}
            onSet={setCount}
            onClear={() => setInventory({})}
          />
        )}

        {step === 'armor' && (
          <ArmorHold
            armor={armor}
            onArmor={setArmor}
            holdOn={holdOn}
            onHoldOn={setHoldOn}
            needs={needs}
            inventory={owned}
            held={held}
            onUpgrade={upgraded}
          />
        )}

        {step === 'ancient' && (
          <Ancient
            inventory={left}
            held={held}
            crafting={crafting}
            onCrafting={setCrafting}
            ownedArmor={new Set(ownedArmor)}
            useAncient={useAncient}
            onUseAncient={setUseAncient}
            onCraft={crafted}
          />
        )}

        {step === 'cook' && (
          <div className="cook">
            <section className="panel cook-settings" aria-label="Cooking settings">
              <div className="field">
                <span className="field-label">Dish type</span>
                <Segmented<Mode>
                  label="Dish type"
                  value={settings.mode}
                  onChange={(v) => update('mode', v)}
                  options={[
                    { value: 'meals', label: 'Meals', title: 'Food only — no critters or monster parts' },
                    { value: 'elixirs', label: 'Elixirs', title: 'Critters + monster parts' },
                    { value: 'both', label: 'Both' },
                  ]}
                />
              </div>
              <div className="link-stat">
                <span className="field-label">Heart containers</span>
                <Stepper
                  label="heart containers"
                  value={settings.maxHearts}
                  min={3}
                  max={30}
                  onChange={(v) => update('maxHearts', v)}
                  size="sm"
                />
                <HeartRow quarters={settings.maxHearts * 4} />
              </div>
              <div className="link-stat">
                <span className="field-label">Stamina</span>
                <Stepper
                  label="stamina"
                  value={settings.maxStamina}
                  min={5}
                  max={15}
                  onChange={(v) => update('maxStamina', v)}
                  size="sm"
                  format={(v) => `${Math.floor(v / 5)}${['', '⅕', '⅖', '⅗', '⅘'][v % 5]}`}
                />
                <WheelRow fifths={settings.maxStamina} />
              </div>
              <div className="cook-switches">
                <Switch checked={settings.useSpecial} onChange={(v) => update('useSpecial', v)}>
                  Use fairies, star fragments & dragon parts
                </Switch>
                <Switch checked={useAncient} onChange={setUseAncient}>
                  Use ancient materials
                </Switch>
              </div>
            </section>

            <section className="panel results-panel">
              <Tabs<ResultsView>
                label="Cook"
                idPrefix="cook"
                value={view}
                onChange={setView}
                tabs={[
                  { value: 'effect', label: VIEW_LABELS.effect, title: 'Pick an effect and see its top 3 recipes' },
                  { value: 'all', label: VIEW_LABELS.all, title: 'The best recipe for every effect' },
                  { value: 'plan', label: VIEW_LABELS.plan, title: 'What to cook to fill a loadout' },
                  { value: 'sell', label: VIEW_LABELS.sell, title: 'What to cook and sell for the most rupees' },
                ]}
              />
              <div className="cook-panel" id="cook-panel" role="tabpanel" aria-labelledby={`cook-tab-${view}`}>
                {view === 'effect' && (
                  <div className="effect-picker">
                    <div className="effects" role="radiogroup" aria-label="Effect">
                      {KINDS.map((k) => (
                        <button
                          key={k}
                          type="button"
                          role="radio"
                          aria-checked={settings.kind === k}
                          className="effect"
                          style={{ '--tone': `var(--k-${k})` } as React.CSSProperties}
                          onClick={() => update('kind', k)}
                          title={KIND_META[k].hint}
                        >
                          <KindIcon kind={k} size={20} />
                          <span>{KIND_META[k].label}</span>
                        </button>
                      ))}
                    </div>
                    <p className="hint">{KIND_META[settings.kind].hint}</p>
                  </div>
                )}
                {showAlgo && (
                  <div className="field field-inline">
                    <span className="field-label">Optimize for</span>
                    <Segmented<Algo>
                      label="Optimize for"
                      value={settings.algo}
                      onChange={(v) => update('algo', v)}
                      options={[
                        {
                          value: 'balanced',
                          label: 'Power, then thrift',
                          title: 'Max level, sensible duration, fewer ingredients',
                        },
                        { value: 'maximize', label: 'Power, then duration', title: 'Max level, longest duration' },
                      ]}
                    />
                  </div>
                )}
                {view === 'sell' ? (
                  <Sell
                    state={forSale}
                    inventory={available}
                    keep={sellKeep}
                    onKeep={setSellKeep}
                    reserve={sellReserve}
                    onReserve={setSellReserve}
                    hasInventory={hasInventory}
                    holding={Object.keys(held).length > 0}
                    onSold={sold}
                  />
                ) : view === 'plan' ? (
                  <Plan
                    state={planned}
                    loadout={loadout}
                    onLoadout={setLoadout}
                    armor={ownedArmor}
                    onArmor={setOwnedArmor}
                    settings={settings}
                    hasInventory={hasInventory}
                    onCook={cooked}
                    onClearHave={clearHave}
                  />
                ) : view === 'all' ? (
                  <Suggestions
                    state={overview}
                    settings={settings}
                    hasInventory={hasInventory}
                    onOpen={openEffect}
                    onCook={cooked}
                  />
                ) : (
                  <Results state={state} settings={settings} hasInventory={hasInventory} onCook={cooked} />
                )}
              </div>
            </section>
          </div>
        )}
      </main>

      <footer className="site-footer">
        <p>
          Unofficial fan project, not affiliated with or endorsed by Nintendo.{' '}
          <i>The Legend of Zelda: Breath of the Wild</i> is a trademark of Nintendo.
        </p>
        <p>
          Cooking rules re-implemented from <a href="https://github.com/SGrondin/botwr">SGrondin/botwr</a>{' '}
          (botwcooking.com). <a href="https://github.com/ingenite/simmer-of-the-wild">Source and credits</a> · MIT
          license
        </p>
      </footer>

      {undo && (
        <div className="toast" role="status">
          <span>{undo.message}</span>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => {
              setInventory(undo.before);
              if (undo.loadoutBefore) setLoadout(undo.loadoutBefore);
              if (undo.armorBefore) setArmor(undo.armorBefore);
              if (undo.craftingBefore) setCrafting(undo.craftingBefore);
              setUndo(null);
            }}
          >
            <Undo2 size={15} aria-hidden /> Undo
          </button>
        </div>
      )}
    </div>
  );
}
