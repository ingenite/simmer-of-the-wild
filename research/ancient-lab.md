# Ancient Tech Lab (Robbie, Akkala)

Feature: **ancient crafting report**, the planned report of what you can craft at Robbie's lab. It shares the material-requirements model with the armor material hold.
Machine-readable data: [`ancient-lab.json`](ancient-lab.json). Each entry is `{ item, name, quantity, kind, materials: [{ id, qty }], rupees }`, the same `materials`/`rupees` shape used by the tiers and `craft` entries in `armor-upgrades.json`.
Accessed 2026-11-28.

## Recipes (Ancient Oven / "Cherry")

| Item | Materials | Rupees |
|---|---|---|
| Ancient Arrow ×1 | 2 Ancient Screw, 1 Ancient Shaft, 1 Arrow | 90 |
| Ancient Arrow ×3 | 6 Ancient Screw, 3 Ancient Shaft, 3 Arrow | 250 |
| Ancient Arrow ×5 | 5 Ancient Spring, 5 Ancient Shaft, 5 Arrow | 400 |
| Ancient Short Sword | 15 Ancient Spring, 5 Ancient Shaft, 2 Ancient Core | 1000 |
| Ancient Shield | 10 Ancient Gear, 15 Ancient Spring, 1 Giant Ancient Core | 1000 |
| Ancient Bladesaw | 15 Ancient Screw, 5 Ancient Shaft, 2 Ancient Core | 1000 |
| Ancient Spear | 15 Ancient Gear, 5 Ancient Shaft, 2 Ancient Core | 1000 |
| Ancient Bow | 10 Ancient Gear, 15 Ancient Spring, 1 Giant Ancient Core | 1000 |
| Ancient Helm | 20 Ancient Gear, 5 Ancient Shaft, 3 Ancient Core | 2000 |
| Ancient Cuirass | 20 Ancient Gear, 5 Ancient Screw, 3 Ancient Core | 2000 |
| Ancient Greaves | 20 Ancient Gear, 5 Ancient Spring, 3 Ancient Core | 2000 |

- The five-arrow bundle uses **Springs**, not Screws.
- Per arrow, the bundles cost 90 / 83.3 / 80 rupees.
- Material ids are the `data.ts` ids (`ancient-screw`, `ancient-spring`, `ancient-gear`, `ancient-shaft`, `ancient-core`, `giant-ancient-core`). The one exception is **Arrow**, which is not in `data.ts`; its proposed slug is `arrow`. Arrows sell at shops for 5–35 rupees each (Zelda Wiki shop pages; see the shop scan in `sell-prices`).
- Enhancing the Ancient set afterwards (Great Fairies, no rupees):
  - ★1: 5 screws + 5 springs
  - ★2: 15 springs + 10 gears
  - ★3: 15 shafts + 5 cores
  - ★4: 1 Star Fragment + 2 giant cores
  - See `armor-upgrades.json`.
- Teli (Akkala lab) sells Ancient Screw 48, Spring 60, Gear 120, Shaft 160 and Core 320 rupees (Zelda Wiki).

## Unlock

Cherry works only after the Blue Flame is carried from the Ancient Furnace on Tumlea Heights to the furnace outside the Akkala lab (Zelda Wiki, [Robbie](https://zeldawiki.wiki/wiki/Robbie)). It is unverified whether individual items unlock later.

## Sources and confidence

- **Primary: the [leoetlino/botw](https://github.com/leoetlino/botw/tree/master/Actor) game-parameter dump.** It declares no license; only facts are recorded.
  - `Actor/Recipe/*.recipe.yml` for materials.
  - `Actor/GeneralParamList/*.gparamlist.yml` `CreatingPrice` for rupees.
  - `Actor/ShopData/TwnObj_AncientOven_A_01.shop.yml` for the list of 11 items.
- **Cross-check: Zelda Wiki, [Cherry](https://zeldawiki.wiki/wiki/Cherry)** (CC BY-SA), Wares and Pricing section. All 11 materials, quantities and rupee prices are identical.
- **Confidence: high.** Two independent sources agree exactly.

## Open questions

- Item unlock order at Cherry, if there is one.
- Whether the Hateno lab offers any crafting. A shop file `Npc_AncientDoctor_Hateno.shop.yml` exists in the dump and lists the same ancient arrows, armor and weapons. I found no source confirming that this shop can be used in game, so treat Akkala (Cherry) as the only confirmed crafting location.
