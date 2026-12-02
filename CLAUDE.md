# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Simmer of the Wild (formerly Hyrule Kitchen): a local-only Breath of the Wild cooking optimizer (React 18 + TypeScript + Vite, no backend). Public at https://github.com/ingenite/simmer-of-the-wild, deployed to GitHub Pages at https://ingenite.github.io/simmer-of-the-wild/ by `.github/workflows/ci.yml` (tests + build on PRs, deploy on `main`). `vite.config.ts` sets `base: '/simmer-of-the-wild/'` for build and preview only.
It is a TypeScript rebuild of the OCaml optimizer behind botwcooking.com ([SGrondin/botwr](https://github.com/SGrondin/botwr)). That repo has no license, so its logic and game data were re-implemented rather than copied, and its ingredient images are not used: ingredients are shown as emoji. The scope is BotW only. The original's Tears of the Kingdom ingredients, Sunny/gloomy-heart logic and game toggle were intentionally left out.

## Commands

```powershell
npm run dev                                  # Vite dev server on http://127.0.0.1:5173 (also the "dev" entry in .claude/launch.json)
npm test                                     # vitest run (engine tests)
npx vitest run -t "honors the Meals"         # run a single test by name
npx tsc -b                                   # type-check (strict, noUnusedLocals/Parameters)
npm run build                                # tsc -b && vite build -> dist/
npm run preview                              # serve dist/ on 127.0.0.1:4173/simmer-of-the-wild/
npm run lint                                 # ESLint (typescript-eslint + react-hooks), eslint.config.js
npm run format                               # Prettier --write; CI runs `npm run format:check`
```

CI runs lint, format check, tests and build in the "Test and build" job (the ruleset requires that job name). Prettier is set to 120 columns and single quotes. One-row-per-entry data tables (`ARMOR_PIECES`, `GAME_ORDER_NAMES`, `ARMOR_SETS`, `PRESETS`) are `// prettier-ignore` so they stay diffable against `research/`.

## Architecture

**Engine (`src/engine/`, pure TS, no React)**: this is where the game logic lives. Anything that changes cooking results must keep `cook.test.ts` passing; its expected values are ported from the original's test-suite, and several of them were verified in game.

- `data.ts`: the ingredient table. Hearts are in **quarter hearts**, durations in **seconds**. `points` means something different per kind: bonus hearts for Hearty, fifths of a wheel for Energizing, quarters for Enduring, potency points for timed effects. `hearts`/`heartsNext` and `duration`/`durationNext` model "diminishing" ingredients, whose first copy differs from later copies (for example, eggs and spices add more duration on the first copy, and dragon parts add hearts only on the first copy). An ingredient's position in `defs` becomes its `rank` (weakest to strongest within a family), and the optimizer relies on that order. `OTHER_MATERIALS` are inventory items the optimizer never cooks (ores, wood, Monster Extract); `ITEM_BY_ID` covers both tables. `GAME_ORDER` is the in-game "Sort" order of the Materials pouch, derived from the decompiled comparator (category, then raw HP, then actor `sortKey`); `byGameOrder` sorts any list of item ids by it, and a test asserts it lists every item exactly once. Ingredient ids are slugs of the names, and they are the keys of the persisted inventory, so renaming an ingredient breaks saved data.
- `cook.ts`: `cook(recipe)` implements the game's formulas: how categories combine (food/spice/critter/monster/fairy/dragon, which decides Meal, Elixir, Tonic or Dubious), effect cancellation, potency thresholds (`LEVELS`), and critical-cook bonuses from dragon parts and star fragments.
- `optimize.ts` has three stages:
  1. `candidates()` prunes the inventory into a meal pool and an elixir pool. It caps copies per ingredient and keeps only the best fillers, dragon parts and monster parts, which keeps the search small. This is a close port of the original's `filter`, quirks included.
  2. `forEachCombination()` enumerates every multiset of 1–5 ingredients from each pool.
  3. `scoreMeal()` scores each dish. It keeps the top 3 distinct score tiers, breaks ties by `rarity` (the sum of used/owned, so recipes that use less of your stash win), and returns 3 results.
     The Meals/Elixirs/Both `mode` is enforced twice: in candidate selection, and again on the cooked dish through `matchesMode()`. Keep both. A broken Meals/Elixirs toggle was the main bug in the original site.
     `suggest()` runs `optimize()` once per effect (`KINDS` in `types.ts`) and returns each effect's top result, for the "All effects" overview.
- `loadouts.ts`: preset loadouts (targets of `{kind, count, minLevel?, minBonusHearts?, skipIf?}`, in priority order) transcribed from `research/cooking-loadouts.json` (a test keeps them in sync), plus `ARMOR_SETS`, the armor whose ownership skips climate/shock targets.
- `plan.ts`: `plan()` fills a loadout greedily. Targets are served in order from a simulated inventory, so earlier targets get first pick. A target with a threshold takes the qualifying dish with the fewest non-plain ingredients (stretches the count; no padding elixirs with monster parts); one without takes the optimizer's top dish (plain Hearts dishes try plain food first). Each target reports planned/need, armor skips, and shortfalls.
- `armor.ts`: Great Fairy upgrade materials for 71 armor pieces (`ARMOR_PIECES`, transcribed from `research/armor-upgrades.json`; a test keeps them in sync), plus the armor hold. `materialsNeeded(armor)` sums the tiers from each owned piece's `level` up to its `goal`, and `withhold(inv, needs)` splits the inventory into `available` and `held`. App passes `available` to every optimizer task, so recipes, the overview and the plan never spend upgrade ingredients. App withholds from every owned item (gems and flint included), then hands the optimizer only the cooking ingredients left.
- `sell.ts`: cook-to-sell. `dishPrice(recipe)` is the game's sale-price formula (sell prices × a multiplier for 1–5 ingredients as float32, truncated, rounded **up** to 10, capped at the summed buying prices, min 2; junk is 2; dragon parts/stars count 1; effects don't matter). `sellPlan()` packs the sellable inventory (minus `keep` ids and, optionally, what `plan()` would use) into valid pots: a meal needs a food, an elixir needs a critter and a monster part, dragon parts sell raw. It cooks the most valuable units in full pots of 5, then a local search (on the 200 cheapest pots) collects round-up and cap gains: a cheap ingredient cooked alone can beat a 5-pot (one Acorn sells for 8). A test checks it against a brute-force optimum. Prices are in `prices.ts`, transcribed from `research/sell-prices.json` (a test keeps them in sync).
- `worker.ts`: runs `optimize()`, `suggest()`, `plan()` or `sellPlan()` (the job's `task`) in a Web Worker.

**UI (`src/`)**

- `App.tsx` owns all state: `settings`, `inventory`, `theme`, the results view, the plan's `loadout` (targets with dishes on hand), owned `armor` (`{level, goal}` per piece; the plan's armor chips and the armor hold share it, and an older list-of-ids value is migrated) and the hold on/off switch, each persisted with `usePersistentState` (localStorage keys prefixed `hyrule-kitchen:`, kept from the old name so saved data survives, with validators that fall back to defaults when saved data is bad). The inventory view choice is persisted inside `Inventory.tsx`.
- `hooks/useOptimizer.ts` (one instance, and worker, per task; App only enables the one whose results view is showing) re-runs the worker, debounced, whenever the owned inventory or settings change. There is no Cook button. A newer request always wins: an in-flight job is terminated and its stale result is ignored, matched by job id.
- `components/`: `Controls.tsx` holds shared Segmented, Switch and Stepper controls; Segmented is a proper radiogroup with arrow-key support. `Results.tsx` renders recipe cards, `Suggestions.tsx` the per-effect overview (click a row to open that effect), `Sell.tsx` the cook-to-sell view (rupee total, dishes and raw sales with "Sold" + Undo, what-to-sell chips persisted as `sell-keep`, a switch to keep the plan's ingredients), `Plan.tsx` the cooking plan (preset picker, editable targets, armor, ordered steps; "Cooked" there also adds one to the target's on-hand count, and Undo reverts both), `Armor.tsx` the armor-upgrades panel (pick pieces, level and goal stars, materials still needed, an "upgraded" button that takes a tier's ingredients out with Undo), `Inventory.tsx` the ingredient tiles (which also show what's held for armor), and `Icons.tsx` the effect icons (lucide) plus custom quarter-heart and fifth-wheel SVGs.
- `styles.css` is a single stylesheet using CSS variables on `:root`. Dark mode is defined twice: under `prefers-color-scheme` (skipped when the theme is forced to light) and under `:root[data-theme='dark']`. Each effect has a `--k-<kind>` color token.

**Research (`research/`)**: web-sourced game data with citations, gathered for planned features: cooking loadouts, ingredient sell/buy prices and the dish sale-price formula, armor upgrade materials, Ancient Tech Lab recipes. JSON uses `data.ts` ingredient ids. Read `research/README.md` for completeness and open questions before building on it.
