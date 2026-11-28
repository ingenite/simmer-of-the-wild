# Sell prices

Feature: **sell optimizer**, the planned feature that suggests what to cook to sell for the most rupees.
Machine-readable data: [`sell-prices.json`](sell-prices.json). It covers all 139 `data.ts` ingredients, plus gems, Monster Extract and wood under `notInDataTs`.
Accessed 2026-11-28.

## Cooked-dish sale price: verified formula

The primary source is the decompiled game code: `CookingMgr::cookCalcItemPrice` in
[zeldaret/botw `src/Game/Cooking/cookManager.cpp`](https://github.com/zeldaret/botw/blob/master/src/Game/Cooking/cookManager.cpp).
The multipliers come from the game's CookData (`num_material_multiplier`), as dumped in [Pistonite/botw-recipe `research/output/cookdata-system.yaml`](https://github.com/Pistonite/botw-recipe/tree/main/research/output) (MIT).

```
sum  = Σ itemSellingPrice over every ingredient copy      (Star Fragment and dragon parts count 1 each)
n    = number of copies (1..5)
p    = trunc(float32(mult[n-1]) * sum)    mult = [1.5, 1.8, 2.1, 2.4, 2.8]  (float32: 1.79999995, 2.0999999, 2.4000001, 2.79999995)
if p >= 1 and p % 10 != 0:  p += 10 - p % 10                 (round UP to the next multiple of 10)
p    = min(p, cap)    cap = Σ itemBuyingPrice ("buyBase") over every copy (Star Fragment / dragon parts add 1)
p    = max(p, 2)
Fairy Tonic, Dubious Food, Rock-Hard Food: always 2
```

What this confirms or corrects about the recollected formula:

- **The multipliers 1.5 / 1.8 / 2.1 / 2.4 / 2.8 are correct.**
- **Rounding:** truncate, then round **up** to a multiple of 10. Zelda Wiki says the same thing: "round down to the next whole number, then round up to the nearest tens digit".
- **There is no 999 cap.** Five-ingredient Lynel Guts elixirs sell for over 2000.
- **There is a hidden cap: the sum of the ingredients' buying prices.** In practice it only applies to cheap dishes, where rounding up to 10 overshoots. Zelda Wiki's example of Sautéed Nuts from a single Acorn selling for 8 shows it: 2 × 1.5 = 3, rounded up to 10, capped at the Acorn's buying price of 8.
- **The minimum price is 2.** Fairy Tonic, Dubious Food and Rock-Hard Food are always 2. (In the code, a failure with a missing config gives 1; that should not happen in normal play.)
- **Effects do not matter.** Neither do potency, hearts or a critical cook: the price depends on the ingredient list only. Meals and elixirs use the same rule. Monster parts in elixirs count at their full sell price.
- **Dragon parts and Star Fragments count as 1 rupee** (actor tag `CookLowPrice`), even though they sell raw for 150–300.
- **Roasted and frozen foods** have fixed prices of their own. They are not covered here, but they are in the Pistonite dump.

## Ingredient prices

- `sell`: the datamined `itemSellingPrice` (Pistonite `actor-data.yaml`, MIT). It is **identical to Zelda Wiki's [Materials in BotW](https://zeldawiki.wiki/wiki/Materials_in_Breath_of_the_Wild) for all 139 ingredients** (CC BY-SA).
- `buyBase`: the datamined `itemBuyingPrice`. It is the cap input above, and it matches the shelf price at most shops. For most items it is 4 × sell, but not all: for example, Silent Princess is 30 vs 10, Rock Salt 12 vs 2, and Moblin Fang 45 vs 12.
- `buy[]`: the shops that Zelda Wiki transcribes with `{{Wares|game=BotW}}`. 168 shop pages were scanned and 61 ingredients have listings. Prices that differ from buyBase:
  - Chumin sells Hearty Durian for **50** (buyBase 60).
  - Lurelin Village Store sells Mighty Porgy, Armored Porgy and Ironshell Crab for **20** (buyBase 40 / 40 / 32).
  - An item with no `buy[]` is not necessarily unsold anywhere; the wiki's shop coverage may be incomplete. The shop name "Stall" is ambiguous on the wiki.
- **Do not use** the Zelda Wiki infobox "cost" field: on many pages it just repeats the sell value.

## Worked examples (test vectors, all reproduced by the formula)

| Ingredients | Expected | Source |
|---|---|---|
| 1 Acorn | 8 | Zelda Wiki (stated, shows the cap) |
| 4 Lynel Guts + Energetic Rhino Beetle | 2330 | Gamertag Mythras guide, computed by the author |
| 4 Molduga Guts + Energetic Rhino Beetle | 1320 | same |
| 4 Hinox Guts + Energetic Rhino Beetle | 980 | same |
| 4 Ancient Core + Energetic Rhino Beetle | 980 | same |
| 1 Lynel Guts + Energetic Rhino Beetle | 420 | same |
| 4 Lynel Guts + Hot-Footed Frog | 2250 | same |
| 5 Raw Gourmet Meat | 490 | same |
| 5 Big Hearty Truffle | 210 | same |
| Fairy alone (Fairy Tonic) | 2 | decomp + Zelda Wiki |
| 1 Apple / 5 Hearty Durian / Dinraal horn shard + Raw Gourmet Meat / 1 Silent Princess | 10 / 210 / 70 / 20 | derived from the formula only, not checked against any source |

Guide: [Gamertag Mythras rupee farming guide](https://gamertagmythras.com/blog/zelda-breath-of-the-wild/botw-rupee-farming-guide).
None of these examples is an in-game screenshot. The formula itself comes from the decompiled code, which is stronger evidence than any example.

## Disagreements and notes

- A web-search summary claimed that a Hot-Footed Frog with one Lynel Guts sells for 262. The guide page itself contains no such line, and the formula gives 370 (202 × 1.8 = 363.6, rounded up to 370). The 262 figure was discarded as a summarizer error.
- Licenses:
  - The decompilation repo declares no license. Only the formula, which is a fact, is recorded.
  - Pistonite/botw-recipe is MIT.
  - Zelda Wiki is CC BY-SA.
  - The Gamertag Mythras guide is all rights reserved; only its numbers are used.

## Open questions

- Shop coverage beyond the wiki's transcriptions, and whether any shop price changes with stock or game version.
- Monster Extract's buyBase (it is missing from the Pistonite dump). It only matters for the cap.
