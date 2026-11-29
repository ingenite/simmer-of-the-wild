# Simmer of the Wild 🍲

**A Breath of the Wild cooking optimizer that runs entirely in your browser.**
Enter what's in your pouch, pick an effect, and the best recipes update instantly.

**▶ Use it: [ingenite.github.io/simmer-of-the-wild](https://ingenite.github.io/simmer-of-the-wild/)**

[![CI](https://github.com/ingenite/simmer-of-the-wild/actions/workflows/ci.yml/badge.svg)](https://github.com/ingenite/simmer-of-the-wild/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

> Unofficial fan project. Not affiliated with, endorsed by, or sponsored by Nintendo.
> *The Legend of Zelda: Breath of the Wild* is a trademark of Nintendo.

It's a TypeScript rebuild of the optimizer behind [botwcooking.com](https://botwcooking.com/)
([SGrondin/botwr](https://github.com/SGrondin/botwr)), with a modernized interface and a few new tools.
There's no server and no account: your inventory and settings are saved in your browser's `localStorage`.

## Features

- **Best recipes for an effect.** The top three distinct results, preferring recipes that use less of your stash.
  Meals, Elixirs or Both, enforced on every final dish.
- **All effects overview.** The best dish you can make right now for each effect, side by side.
- **Cooking plan.** Pick a loadout preset (early game, Hyrule Castle, Trial of the Sword…), edit the targets,
  and get an ordered list of dishes to cook from what you own. Armor you own skips climate and shock targets.
- **Armor upgrade hold.** Mark your armor and the level you're aiming for, and the ingredients the Great Fairies
  will need are kept out of every recipe.
- **Cook to sell.** What to cook from your spare ingredients for the most rupees, using the game's sale-price
  formula. You can keep ingredients out of the sale, and keep what your cooking plan needs.
- **"I cooked this"** takes the ingredients out of your inventory, with undo.
- Results recompute automatically in a Web Worker. Light and dark themes, keyboard accessible, works at phone widths.

Breath of the Wild only. Tears of the Kingdom ingredients and mechanics are not included.

### What changed vs. the original

The original's Meals/Elixirs switches could silently flip each other, and every click wiped the results until
you pressed Cook again. Here it's one segmented control (Meals · Elixirs · Both) that always has exactly one mode
selected, and the engine checks the cooked dish against it too. There's no Cook button: results follow your inventory.

## Development

Requires Node.js 20.19 or newer.

```sh
npm install
npm run dev        # http://127.0.0.1:5173
npm test           # engine tests (vitest)
npm run build      # type-check + production build into dist/
npm run preview    # serve the build at http://127.0.0.1:4173/simmer-of-the-wild/
```

- `src/engine/`: pure TypeScript game logic. Ingredient data, `cook()` (the game's formulas), the optimizer,
  the loadout planner, the armor hold and the sell planner. `cook.test.ts` ports the original's test cases, several verified in game.
- `src/components/`: the React UI.
- `research/`: sourced game data (loadouts, sell prices, armor upgrades, Ancient Tech Lab) with citations.

[CLAUDE.md](CLAUDE.md) has a fuller architecture tour. Contributions are welcome: see [CONTRIBUTING.md](CONTRIBUTING.md).

Every push to `main` is tested, built and deployed to GitHub Pages by [the CI workflow](.github/workflows/ci.yml).

## Credits

- **[SGrondin/botwr](https://github.com/SGrondin/botwr)** (botwcooking.com) by Simon Grondin. This app is closely
  based on that work: its cooking model, optimizer design and test cases. botwr has no license, so no code, data
  files or images were copied. The logic was re-implemented in TypeScript, and ingredients are shown as emoji.
- **Game data sources** used in `research/` (each file lists exact URLs and terms):
  - [zeldaret/botw](https://github.com/zeldaret/botw) decompilation (cooking price formula)
  - [leoetlino/botw](https://github.com/leoetlino/botw) parameter dump (recipes, prices, shops)
  - [Pistonite/botw-recipe](https://github.com/Pistonite/botw-recipe) (MIT; item prices and cook data)
  - [MrCheeze/botw-tools](https://github.com/MrCheeze/botw-tools) (actor names)
  - [Zelda Wiki](https://zeldawiki.wiki/) (CC BY-SA)
  - [Zelda Dungeon](https://www.zeldadungeon.net/) (CC BY-NC-SA)
  - Guides and forums, paraphrased: Game Rant, GameFAQs, Shacknews, Thonky, Gamer Guides, RPG Site, TheGamer,
    GameWith, Prima, Game8.
- **[Lucide](https://lucide.dev/)** icons (ISC license).
- Built with [React](https://react.dev/), [Vite](https://vite.dev/), [TypeScript](https://www.typescriptlang.org/)
  and [Vitest](https://vitest.dev/).

## License

The code is [MIT](LICENSE). The license covers this project's code only: game facts and numbers in `research/`
come from the sources listed there, each under its own terms. Game names and terms belong to Nintendo.
