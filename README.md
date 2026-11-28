# Hyrule Kitchen

A local-only, modernized Breath of the Wild cooking optimizer, rebuilt from the cooking rules of
[botwcooking.com](https://botwcooking.com/) ([SGrondin/botwr](https://github.com/SGrondin/botwr)).

Enter what's in your pouch, pick an effect, and the best three recipes update instantly.
Everything runs in your browser. Your inventory and settings are saved to `localStorage`.

## Run

```powershell
npm install
npm run dev        # http://127.0.0.1:5173
```

Other scripts: `npm test` (engine tests), `npm run build` and then `npm run preview` (production build).

## What changed vs. the original

- **Meals / Elixirs is now one segmented control (Meals · Elixirs · Both).** In the original, two
  linked switches could silently flip each other, every click wiped the results until you pressed
  Cook again, and the click target was a wrapper around an unclickable checkbox. Now exactly one
  mode is always selected, and the engine also checks every final dish against that mode.
- Results recompute automatically (debounced, in a Web Worker) whenever anything changes.
- Inventory tiles with search, an "owned only" filter, jump links, typed quantities, and
  highlights for the ingredients that matter for the chosen effect.
- "I cooked this" removes the ingredients from your inventory, and you can undo it.
- Light and dark themes, keyboard accessible, works at phone widths.
- Breath of the Wild only. The original's Tears of the Kingdom data and gloomy-heart logic are left out.

## Layout

- `src/engine/`: ingredient data, `cook()` (game formulas), the optimizer, and the worker.
  `cook.test.ts` ports the original's test cases, several of which were verified in game.
- `src/components/`: UI.
