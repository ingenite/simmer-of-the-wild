# Contributing

Thanks for helping! Bug reports, wrong-recipe reports, ideas and pull requests are all welcome.

## Reporting a wrong recipe

The most useful reports include the exact ingredients, what the app predicted, and what the game actually
cooked (a screenshot helps). Use the **Bug report** issue template.

## Making a change

1. Fork the repo and create a branch from `main`.
2. `npm install`, then `npm run dev` to run the app at http://127.0.0.1:5173.
3. Make your change. Keep it focused: one fix or feature per pull request.
4. Run `npm run lint`, `npm run format:check`, `npm test` and `npm run build` (the build includes the strict
   type-check). All must pass; `npm run format` fixes formatting.
5. Open a pull request and fill in the template.

All pull requests are reviewed and approved by the maintainer before merging, and CI must pass.
For first-time contributors, the maintainer has to approve the CI run before it starts, so don't worry if
checks look stuck at first. Pull requests are squash-merged.

## Ground rules for game logic

- Anything that changes cooking results must keep `src/engine/cook.test.ts` passing. If you change an expected
  value, explain why and cite a source or an in-game check.
- Units in `src/engine/data.ts`: hearts are in **quarter hearts** and durations in **seconds**.
- An ingredient's position in `data.ts` sets its rank, and its id is a key in people's saved inventories.
  Don't reorder or rename ingredients without a good reason and a migration.
- Game data you add should be sourced. Record facts and numbers with the URL; don't copy prose or images.
  See `research/README.md` for how sources are tracked.
- Please don't copy code, data files or images from [SGrondin/botwr](https://github.com/SGrondin/botwr): it has
  no license.

## Style

Formatting is [Prettier](https://prettier.io) (`npm run format`) and linting is [ESLint](https://eslint.org)
(`npm run lint`), both checked in CI. Hand-aligned data tables are marked `// prettier-ignore`; keep new rows in
the same one-row-per-entry shape. Beyond that, match the surrounding code: TypeScript strict mode, functional
React components, and CSS variables in `src/styles.css` (check both light and dark themes and phone width).

By contributing, you agree that your contributions are licensed under the [MIT License](LICENSE) and that you
will follow the [Code of Conduct](CODE_OF_CONDUCT.md).
