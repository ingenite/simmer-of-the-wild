# Cooking loadouts: what to keep on hand

Feature: **cooking plan**, the planned feature that suggests dishes to cook toward target loadouts.
Machine-readable presets: [`cooking-loadouts.json`](cooking-loadouts.json).
Accessed 2026-11-28. Facts and numbers only. Opinions are paraphrased and credited to their source.

## Summary

- Players and guides agree on the priorities. **Hearty, Mighty and Enduring** come first. **Tough, Sneaky and Hasty** are situational. **Chilly, Spicy, Electro and Fireproof** matter only until you own the matching armor. **Energizing** ranks below Enduring.
- **No source gives counts per stage of the game.** All `count` values in the JSON are editorial defaults, marked `"basis": "editorial"`, for the user to edit. Where a source states a need, such as a potency level for a region or what to eat before the Trial of the Sword, the target is marked `"basis": "sourced"`.
- **The Trial of the Sword and Eventide take away all food.** A loadout for them is what you eat right before entering, not what you carry.

## Hard facts (Zelda Wiki, CC BY-SA)

| Effect | Cap | What each level does / where it is needed | Source |
|---|---|---|---|
| Spicy (cold resistance) | 2 | Level 1 below 0 °C, level 2 below −10 °C. Freezing climates: Mount Hylia, Hebra, Mount Lanayru, Gerudo Highlands, and the tops of Akkala Tower, Wasteland Tower and **Hyrule Castle**. Does not protect against cold water or ice attacks. | [Temperature](https://zeldawiki.wiki/wiki/Temperature), [Freezing Climate](https://zeldawiki.wiki/wiki/Freezing_Climate), [Added Effect](https://zeldawiki.wiki/wiki/Added_Effect) |
| Chilly (heat resistance) | 2 | Gerudo Desert by day: level 1 above 40 °C (104 °F), level 2 above 50 °C (122 °F). The south and west of the desert are "Extremely Hot Zones" that need level 2. Gerudo Town and Kara Kara Bazaar are always safe. | [Heat](https://zeldawiki.wiki/wiki/Heat), [Extremely Hot Zone](https://zeldawiki.wiki/wiki/Extremely_Hot_Zone) |
| Fireproof (Flame Guard) | 2 | Eldin: level 1 from Medingo Pool, level 2 at the Abandoned North Mine and past the Bridge of Eldin. Does not stop burning from fire or lava. | [Scorching Climate](https://zeldawiki.wiki/wiki/Scorching_Climate) |
| Electro (shock resistance) | 3 | Cuts electric damage by 33/66/100 %. Level 3 also stops Link from dropping his equipment. Does not cover the explosion from a lightning strike. | [Added Effect](https://zeldawiki.wiki/wiki/Added_Effect) |
| Mighty | 3 | Attack +20/30/50 % | same |
| Tough | 3 | Defense +4/12/24 | same |
| Sneaky | 3 | Noise −20/40/70 % | same |
| Hasty | 3 | Run speed +10/20/30 % | same |
| Hearty | – | Full heal plus yellow hearts. Total hearts are capped at 30. | same |
| Enduring | – | Full stamina plus up to 2 extra wheels | same |

**Armor that replaces food** (Zelda Wiki [Added Effect](https://zeldawiki.wiki/wiki/Added_Effect), [Set Bonus](https://zeldawiki.wiki/wiki/Set_Bonus), and the set pages):

- **Desert Voe set** (heat): each piece gives low-level heat resistance, and the pieces combine up to the level-2 cap, so two pieces are enough. Its 2-star set bonus is level-2 shock resistance, which stacks with level-1 food.
- **Gerudo outfit**: works like level-1 heat resistance and stacks with level-1 chilly food.
- **Snowquill set** (cold): gives cold resistance; its 2-star set bonus makes Link immune to freezing. The per-piece level is not stated. The set page claims "level 3", but the effect caps at 2.
- **Flamebreaker set** (Flame Guard): each piece protects from the volcanic heat; its 2-star set bonus makes Link immune to fire. The per-piece level is not stated.
- **Rubber set** (shock): each piece adds +1 shock-resistance level, so the full set gives level 3. Its 2-star set bonus makes Link fully immune to electricity. **Exception:** Vah Naboris's own electric attacks still do 32 base damage even with that set bonus.
- **Other pieces:**
  - Warm Doublet, Ruby Circlet and Vah Medoh Divine Helm give cold resistance.
  - Sapphire Circlet and Island Lobster Shirt give heat resistance.
  - Topaz Earrings and Vah Naboris Divine Helm give shock resistance.
  - Vah Rudania Divine Helm gives Flame Guard.

**Challenges that take your inventory:**

- **Trial of the Sword** ([Sword Monk's Shrine](https://zeldawiki.wiki/wiki/Sword_Monk%27s_Shrine)) takes away weapons, shields, bows, arrows, armor, **materials and food**. Hearts, stamina and **temporary boosts** carry in.
- **Stranded on Eventide** ([page](https://zeldawiki.wiki/wiki/Stranded_on_Eventide)) takes every item except key items.
- **Master Mode** ([page](https://zeldawiki.wiki/wiki/Master_Mode)) raises most enemies one tier, and they regenerate health.

## Community and guide opinions (paraphrased)

- **Gamerant tier list** ([link](https://gamerant.com/legend-of-zelda-breath-of-the-wild-food-cooking-tier-list/)):
  - S tier: dragon parts and star fragments, for 30-minute buffs and guaranteed criticals.
  - A tier: Monster Extract, plus Mighty, Hearty and Enduring food.
  - B tier: Tough, Sneaky, Hasty and basic healing food.
  - C tier: elemental food, because armor is the long-term fix (the upgraded Rubber set makes electro food obsolete), and Energizing, because Enduring is more useful.
  - D tier: Dubious and Rock-Hard food.
- **GameFAQs, "New to BOTW: Best meals to cook?"** ([link](https://gamefaqs.gamespot.com/boards/189707-the-legend-of-zelda-breath-of-the-wild/78677393), 2020):
  - One hearty ingredient alone gives a full heal. Cooking hearty ingredients one at a time gets more efficient as your heart count grows.
  - About 5 Mighty Bananas give about 15 minutes of maximum attack, useful for bosses.
  - One poster recommends carrying several speed elixirs.
  - Only one page was readable; later requests were blocked.
- **GameFAQs, other threads** (seen only in web-search summaries; the pages were blocked):
  - One poster keeps about 25 hearty dishes alongside attack and defense food for hard fights.
  - One poster thinks only hearty food and stat buffs are worth cooking outside side quests.
- **Gamer Guides, Master Mode tips** ([link](https://www.gamerguides.com/the-legend-of-zelda-breath-of-the-wild/guide/the-master-trials-dlc-1/tips)):
  - 4 Mighty Bananas plus a neutral ingredient give level 3 attack.
  - Farm Hearty Durians near Faron Tower.
  - Eat a 30-minute buffed meal before the Trial of the Sword.
- **RPG Site, Master Mode** ([link](https://rpgsite.net/feature/5750-zelda-breath-of-the-wild-guide-master-mode-changes-tips-and-tricks)): needs many more healing items, and cooking bonuses matter much more.
- **Shacknews, Trial of the Sword** ([link](https://shacknews.com/article/125399/trial-of-the-sword-guide-the-legend-of-zelda-breath-of-the-wild)):
  - Eat an attack or defense meal and overheal before entering.
  - Have 15–20 hearts at minimum, ideally 25–30.
  - Inside, cook hearty ingredients alone.
- **Thonky, Trial of the Sword** ([link](https://www.thonky.com/zelda-breath-of-the-wild//trial-of-the-sword)): Final Trials floor 13 is a cold room, so cook spicy food at the fire on floor 12. Cold resistance carries from one floor to the next.
- **TheGamer, best recipes** ([link](https://www.thegamer.com/breath-of-the-wild-best-recipe-guide/)): the Flamebreaker armor replaces fireproof elixirs, which are for players who cannot afford the armor yet.
- **Thunderblight Ganon / Vah Naboris** (web-search summary of GameWith, Zelda Dungeon, Game Pressure and Prima):
  - Level 3 shock resistance or the 2-star Rubber set cancels the boss's shock damage.
  - Prima says you do not need it.

## Presets (see JSON for exact targets)

| Preset | Main targets | Skip conditions |
|---|---|---|
| `early-game` | 5 hearty (singles), 5 plain, 2 spicy L1, 2 energizing, 2 chilly L1, 2 fireproof L1, 1 each sneaky/hasty/mighty/tough | spicy: any Snowquill piece or Warm Doublet. chilly: any Desert Voe piece. fireproof: any Flamebreaker piece |
| `mid-game` | 6 hearty, 3 mighty L3, 2 tough L2, 2 enduring, 2 each fireproof/chilly/spicy at L2, 2 electro L3 | each elemental is skipped when the armor reaches the level alone: 2 Flamebreaker, 2 Desert Voe, 2 Snowquill, or 3 Rubber pieces |
| `hyrule-castle` | 8 hearty, 3 mighty L3, 3 tough L3, 1 enduring, 1 spicy L1 for the upper castle | spicy: any cold-resistant armor |
| `endgame-master-mode` | 10 hearty, 5 mighty L3, 5 tough L3 (30-minute versions preferred), 2 enduring, 1 each hasty/sneaky/electro | electro: full Rubber set |
| `trial-of-the-sword` | eat before entering: 1 hearty with 20+ bonus hearts, 1 enduring, 1 tough L3 (or mighty L3) | `eatBeforeOnly: true`, because nothing can be carried in |

## Confidence and open questions

- **Counts are editorial.** No source gives per-stage quantities.
- **Food plus armor stacking.** It is unverified whether food levels add to armor levels in general. The skip rules therefore require the armor alone to reach the target level.
- **Per-piece levels are unverified** for Snowquill, Flamebreaker, Warm Doublet, and the gem circlets and earrings (including whether enhancing them raises the level).
- **Hyrule Castle food** has no strong source. The "attack food before the Sanctum" advice comes from a CyberPost page that was seen only in a search summary.
- **Monster Extract** is rated highly by Gamerant but is not in `data.ts`. Proposed slug: `monster-extract`. Its sell price is 3 (see sell-prices).
- **Reddit was not used.** The search tool cannot reach it, so the most-discussed threads are missing from this research.
