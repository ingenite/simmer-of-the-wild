# research/

This folder holds web and datamine research for Simmer of the Wild features. `src/` only reads it from tests that keep transcribed copies in sync (`src/engine/loadouts.ts`, `src/engine/armor.ts`, `src/engine/ancient.ts`).

- All data was accessed on **2026-11-28**.
- Ingredient references use the ids from `src/engine/data.ts`. Materials that are not in `data.ts` use a proposed slug built with the same rule, and each file lists them under `notInDataTs` or `materialsNotInDataTs`.
- Every dataset records its source URLs, licenses and confidence.
- Only facts and numbers are recorded; prose from the sources is not copied.

| File | Serves planned feature | Completeness |
|---|---|---|
| `cooking-loadouts.md` / `.json` | **Cooking plan** (target loadouts) | 5 editable presets: `early-game`, `mid-game`, `hyrule-castle`, `endgame-master-mode`, `trial-of-the-sword`. The JSON also has an armor-coverage table and skip conditions. Effect caps and climate thresholds are sourced from Zelda Wiki. **All counts are editorial**, because no source gives per-stage counts. |
| `sell-prices.md` / `.json` | **Sell optimizer** | Complete for all 139 ingredients: `sell` and `buyBase`, plus shop listings for 61 of them. The sale-price formula is verified against the decompiled game code, with 10 test vectors. |
| `armor-upgrades.md` / `.json` | **Armor material hold** | Complete: 71 upgradable pieces with tiers 1–4, defense per tier (missing for 6 pieces), and the crafting cost of the base piece where one exists. |
| `ancient-lab.md` / `.json` | **Ancient crafting report** | Complete: 11 Ancient Oven recipes, with materials and rupees. |

Shared schema for #3 and #4: `{ materials: [{ id, qty }], rupees }`. It appears in `armor-upgrades.json` (`pieces[].tiers[]` and `pieces[].craft`) and in `ancient-lab.json` (`recipes[]`).

## Main sources

- **Datamines.** Their licenses are noted in each file. Where they disagree with the wikis, they are preferred, and the disagreement is recorded.
  - [zeldaret/botw](https://github.com/zeldaret/botw) decompilation, for the cooking price formula.
  - [leoetlino/botw](https://github.com/leoetlino/botw) parameter dump, for recipes, CreatingPrice and shop data.
  - [Pistonite/botw-recipe](https://github.com/Pistonite/botw-recipe) (MIT), for item prices and CookData.
  - [MrCheeze/botw-tools](https://github.com/MrCheeze/botw-tools), for actor names.
- **Zelda Wiki** (zeldawiki.wiki, CC BY-SA), read through its MediaWiki API, because the HTML pages are behind a Cloudflare check.
- **Guides and forums**, paraphrased: Gamerant, GameFAQs (only one thread was readable), Shacknews, Thonky, Gamer Guides, RPG Site, TheGamer, and web-search summaries of GameWith, Prima, Zelda Dungeon and Game8.
- **Not used:**
  - **zelda.fandom.com** returned HTTP 402.
  - **Reddit** cannot be reached by the search tool.
  - Most **GameFAQs** and **Game8** pages were blocked.

## Notable disagreements

- **Sell-price cap.** There is **no 999 cap**. The real cap is the sum of the ingredients' buying prices, which only applies to cheap dishes (for example, 1 Acorn sells for 8).
- **Armor upgrades: Zelda Wiki disagrees with the datamine on 8 pieces.**
  - Hero of Time set: amber 1/3/5/10 on the wiki vs 3/5/15/30 in the datamine.
  - Hero of Winds set: opal 1/3/5/10 vs 3/5/10/20.
  - Soldier's Armor and Soldier's Greaves, tier 3: 2+2 vs 1 Hinox Guts + 3 Lizalfos Tail.
  - In each case a third source sided with the datamine.
- **Datamine CreatingPrice on upgrades.** It lists 3000–6000 rupees on the Ancient set and Divine Helm upgrade tiers, while the wiki shows no rupee cost. The JSON records `rupees: 0` and keeps the datamine value separately.
- **Snowquill cold resistance.** The Snowquill set page claims "level 3", but the effect caps at 2.

## Open questions

- **Cooking plan.**
  - Per-stage counts are editorial and need the user's judgment.
  - It is unverified whether food and armor effect levels add up (Zelda Wiki says so only for two set bonuses).
  - Per-piece levels for Snowquill, Flamebreaker, Warm Doublet and the gem jewelry are unverified.
  - It is unverified whether a new timed food effect replaces the active one.
- **Sell optimizer.**
  - Shop coverage is limited to what the wiki transcribes.
  - Monster Extract's buying price is unknown.
  - The test vectors were computed by a guide author, not taken from in-game screenshots. The formula itself comes from the decompiled code.
- **Armor.**
  - The rule that tier N needs N Great Fairies comes from guide summaries only.
  - Per-level defense is missing for the Barbarian pieces and the Fierce Deity Boots.
- **Ancient lab.**
  - The item unlock order is unknown.
  - The dump contains a Hateno shop file whose use in game is unconfirmed.
