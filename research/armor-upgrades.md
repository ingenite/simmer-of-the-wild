# Armor upgrade materials (Great Fairy enhancements)

Feature: **armor material hold**, the planned feature where the user picks armor and its current level and the app holds back the upgrade materials.
Machine-readable data: [`armor-upgrades.json`](armor-upgrades.json). It covers 71 upgradable pieces, each with tiers 1–4. Every tier is listed as `{ tier, materials: [{ id, qty }], rupees }`, the same shape as in `ancient-lab.json`.
Accessed 2026-11-28.

## Sources

- **Primary: the game's recipe parameters.** These are in the [leoetlino/botw](https://github.com/leoetlino/botw/tree/master/Actor/Recipe) dump: `Actor/Recipe/Armor_*.recipe.yml`, where each upgrade recipe consumes the previous tier plus materials. Actor names come from [MrCheeze/botw-tools `botw_names.json`](https://github.com/MrCheeze/botw-tools/blob/master/botw_names.json). Neither repo declares a license, so only facts are recorded.
- **Cross-check: Zelda Wiki.** The `{{Armor Levels|BotW|<piece>}}` tables (CC BY-SA) were rendered through the MediaWiki API for all 71 pieces. The defense values per tier in the JSON come from these tables. They are missing for the Barbarian and Fierce Deity pieces, where the table did not parse.
- **Tie-breakers:**
  - [Zelda Dungeon, Cap of the Wind](https://www.zeldadungeon.net/wiki/Cap_of_the_Wind).
  - Game8's Cap of Time and Soldier's armor pages. These were seen only through web-search summaries.

## Rules

- **No rupees per enhancement in BotW.** `rupees` is 0 for every tier. The wiki tables list materials only, and the wiki's Upgrading page says rupees were added in TotK.
  - The datamine does carry a `CreatingPrice` of 3000/4000/5000/6000 on the Ancient set and Divine Helm upgrade actors. It is kept as `datamineCreatingPrice` because it is unverified whether anything charges it.
- **Unlocking Great Fairies** costs 100, 500, 1,000 and 10,000 rupees, in the order you open them (Zelda Wiki, [Great Fairy's Fountain](https://zeldawiki.wiki/wiki/Great_Fairy%27s_Fountain)).
  - A tier-N enhancement needs N fairies awakened. This rule comes from guide summaries; I did not find it stated in wiki text.
- **Some base pieces are crafted first** (materials plus rupees), recorded in `craft`. All values below match the datamine (`CreatingPrice` plus the recipe) and the Zelda Wiki shop tables.
  - Starlight Memories (Gerudo Town):
    - Amber Earrings: 10 amber + 100 rupees
    - Opal Earrings: 8 opal + 200 rupees
    - Topaz Earrings: 5 topaz + 500 rupees
    - Ruby Circlet: 3 ruby + 500 rupees
    - Sapphire Circlet: 3 sapphire + 800 rupees
    - Diamond Circlet: 3 diamond + 1500 rupees
  - Gerudo Secret Club: each Radiant piece costs 3 luminous-stone + 800 rupees.
  - Ancient Oven: each Ancient set piece costs 2000 rupees plus materials. See `ancient-lab.json`.

## Disagreements (datamine used; wiki value kept in `disagreement`)

| Pieces | Datamine (+ third source) | Zelda Wiki |
|---|---|---|
| Hero of Time set, all 3 pieces | Amber 3 / 5 / 15 / 30, plus 1 Star Fragment per tier (Game8 agrees) | Amber 1 / 3 / 5 / 10 |
| Hero of Winds set, all 3 pieces | Opal 3 / 5 / 10 / 20, plus 1 Star Fragment per tier (Zelda Dungeon agrees) | Opal 1 / 3 / 5 / 10 |
| Soldier's Armor and Soldier's Greaves, tier 3 | 1 Hinox Guts + 3 Lizalfos Tail (Game8 and Zelda Dungeon agree) | 2 Hinox Guts + 2 Lizalfos Tail |

The other 63 pieces match exactly. The automated check also flagged plural spellings ("Shards of …", "Hinox Teeth"), which are not real differences.

## Set bonuses

From Zelda Wiki [Set Bonus](https://zeldawiki.wiki/wiki/Set_Bonus) (CC BY-SA, MediaWiki API, accessed 2026-12-02), paraphrased. JSON: `setBonuses`.

- **Rule:** wear all three pieces, each at ★2 or higher (spelled out on the Barbarian Helm page; the Set Bonus page calls it the usual rule).
- Master Sword Beam Up (+50% beam damage): Hero of the Wild, Hero of Time, Hero of Winds, Hero of Twilight, Hero of the Sky, Hero.
- Swim Dash Stamina Up (−75% stamina): Zora. Shock Damage Resist (like level-2 shock resistance): Desert Voe. Unfreezable: Snowquill. Fireproof (fire only, not heat or lava): Flamebreaker. Night Speed Up (+20% run speed, 9pm–4am): Stealth. Climb Jump Stamina Up (half stamina): Climbing.
- Bone Atk. Up (+80% bone weapons) and Stal Disguise: Radiant. Ancient Proficiency (+80% ancient weapons; a Divine Beast helm can stand in for the Ancient Helm): Ancient. Unshockable: Rubber. Charge Atk. Stamina Up (half stamina): Barbarian, Fierce Deity.
- **No bonus listed:** Hylian, Soldier's (absent from the page; not stated outright).

## Defense gaps

Fierce Deity Mask and Armor defense (3 / 5 / 8 / 12 / 20) was added from the Zelda Wiki infoboxes on 2026-12-02 (`defenseSource`). Barbarian pieces (wiki gives only the range 3–20) and Fierce Deity Boots (base 3 only) are still missing per-level values.

## Materials not in data.ts

These are referenced by their proposed slug: `amber`, `opal`, `luminous-stone`, `topaz`, `ruby`, `sapphire`, `diamond`, `flint`. Everything else, including monster parts, dragon parts, Star Fragment, critters and plants, uses an existing `data.ts` id.

## Not upgradable

Pieces with no upgrade recipe include the Gerudo, Royal Guard, Phantom, Dark, Salvager and Tingle sets, the Island Lobster Shirt, Warm Doublet, Thunder Helm, and the various masks. This was derived from their absence in the recipe data; the list is not exhaustive.

## Table (quantity and material id per tier)

| Piece | Set | Slot | ★1 | ★2 | ★3 | ★4 |
|---|---|---|---|---|---|---|
| Hylian Hood | Hylian Set | head | 5 bokoblin-horn | 8 bokoblin-horn, 5 bokoblin-fang | 10 bokoblin-fang, 5 bokoblin-guts | 15 bokoblin-guts, 15 amber |
| Hylian Trousers | Hylian Set | legs | 5 bokoblin-horn | 8 bokoblin-horn, 5 bokoblin-fang | 10 bokoblin-fang, 5 bokoblin-guts | 15 bokoblin-guts, 15 amber |
| Hylian Tunic | Hylian Set | body | 5 bokoblin-horn | 8 bokoblin-horn, 5 bokoblin-fang | 10 bokoblin-fang, 5 bokoblin-guts | 15 bokoblin-guts, 15 amber |
| Cap of the Wild | Hero of the Wild Set | head | 10 acorn, 2 faroshs-scale | 5 courser-bee-honey, 2 faroshs-claw | 5 energetic-rhino-beetle, 2 shard-of-faroshs-fang | 2 shard-of-faroshs-horn, 1 star-fragment |
| Trousers of the Wild | Hero of the Wild Set | legs | 10 acorn, 2 dinraals-scale | 5 courser-bee-honey, 2 dinraals-claw | 5 energetic-rhino-beetle, 2 shard-of-dinraals-fang | 2 shard-of-dinraals-horn, 1 star-fragment |
| Tunic of the Wild | Hero of the Wild Set | body | 10 acorn, 2 naydras-scale | 5 courser-bee-honey, 2 naydras-claw | 5 energetic-rhino-beetle, 2 shard-of-naydras-fang | 2 shard-of-naydras-horn, 1 star-fragment |
| Zora Helm | Zora Set | head | 3 lizalfos-horn | 5 lizalfos-talon, 5 hyrule-bass | 5 lizalfos-tail, 5 hearty-bass | 10 lizalfos-tail, 15 opal |
| Zora Greaves | Zora Set | legs | 3 lizalfos-horn | 5 lizalfos-talon, 5 hyrule-bass | 5 lizalfos-tail, 5 hearty-bass | 10 lizalfos-tail, 15 opal |
| Zora Armor | Zora Set | body | 3 lizalfos-horn | 5 lizalfos-talon, 5 hyrule-bass | 5 lizalfos-tail, 5 hearty-bass | 10 lizalfos-tail, 15 opal |
| Desert Voe Headband | Desert Voe Set | head | 3 white-chuchu-jelly | 5 white-chuchu-jelly, 3 ice-keese-wing | 8 ice-keese-wing, 3 icy-lizalfos-tail | 10 icy-lizalfos-tail, 5 sapphire |
| Desert Voe Trousers | Desert Voe Set | legs | 3 white-chuchu-jelly | 5 white-chuchu-jelly, 3 ice-keese-wing | 8 ice-keese-wing, 3 icy-lizalfos-tail | 10 icy-lizalfos-tail, 5 sapphire |
| Desert Voe Spaulder | Desert Voe Set | body | 3 white-chuchu-jelly | 5 white-chuchu-jelly, 3 ice-keese-wing | 8 ice-keese-wing, 3 icy-lizalfos-tail | 10 icy-lizalfos-tail, 5 sapphire |
| Snowquill Headdress | Snowquill Set | head | 3 red-chuchu-jelly | 5 red-chuchu-jelly, 3 warm-safflina | 8 fire-keese-wing, 5 sunshroom | 10 red-lizalfos-tail, 5 ruby |
| Snowquill Trousers | Snowquill Set | legs | 3 red-chuchu-jelly | 5 red-chuchu-jelly, 3 warm-safflina | 8 fire-keese-wing, 5 sunshroom | 10 red-lizalfos-tail, 5 ruby |
| Snowquill Tunic | Snowquill Set | body | 3 red-chuchu-jelly | 5 red-chuchu-jelly, 3 warm-safflina | 8 fire-keese-wing, 5 sunshroom | 10 red-lizalfos-tail, 5 ruby |
| Flamebreaker Helm | Flamebreaker Set (Fireproof Armor) | head | 1 fireproof-lizard, 2 moblin-horn | 3 fireproof-lizard, 4 moblin-fang | 3 smotherwing-butterfly, 3 moblin-guts | 5 smotherwing-butterfly, 2 hinox-guts |
| Flamebreaker Boots | Flamebreaker Set (Fireproof Armor) | legs | 1 fireproof-lizard, 2 moblin-horn | 3 fireproof-lizard, 4 moblin-fang | 3 smotherwing-butterfly, 3 moblin-guts | 5 smotherwing-butterfly, 2 hinox-guts |
| Flamebreaker Armor | Flamebreaker Set (Fireproof Armor) | body | 1 fireproof-lizard, 2 moblin-horn | 3 fireproof-lizard, 4 moblin-fang | 3 smotherwing-butterfly, 3 moblin-guts | 5 smotherwing-butterfly, 2 hinox-guts |
| Stealth Mask | Stealth Set | head | 3 blue-nightshade | 5 blue-nightshade, 5 sunset-firefly | 8 silent-shroom, 5 sneaky-river-snail | 10 stealthfin-trout, 5 silent-princess |
| Stealth Tights | Stealth Set | legs | 3 blue-nightshade | 5 blue-nightshade, 5 sunset-firefly | 8 silent-shroom, 5 sneaky-river-snail | 10 stealthfin-trout, 5 silent-princess |
| Stealth Chest Guard | Stealth Set | body | 3 blue-nightshade | 5 blue-nightshade, 5 sunset-firefly | 8 silent-shroom, 5 sneaky-river-snail | 10 stealthfin-trout, 5 silent-princess |
| Climber's Bandanna | Climbing Set | head | 3 keese-wing, 3 rushroom | 5 electric-keese-wing, 5 hightail-lizard | 5 ice-keese-wing, 10 hot-footed-frog | 5 fire-keese-wing, 15 swift-violet |
| Climbing Boots | Climbing Set | legs | 3 keese-wing, 3 rushroom | 5 electric-keese-wing, 5 hightail-lizard | 5 ice-keese-wing, 10 hot-footed-frog | 5 fire-keese-wing, 15 swift-violet |
| Climbing Gear | Climbing Set | body | 3 keese-wing, 3 rushroom | 5 electric-keese-wing, 5 hightail-lizard | 5 ice-keese-wing, 10 hot-footed-frog | 5 fire-keese-wing, 15 swift-violet |
| Radiant Mask | Radiant Set | head | 5 luminous-stone, 3 bokoblin-guts | 8 luminous-stone, 3 moblin-guts | 10 luminous-stone, 2 molduga-guts | 20 luminous-stone, 1 lynel-guts |
| Radiant Tights | Radiant Set | legs | 5 luminous-stone, 3 bokoblin-guts | 8 luminous-stone, 3 moblin-guts | 10 luminous-stone, 2 molduga-guts | 20 luminous-stone, 1 lynel-guts |
| Radiant Shirt | Radiant Set | body | 5 luminous-stone, 3 bokoblin-guts | 8 luminous-stone, 3 moblin-guts | 10 luminous-stone, 2 molduga-guts | 20 luminous-stone, 1 lynel-guts |
| Soldier's Helm | Soldier's Set | head | 5 chuchu-jelly, 3 bokoblin-guts | 3 keese-eyeball, 3 moblin-guts | 2 lizalfos-tail, 2 hinox-guts | 2 lynel-hoof, 2 lynel-guts |
| Soldier's Greaves (see note) | Soldier's Set | legs | 5 chuchu-jelly, 3 bokoblin-guts | 3 keese-eyeball, 3 moblin-guts | 3 lizalfos-tail, 1 hinox-guts | 2 lynel-hoof, 2 lynel-guts |
| Soldier's Armor (see note) | Soldier's Set | body | 5 chuchu-jelly, 3 bokoblin-guts | 3 keese-eyeball, 3 moblin-guts | 3 lizalfos-tail, 1 hinox-guts | 2 lynel-hoof, 2 lynel-guts |
| Ancient Helm | Ancient Set | head | 5 ancient-screw, 5 ancient-spring | 15 ancient-spring, 10 ancient-gear | 15 ancient-shaft, 5 ancient-core | 1 star-fragment, 2 giant-ancient-core |
| Ancient Greaves | Ancient Set | legs | 5 ancient-screw, 5 ancient-spring | 15 ancient-spring, 10 ancient-gear | 15 ancient-shaft, 5 ancient-core | 1 star-fragment, 2 giant-ancient-core |
| Ancient Cuirass | Ancient Set | body | 5 ancient-screw, 5 ancient-spring | 15 ancient-spring, 10 ancient-gear | 15 ancient-shaft, 5 ancient-core | 1 star-fragment, 2 giant-ancient-core |
| Diamond Circlet | – | head | 2 diamond, 3 flint | 4 diamond, 3 flint | 6 diamond, 1 star-fragment | 10 diamond, 1 star-fragment |
| Ruby Circlet | – | head | 2 ruby, 3 flint | 4 ruby, 3 flint | 6 ruby, 1 star-fragment | 10 ruby, 1 star-fragment |
| Sapphire Circlet | – | head | 2 sapphire, 3 flint | 4 sapphire, 3 flint | 6 sapphire, 1 star-fragment | 10 sapphire, 1 star-fragment |
| Topaz Earrings | – | head | 2 topaz, 3 flint | 4 topaz, 3 flint | 6 topaz, 1 star-fragment | 10 topaz, 1 star-fragment |
| Opal Earrings | – | head | 5 opal, 3 flint | 8 opal, 3 flint | 16 opal, 3 flint | 20 opal, 3 flint |
| Amber Earrings | – | head | 5 amber, 3 flint | 10 amber, 3 flint | 20 amber, 3 flint | 30 amber, 3 flint |
| Rubber Helm | Rubber Set | head | 3 yellow-chuchu-jelly | 5 yellow-chuchu-jelly, 5 voltfruit | 5 zapshroom, 5 yellow-lizalfos-tail | 10 yellow-lizalfos-tail, 10 topaz |
| Rubber Tights | Rubber Set | legs | 3 yellow-chuchu-jelly | 5 yellow-chuchu-jelly, 5 voltfruit | 5 zapshroom, 5 yellow-lizalfos-tail | 10 yellow-lizalfos-tail, 10 topaz |
| Rubber Armor | Rubber Set | body | 3 yellow-chuchu-jelly | 5 yellow-chuchu-jelly, 5 voltfruit | 5 zapshroom, 5 yellow-lizalfos-tail | 10 yellow-lizalfos-tail, 10 topaz |
| Barbarian Helm | Barbarian Set | head | 1 lynel-horn | 3 lynel-horn, 2 lynel-hoof | 4 lynel-hoof, 1 lynel-guts | 2 lynel-guts, 1 shard-of-dinraals-horn |
| Barbarian Leg Wraps | Barbarian Set | legs | 1 lynel-horn | 3 lynel-horn, 2 lynel-hoof | 4 lynel-hoof, 1 lynel-guts | 2 lynel-guts, 1 shard-of-naydras-horn |
| Barbarian Armor | Barbarian Set | body | 1 lynel-horn | 3 lynel-horn, 2 lynel-hoof | 4 lynel-hoof, 1 lynel-guts | 2 lynel-guts, 1 shard-of-faroshs-horn |
| Sand Boots | – | legs | 5 molduga-fin, 10 hightail-lizard | 10 molduga-fin, 10 swift-carrot | 2 molduga-guts, 15 rushroom | 4 molduga-guts, 15 swift-violet |
| Champion's Tunic | – | body | 3 silent-princess | 3 silent-princess, 2 shard-of-faroshs-horn | 3 silent-princess, 2 shard-of-naydras-horn | 10 silent-princess, 2 shard-of-dinraals-horn |
| Snow Boots | – | legs | 5 octorok-tentacle, 10 hightail-lizard | 5 octo-balloon, 10 swift-carrot | 5 octorok-eyeball, 15 rushroom | 2 naydras-scale, 15 swift-violet |
| Vah Ruta Divine Helm | – | head | 5 ancient-screw, 5 ancient-spring | 15 ancient-spring, 10 ancient-gear | 15 ancient-shaft, 5 ancient-core | 1 star-fragment, 2 giant-ancient-core |
| Vah Medoh Divine Helm | – | head | 5 ancient-screw, 5 ancient-spring | 15 ancient-spring, 10 ancient-gear | 15 ancient-shaft, 5 ancient-core | 1 star-fragment, 2 giant-ancient-core |
| Vah Rudania Divine Helm | – | head | 5 ancient-screw, 5 ancient-spring | 15 ancient-spring, 10 ancient-gear | 15 ancient-shaft, 5 ancient-core | 1 star-fragment, 2 giant-ancient-core |
| Vah Naboris Divine Helm | – | head | 5 ancient-screw, 5 ancient-spring | 15 ancient-spring, 10 ancient-gear | 15 ancient-shaft, 5 ancient-core | 1 star-fragment, 2 giant-ancient-core |
| Cap of Time (see note) | Hero of Time Set | head | 3 amber, 1 star-fragment | 5 amber, 1 star-fragment | 15 amber, 1 star-fragment | 30 amber, 1 star-fragment |
| Trousers of Time (see note) | Hero of Time Set | legs | 3 amber, 1 star-fragment | 5 amber, 1 star-fragment | 15 amber, 1 star-fragment | 30 amber, 1 star-fragment |
| Tunic of Time (see note) | Hero of Time Set | body | 3 amber, 1 star-fragment | 5 amber, 1 star-fragment | 15 amber, 1 star-fragment | 30 amber, 1 star-fragment |
| Cap of the Wind (see note) | Hero of Winds Set | head | 3 opal, 1 star-fragment | 5 opal, 1 star-fragment | 10 opal, 1 star-fragment | 20 opal, 1 star-fragment |
| Trousers of the Wind (see note) | Hero of Winds Set | legs | 3 opal, 1 star-fragment | 5 opal, 1 star-fragment | 10 opal, 1 star-fragment | 20 opal, 1 star-fragment |
| Tunic of the Wind (see note) | Hero of Winds Set | body | 3 opal, 1 star-fragment | 5 opal, 1 star-fragment | 10 opal, 1 star-fragment | 20 opal, 1 star-fragment |
| Cap of Twilight | Hero of Twilight Set | head | 1 topaz, 1 star-fragment | 3 topaz, 1 star-fragment | 5 topaz, 1 star-fragment | 10 topaz, 1 star-fragment |
| Trousers of Twilight | Hero of Twilight Set | legs | 1 topaz, 1 star-fragment | 3 topaz, 1 star-fragment | 5 topaz, 1 star-fragment | 10 topaz, 1 star-fragment |
| Tunic of Twilight | Hero of Twilight Set | body | 1 topaz, 1 star-fragment | 3 topaz, 1 star-fragment | 5 topaz, 1 star-fragment | 10 topaz, 1 star-fragment |
| Cap of the Sky | Hero of the Sky Set | head | 1 sapphire, 1 star-fragment | 3 sapphire, 1 star-fragment | 5 sapphire, 1 star-fragment | 10 sapphire, 1 star-fragment |
| Trousers of the Sky | Hero of the Sky Set | legs | 1 sapphire, 1 star-fragment | 3 sapphire, 1 star-fragment | 5 sapphire, 1 star-fragment | 10 sapphire, 1 star-fragment |
| Tunic of the Sky | Hero of the Sky Set | body | 1 sapphire, 1 star-fragment | 3 sapphire, 1 star-fragment | 5 sapphire, 1 star-fragment | 10 sapphire, 1 star-fragment |
| Sheik's Mask | – | head | 1 silent-princess, 1 star-fragment | 2 silent-princess, 2 star-fragment | 3 silent-princess, 3 star-fragment | 4 silent-princess, 4 star-fragment |
| Fierce Deity Mask | Fierce Deity Set | head | 5 hinox-toenail, 1 dinraals-scale | 5 hinox-tooth, 1 dinraals-claw | 2 hinox-guts, 1 shard-of-dinraals-fang | 2 lynel-guts, 1 shard-of-dinraals-horn |
| Fierce Deity Boots | Fierce Deity Set | legs | 5 hinox-toenail, 1 faroshs-scale | 5 hinox-tooth, 1 faroshs-claw | 2 hinox-guts, 1 shard-of-faroshs-fang | 2 lynel-guts, 1 shard-of-faroshs-horn |
| Fierce Deity Armor | Fierce Deity Set | body | 5 hinox-toenail, 1 naydras-scale | 5 hinox-tooth, 1 naydras-claw | 2 hinox-guts, 1 shard-of-naydras-fang | 2 lynel-guts, 1 shard-of-naydras-horn |
| Cap of the Hero | Hero Set | head | 1 ruby, 1 star-fragment | 3 ruby, 1 star-fragment | 5 ruby, 1 star-fragment | 10 ruby, 1 star-fragment |
| Trousers of the Hero | Hero Set | legs | 1 ruby, 1 star-fragment | 3 ruby, 1 star-fragment | 5 ruby, 1 star-fragment | 10 ruby, 1 star-fragment |
| Tunic of the Hero | Hero Set | body | 1 ruby, 1 star-fragment | 3 ruby, 1 star-fragment | 5 ruby, 1 star-fragment | 10 ruby, 1 star-fragment |
