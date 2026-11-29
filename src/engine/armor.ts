import { BY_ID } from './data';
import type { Inventory } from './types';

/*
 * Great Fairy armor upgrades, and the materials held back from cooking for the ones the user is
 * saving for. Upgrade data is transcribed from research/armor-upgrades.json (datamine values where
 * the Zelda Wiki disagrees; see research/armor-upgrades.md). A test keeps the two in sync.
 */

/** A material and how many of it: `[id, qty]`. Ids are data.ts ingredient ids, or OTHER_MATERIALS keys. */
export type Material = readonly [id: string, qty: number];

export type Slot = 'head' | 'body' | 'legs';

export interface ArmorPiece {
  id: string;
  name: string;
  /** Set name without " Set"; null for standalone pieces (jewelry, Divine Helms, boots…). */
  set: string | null;
  slot: Slot;
  /** Materials for ★1…★4. Great Fairies charge no rupees in BotW. */
  tiers: Material[][];
}

export const MAX_LEVEL = 4;

/** Upgrade materials that aren't cooking ingredients, so they're never in the inventory. */
export const OTHER_MATERIALS: Record<string, { name: string; emoji: string }> = {
  'flint': { name: 'Flint', emoji: '🪨' },
  'amber': { name: 'Amber', emoji: '🟠' },
  'opal': { name: 'Opal', emoji: '🫧' },
  'luminous-stone': { name: 'Luminous Stone', emoji: '✨' },
  'topaz': { name: 'Topaz', emoji: '🟡' },
  'ruby': { name: 'Ruby', emoji: '🔴' },
  'sapphire': { name: 'Sapphire', emoji: '🔵' },
  'diamond': { name: 'Diamond', emoji: '💎' },
};

export const materialName = (id: string) => BY_ID[id]?.name ?? OTHER_MATERIALS[id]?.name ?? id;
export const materialEmoji = (id: string) => BY_ID[id]?.emoji ?? OTHER_MATERIALS[id]?.emoji ?? '❔';

// prettier-ignore
export const ARMOR_PIECES: ArmorPiece[] = [
  { id: 'hylian-hood', name: 'Hylian Hood', set: 'Hylian', slot: 'head', tiers: [[['bokoblin-horn', 5]], [['bokoblin-horn', 8], ['bokoblin-fang', 5]], [['bokoblin-fang', 10], ['bokoblin-guts', 5]], [['bokoblin-guts', 15], ['amber', 15]]] },
  { id: 'hylian-trousers', name: 'Hylian Trousers', set: 'Hylian', slot: 'legs', tiers: [[['bokoblin-horn', 5]], [['bokoblin-horn', 8], ['bokoblin-fang', 5]], [['bokoblin-fang', 10], ['bokoblin-guts', 5]], [['bokoblin-guts', 15], ['amber', 15]]] },
  { id: 'hylian-tunic', name: 'Hylian Tunic', set: 'Hylian', slot: 'body', tiers: [[['bokoblin-horn', 5]], [['bokoblin-horn', 8], ['bokoblin-fang', 5]], [['bokoblin-fang', 10], ['bokoblin-guts', 5]], [['bokoblin-guts', 15], ['amber', 15]]] },
  { id: 'cap-of-the-wild', name: 'Cap of the Wild', set: 'Hero of the Wild', slot: 'head', tiers: [[['acorn', 10], ['faroshs-scale', 2]], [['courser-bee-honey', 5], ['faroshs-claw', 2]], [['energetic-rhino-beetle', 5], ['shard-of-faroshs-fang', 2]], [['shard-of-faroshs-horn', 2], ['star-fragment', 1]]] },
  { id: 'trousers-of-the-wild', name: 'Trousers of the Wild', set: 'Hero of the Wild', slot: 'legs', tiers: [[['acorn', 10], ['dinraals-scale', 2]], [['courser-bee-honey', 5], ['dinraals-claw', 2]], [['energetic-rhino-beetle', 5], ['shard-of-dinraals-fang', 2]], [['shard-of-dinraals-horn', 2], ['star-fragment', 1]]] },
  { id: 'tunic-of-the-wild', name: 'Tunic of the Wild', set: 'Hero of the Wild', slot: 'body', tiers: [[['acorn', 10], ['naydras-scale', 2]], [['courser-bee-honey', 5], ['naydras-claw', 2]], [['energetic-rhino-beetle', 5], ['shard-of-naydras-fang', 2]], [['shard-of-naydras-horn', 2], ['star-fragment', 1]]] },
  { id: 'zora-helm', name: 'Zora Helm', set: 'Zora', slot: 'head', tiers: [[['lizalfos-horn', 3]], [['lizalfos-talon', 5], ['hyrule-bass', 5]], [['lizalfos-tail', 5], ['hearty-bass', 5]], [['lizalfos-tail', 10], ['opal', 15]]] },
  { id: 'zora-greaves', name: 'Zora Greaves', set: 'Zora', slot: 'legs', tiers: [[['lizalfos-horn', 3]], [['lizalfos-talon', 5], ['hyrule-bass', 5]], [['lizalfos-tail', 5], ['hearty-bass', 5]], [['lizalfos-tail', 10], ['opal', 15]]] },
  { id: 'zora-armor', name: 'Zora Armor', set: 'Zora', slot: 'body', tiers: [[['lizalfos-horn', 3]], [['lizalfos-talon', 5], ['hyrule-bass', 5]], [['lizalfos-tail', 5], ['hearty-bass', 5]], [['lizalfos-tail', 10], ['opal', 15]]] },
  { id: 'desert-voe-headband', name: 'Desert Voe Headband', set: 'Desert Voe', slot: 'head', tiers: [[['white-chuchu-jelly', 3]], [['white-chuchu-jelly', 5], ['ice-keese-wing', 3]], [['ice-keese-wing', 8], ['icy-lizalfos-tail', 3]], [['icy-lizalfos-tail', 10], ['sapphire', 5]]] },
  { id: 'desert-voe-trousers', name: 'Desert Voe Trousers', set: 'Desert Voe', slot: 'legs', tiers: [[['white-chuchu-jelly', 3]], [['white-chuchu-jelly', 5], ['ice-keese-wing', 3]], [['ice-keese-wing', 8], ['icy-lizalfos-tail', 3]], [['icy-lizalfos-tail', 10], ['sapphire', 5]]] },
  { id: 'desert-voe-spaulder', name: 'Desert Voe Spaulder', set: 'Desert Voe', slot: 'body', tiers: [[['white-chuchu-jelly', 3]], [['white-chuchu-jelly', 5], ['ice-keese-wing', 3]], [['ice-keese-wing', 8], ['icy-lizalfos-tail', 3]], [['icy-lizalfos-tail', 10], ['sapphire', 5]]] },
  { id: 'snowquill-headdress', name: 'Snowquill Headdress', set: 'Snowquill', slot: 'head', tiers: [[['red-chuchu-jelly', 3]], [['red-chuchu-jelly', 5], ['warm-safflina', 3]], [['fire-keese-wing', 8], ['sunshroom', 5]], [['red-lizalfos-tail', 10], ['ruby', 5]]] },
  { id: 'snowquill-trousers', name: 'Snowquill Trousers', set: 'Snowquill', slot: 'legs', tiers: [[['red-chuchu-jelly', 3]], [['red-chuchu-jelly', 5], ['warm-safflina', 3]], [['fire-keese-wing', 8], ['sunshroom', 5]], [['red-lizalfos-tail', 10], ['ruby', 5]]] },
  { id: 'snowquill-tunic', name: 'Snowquill Tunic', set: 'Snowquill', slot: 'body', tiers: [[['red-chuchu-jelly', 3]], [['red-chuchu-jelly', 5], ['warm-safflina', 3]], [['fire-keese-wing', 8], ['sunshroom', 5]], [['red-lizalfos-tail', 10], ['ruby', 5]]] },
  { id: 'flamebreaker-helm', name: 'Flamebreaker Helm', set: 'Flamebreaker', slot: 'head', tiers: [[['fireproof-lizard', 1], ['moblin-horn', 2]], [['fireproof-lizard', 3], ['moblin-fang', 4]], [['smotherwing-butterfly', 3], ['moblin-guts', 3]], [['smotherwing-butterfly', 5], ['hinox-guts', 2]]] },
  { id: 'flamebreaker-boots', name: 'Flamebreaker Boots', set: 'Flamebreaker', slot: 'legs', tiers: [[['fireproof-lizard', 1], ['moblin-horn', 2]], [['fireproof-lizard', 3], ['moblin-fang', 4]], [['smotherwing-butterfly', 3], ['moblin-guts', 3]], [['smotherwing-butterfly', 5], ['hinox-guts', 2]]] },
  { id: 'flamebreaker-armor', name: 'Flamebreaker Armor', set: 'Flamebreaker', slot: 'body', tiers: [[['fireproof-lizard', 1], ['moblin-horn', 2]], [['fireproof-lizard', 3], ['moblin-fang', 4]], [['smotherwing-butterfly', 3], ['moblin-guts', 3]], [['smotherwing-butterfly', 5], ['hinox-guts', 2]]] },
  { id: 'stealth-mask', name: 'Stealth Mask', set: 'Stealth', slot: 'head', tiers: [[['blue-nightshade', 3]], [['blue-nightshade', 5], ['sunset-firefly', 5]], [['silent-shroom', 8], ['sneaky-river-snail', 5]], [['stealthfin-trout', 10], ['silent-princess', 5]]] },
  { id: 'stealth-tights', name: 'Stealth Tights', set: 'Stealth', slot: 'legs', tiers: [[['blue-nightshade', 3]], [['blue-nightshade', 5], ['sunset-firefly', 5]], [['silent-shroom', 8], ['sneaky-river-snail', 5]], [['stealthfin-trout', 10], ['silent-princess', 5]]] },
  { id: 'stealth-chest-guard', name: 'Stealth Chest Guard', set: 'Stealth', slot: 'body', tiers: [[['blue-nightshade', 3]], [['blue-nightshade', 5], ['sunset-firefly', 5]], [['silent-shroom', 8], ['sneaky-river-snail', 5]], [['stealthfin-trout', 10], ['silent-princess', 5]]] },
  { id: 'climbers-bandanna', name: "Climber's Bandanna", set: 'Climbing', slot: 'head', tiers: [[['keese-wing', 3], ['rushroom', 3]], [['electric-keese-wing', 5], ['hightail-lizard', 5]], [['ice-keese-wing', 5], ['hot-footed-frog', 10]], [['fire-keese-wing', 5], ['swift-violet', 15]]] },
  { id: 'climbing-boots', name: 'Climbing Boots', set: 'Climbing', slot: 'legs', tiers: [[['keese-wing', 3], ['rushroom', 3]], [['electric-keese-wing', 5], ['hightail-lizard', 5]], [['ice-keese-wing', 5], ['hot-footed-frog', 10]], [['fire-keese-wing', 5], ['swift-violet', 15]]] },
  { id: 'climbing-gear', name: 'Climbing Gear', set: 'Climbing', slot: 'body', tiers: [[['keese-wing', 3], ['rushroom', 3]], [['electric-keese-wing', 5], ['hightail-lizard', 5]], [['ice-keese-wing', 5], ['hot-footed-frog', 10]], [['fire-keese-wing', 5], ['swift-violet', 15]]] },
  { id: 'radiant-mask', name: 'Radiant Mask', set: 'Radiant', slot: 'head', tiers: [[['luminous-stone', 5], ['bokoblin-guts', 3]], [['luminous-stone', 8], ['moblin-guts', 3]], [['luminous-stone', 10], ['molduga-guts', 2]], [['luminous-stone', 20], ['lynel-guts', 1]]] },
  { id: 'radiant-tights', name: 'Radiant Tights', set: 'Radiant', slot: 'legs', tiers: [[['luminous-stone', 5], ['bokoblin-guts', 3]], [['luminous-stone', 8], ['moblin-guts', 3]], [['luminous-stone', 10], ['molduga-guts', 2]], [['luminous-stone', 20], ['lynel-guts', 1]]] },
  { id: 'radiant-shirt', name: 'Radiant Shirt', set: 'Radiant', slot: 'body', tiers: [[['luminous-stone', 5], ['bokoblin-guts', 3]], [['luminous-stone', 8], ['moblin-guts', 3]], [['luminous-stone', 10], ['molduga-guts', 2]], [['luminous-stone', 20], ['lynel-guts', 1]]] },
  { id: 'soldiers-helm', name: "Soldier's Helm", set: "Soldier's", slot: 'head', tiers: [[['chuchu-jelly', 5], ['bokoblin-guts', 3]], [['keese-eyeball', 3], ['moblin-guts', 3]], [['lizalfos-tail', 2], ['hinox-guts', 2]], [['lynel-hoof', 2], ['lynel-guts', 2]]] },
  { id: 'soldiers-greaves', name: "Soldier's Greaves", set: "Soldier's", slot: 'legs', tiers: [[['chuchu-jelly', 5], ['bokoblin-guts', 3]], [['keese-eyeball', 3], ['moblin-guts', 3]], [['lizalfos-tail', 3], ['hinox-guts', 1]], [['lynel-hoof', 2], ['lynel-guts', 2]]] },
  { id: 'soldiers-armor', name: "Soldier's Armor", set: "Soldier's", slot: 'body', tiers: [[['chuchu-jelly', 5], ['bokoblin-guts', 3]], [['keese-eyeball', 3], ['moblin-guts', 3]], [['lizalfos-tail', 3], ['hinox-guts', 1]], [['lynel-hoof', 2], ['lynel-guts', 2]]] },
  { id: 'ancient-helm', name: 'Ancient Helm', set: 'Ancient', slot: 'head', tiers: [[['ancient-screw', 5], ['ancient-spring', 5]], [['ancient-spring', 15], ['ancient-gear', 10]], [['ancient-shaft', 15], ['ancient-core', 5]], [['star-fragment', 1], ['giant-ancient-core', 2]]] },
  { id: 'ancient-greaves', name: 'Ancient Greaves', set: 'Ancient', slot: 'legs', tiers: [[['ancient-screw', 5], ['ancient-spring', 5]], [['ancient-spring', 15], ['ancient-gear', 10]], [['ancient-shaft', 15], ['ancient-core', 5]], [['star-fragment', 1], ['giant-ancient-core', 2]]] },
  { id: 'ancient-cuirass', name: 'Ancient Cuirass', set: 'Ancient', slot: 'body', tiers: [[['ancient-screw', 5], ['ancient-spring', 5]], [['ancient-spring', 15], ['ancient-gear', 10]], [['ancient-shaft', 15], ['ancient-core', 5]], [['star-fragment', 1], ['giant-ancient-core', 2]]] },
  { id: 'diamond-circlet', name: 'Diamond Circlet', set: null, slot: 'head', tiers: [[['diamond', 2], ['flint', 3]], [['diamond', 4], ['flint', 3]], [['diamond', 6], ['star-fragment', 1]], [['diamond', 10], ['star-fragment', 1]]] },
  { id: 'ruby-circlet', name: 'Ruby Circlet', set: null, slot: 'head', tiers: [[['ruby', 2], ['flint', 3]], [['ruby', 4], ['flint', 3]], [['ruby', 6], ['star-fragment', 1]], [['ruby', 10], ['star-fragment', 1]]] },
  { id: 'sapphire-circlet', name: 'Sapphire Circlet', set: null, slot: 'head', tiers: [[['sapphire', 2], ['flint', 3]], [['sapphire', 4], ['flint', 3]], [['sapphire', 6], ['star-fragment', 1]], [['sapphire', 10], ['star-fragment', 1]]] },
  { id: 'topaz-earrings', name: 'Topaz Earrings', set: null, slot: 'head', tiers: [[['topaz', 2], ['flint', 3]], [['topaz', 4], ['flint', 3]], [['topaz', 6], ['star-fragment', 1]], [['topaz', 10], ['star-fragment', 1]]] },
  { id: 'opal-earrings', name: 'Opal Earrings', set: null, slot: 'head', tiers: [[['opal', 5], ['flint', 3]], [['opal', 8], ['flint', 3]], [['opal', 16], ['flint', 3]], [['opal', 20], ['flint', 3]]] },
  { id: 'amber-earrings', name: 'Amber Earrings', set: null, slot: 'head', tiers: [[['amber', 5], ['flint', 3]], [['amber', 10], ['flint', 3]], [['amber', 20], ['flint', 3]], [['amber', 30], ['flint', 3]]] },
  { id: 'rubber-helm', name: 'Rubber Helm', set: 'Rubber', slot: 'head', tiers: [[['yellow-chuchu-jelly', 3]], [['yellow-chuchu-jelly', 5], ['voltfruit', 5]], [['zapshroom', 5], ['yellow-lizalfos-tail', 5]], [['yellow-lizalfos-tail', 10], ['topaz', 10]]] },
  { id: 'rubber-tights', name: 'Rubber Tights', set: 'Rubber', slot: 'legs', tiers: [[['yellow-chuchu-jelly', 3]], [['yellow-chuchu-jelly', 5], ['voltfruit', 5]], [['zapshroom', 5], ['yellow-lizalfos-tail', 5]], [['yellow-lizalfos-tail', 10], ['topaz', 10]]] },
  { id: 'rubber-armor', name: 'Rubber Armor', set: 'Rubber', slot: 'body', tiers: [[['yellow-chuchu-jelly', 3]], [['yellow-chuchu-jelly', 5], ['voltfruit', 5]], [['zapshroom', 5], ['yellow-lizalfos-tail', 5]], [['yellow-lizalfos-tail', 10], ['topaz', 10]]] },
  { id: 'barbarian-helm', name: 'Barbarian Helm', set: 'Barbarian', slot: 'head', tiers: [[['lynel-horn', 1]], [['lynel-horn', 3], ['lynel-hoof', 2]], [['lynel-hoof', 4], ['lynel-guts', 1]], [['lynel-guts', 2], ['shard-of-dinraals-horn', 1]]] },
  { id: 'barbarian-leg-wraps', name: 'Barbarian Leg Wraps', set: 'Barbarian', slot: 'legs', tiers: [[['lynel-horn', 1]], [['lynel-horn', 3], ['lynel-hoof', 2]], [['lynel-hoof', 4], ['lynel-guts', 1]], [['lynel-guts', 2], ['shard-of-naydras-horn', 1]]] },
  { id: 'barbarian-armor', name: 'Barbarian Armor', set: 'Barbarian', slot: 'body', tiers: [[['lynel-horn', 1]], [['lynel-horn', 3], ['lynel-hoof', 2]], [['lynel-hoof', 4], ['lynel-guts', 1]], [['lynel-guts', 2], ['shard-of-faroshs-horn', 1]]] },
  { id: 'sand-boots', name: 'Sand Boots', set: null, slot: 'legs', tiers: [[['molduga-fin', 5], ['hightail-lizard', 10]], [['molduga-fin', 10], ['swift-carrot', 10]], [['molduga-guts', 2], ['rushroom', 15]], [['molduga-guts', 4], ['swift-violet', 15]]] },
  { id: 'champions-tunic', name: "Champion's Tunic", set: null, slot: 'body', tiers: [[['silent-princess', 3]], [['silent-princess', 3], ['shard-of-faroshs-horn', 2]], [['silent-princess', 3], ['shard-of-naydras-horn', 2]], [['silent-princess', 10], ['shard-of-dinraals-horn', 2]]] },
  { id: 'snow-boots', name: 'Snow Boots', set: null, slot: 'legs', tiers: [[['octorok-tentacle', 5], ['hightail-lizard', 10]], [['octo-balloon', 5], ['swift-carrot', 10]], [['octorok-eyeball', 5], ['rushroom', 15]], [['naydras-scale', 2], ['swift-violet', 15]]] },
  { id: 'vah-ruta-divine-helm', name: 'Vah Ruta Divine Helm', set: null, slot: 'head', tiers: [[['ancient-screw', 5], ['ancient-spring', 5]], [['ancient-spring', 15], ['ancient-gear', 10]], [['ancient-shaft', 15], ['ancient-core', 5]], [['star-fragment', 1], ['giant-ancient-core', 2]]] },
  { id: 'vah-medoh-divine-helm', name: 'Vah Medoh Divine Helm', set: null, slot: 'head', tiers: [[['ancient-screw', 5], ['ancient-spring', 5]], [['ancient-spring', 15], ['ancient-gear', 10]], [['ancient-shaft', 15], ['ancient-core', 5]], [['star-fragment', 1], ['giant-ancient-core', 2]]] },
  { id: 'vah-rudania-divine-helm', name: 'Vah Rudania Divine Helm', set: null, slot: 'head', tiers: [[['ancient-screw', 5], ['ancient-spring', 5]], [['ancient-spring', 15], ['ancient-gear', 10]], [['ancient-shaft', 15], ['ancient-core', 5]], [['star-fragment', 1], ['giant-ancient-core', 2]]] },
  { id: 'vah-naboris-divine-helm', name: 'Vah Naboris Divine Helm', set: null, slot: 'head', tiers: [[['ancient-screw', 5], ['ancient-spring', 5]], [['ancient-spring', 15], ['ancient-gear', 10]], [['ancient-shaft', 15], ['ancient-core', 5]], [['star-fragment', 1], ['giant-ancient-core', 2]]] },
  { id: 'cap-of-time', name: 'Cap of Time', set: 'Hero of Time', slot: 'head', tiers: [[['amber', 3], ['star-fragment', 1]], [['amber', 5], ['star-fragment', 1]], [['amber', 15], ['star-fragment', 1]], [['amber', 30], ['star-fragment', 1]]] },
  { id: 'trousers-of-time', name: 'Trousers of Time', set: 'Hero of Time', slot: 'legs', tiers: [[['amber', 3], ['star-fragment', 1]], [['amber', 5], ['star-fragment', 1]], [['amber', 15], ['star-fragment', 1]], [['amber', 30], ['star-fragment', 1]]] },
  { id: 'tunic-of-time', name: 'Tunic of Time', set: 'Hero of Time', slot: 'body', tiers: [[['amber', 3], ['star-fragment', 1]], [['amber', 5], ['star-fragment', 1]], [['amber', 15], ['star-fragment', 1]], [['amber', 30], ['star-fragment', 1]]] },
  { id: 'cap-of-the-wind', name: 'Cap of the Wind', set: 'Hero of Winds', slot: 'head', tiers: [[['opal', 3], ['star-fragment', 1]], [['opal', 5], ['star-fragment', 1]], [['opal', 10], ['star-fragment', 1]], [['opal', 20], ['star-fragment', 1]]] },
  { id: 'trousers-of-the-wind', name: 'Trousers of the Wind', set: 'Hero of Winds', slot: 'legs', tiers: [[['opal', 3], ['star-fragment', 1]], [['opal', 5], ['star-fragment', 1]], [['opal', 10], ['star-fragment', 1]], [['opal', 20], ['star-fragment', 1]]] },
  { id: 'tunic-of-the-wind', name: 'Tunic of the Wind', set: 'Hero of Winds', slot: 'body', tiers: [[['opal', 3], ['star-fragment', 1]], [['opal', 5], ['star-fragment', 1]], [['opal', 10], ['star-fragment', 1]], [['opal', 20], ['star-fragment', 1]]] },
  { id: 'cap-of-twilight', name: 'Cap of Twilight', set: 'Hero of Twilight', slot: 'head', tiers: [[['topaz', 1], ['star-fragment', 1]], [['topaz', 3], ['star-fragment', 1]], [['topaz', 5], ['star-fragment', 1]], [['topaz', 10], ['star-fragment', 1]]] },
  { id: 'trousers-of-twilight', name: 'Trousers of Twilight', set: 'Hero of Twilight', slot: 'legs', tiers: [[['topaz', 1], ['star-fragment', 1]], [['topaz', 3], ['star-fragment', 1]], [['topaz', 5], ['star-fragment', 1]], [['topaz', 10], ['star-fragment', 1]]] },
  { id: 'tunic-of-twilight', name: 'Tunic of Twilight', set: 'Hero of Twilight', slot: 'body', tiers: [[['topaz', 1], ['star-fragment', 1]], [['topaz', 3], ['star-fragment', 1]], [['topaz', 5], ['star-fragment', 1]], [['topaz', 10], ['star-fragment', 1]]] },
  { id: 'cap-of-the-sky', name: 'Cap of the Sky', set: 'Hero of the Sky', slot: 'head', tiers: [[['sapphire', 1], ['star-fragment', 1]], [['sapphire', 3], ['star-fragment', 1]], [['sapphire', 5], ['star-fragment', 1]], [['sapphire', 10], ['star-fragment', 1]]] },
  { id: 'trousers-of-the-sky', name: 'Trousers of the Sky', set: 'Hero of the Sky', slot: 'legs', tiers: [[['sapphire', 1], ['star-fragment', 1]], [['sapphire', 3], ['star-fragment', 1]], [['sapphire', 5], ['star-fragment', 1]], [['sapphire', 10], ['star-fragment', 1]]] },
  { id: 'tunic-of-the-sky', name: 'Tunic of the Sky', set: 'Hero of the Sky', slot: 'body', tiers: [[['sapphire', 1], ['star-fragment', 1]], [['sapphire', 3], ['star-fragment', 1]], [['sapphire', 5], ['star-fragment', 1]], [['sapphire', 10], ['star-fragment', 1]]] },
  { id: 'sheiks-mask', name: "Sheik's Mask", set: null, slot: 'head', tiers: [[['silent-princess', 1], ['star-fragment', 1]], [['silent-princess', 2], ['star-fragment', 2]], [['silent-princess', 3], ['star-fragment', 3]], [['silent-princess', 4], ['star-fragment', 4]]] },
  { id: 'fierce-deity-mask', name: 'Fierce Deity Mask', set: 'Fierce Deity', slot: 'head', tiers: [[['hinox-toenail', 5], ['dinraals-scale', 1]], [['hinox-tooth', 5], ['dinraals-claw', 1]], [['hinox-guts', 2], ['shard-of-dinraals-fang', 1]], [['lynel-guts', 2], ['shard-of-dinraals-horn', 1]]] },
  { id: 'fierce-deity-boots', name: 'Fierce Deity Boots', set: 'Fierce Deity', slot: 'legs', tiers: [[['hinox-toenail', 5], ['faroshs-scale', 1]], [['hinox-tooth', 5], ['faroshs-claw', 1]], [['hinox-guts', 2], ['shard-of-faroshs-fang', 1]], [['lynel-guts', 2], ['shard-of-faroshs-horn', 1]]] },
  { id: 'fierce-deity-armor', name: 'Fierce Deity Armor', set: 'Fierce Deity', slot: 'body', tiers: [[['hinox-toenail', 5], ['naydras-scale', 1]], [['hinox-tooth', 5], ['naydras-claw', 1]], [['hinox-guts', 2], ['shard-of-naydras-fang', 1]], [['lynel-guts', 2], ['shard-of-naydras-horn', 1]]] },
  { id: 'cap-of-the-hero', name: 'Cap of the Hero', set: 'Hero', slot: 'head', tiers: [[['ruby', 1], ['star-fragment', 1]], [['ruby', 3], ['star-fragment', 1]], [['ruby', 5], ['star-fragment', 1]], [['ruby', 10], ['star-fragment', 1]]] },
  { id: 'trousers-of-the-hero', name: 'Trousers of the Hero', set: 'Hero', slot: 'legs', tiers: [[['ruby', 1], ['star-fragment', 1]], [['ruby', 3], ['star-fragment', 1]], [['ruby', 5], ['star-fragment', 1]], [['ruby', 10], ['star-fragment', 1]]] },
  { id: 'tunic-of-the-hero', name: 'Tunic of the Hero', set: 'Hero', slot: 'body', tiers: [[['ruby', 1], ['star-fragment', 1]], [['ruby', 3], ['star-fragment', 1]], [['ruby', 5], ['star-fragment', 1]], [['ruby', 10], ['star-fragment', 1]]] },
];

export const PIECE_BY_ID: Record<string, ArmorPiece> = Object.fromEntries(ARMOR_PIECES.map((p) => [p.id, p]));

/** Upgradable pieces grouped for pickers: sets in table order, then the standalone pieces. */
export const ARMOR_GROUPS: { name: string; set: boolean; pieces: ArmorPiece[] }[] = (() => {
  const groups = new Map<string, ArmorPiece[]>();
  for (const p of ARMOR_PIECES) {
    const key = p.set ?? '';
    groups.set(key, [...(groups.get(key) ?? []), p]);
  }
  const out = [...groups].filter(([k]) => k).map(([name, pieces]) => ({ name, set: true, pieces }));
  return [...out, { name: 'Other pieces', set: false, pieces: groups.get('') ?? [] }];
})();

/** An owned armor piece: its current level and the level the user is saving for. */
export interface ArmorEntry {
  level: number;
  goal: number;
}

/** Owned armor, by piece id. Ids from ARMOR_PIECES, or loadouts' ARMOR_SETS (e.g. the Warm Doublet). */
export type ArmorState = Record<string, ArmorEntry>;

/** Materials for the tiers above `level`, up to `goal`. */
export function upgradeCost(piece: ArmorPiece, level: number, goal: number): Material[] {
  const total = new Map<string, number>();
  for (const tier of piece.tiers.slice(Math.max(0, level), Math.min(goal, MAX_LEVEL))) {
    for (const [id, qty] of tier) total.set(id, (total.get(id) ?? 0) + qty);
  }
  return [...total];
}

export interface Need {
  id: string;
  /** Still needed for every upgrade the user is saving for. */
  qty: number;
  /** Which pieces need it, and how many each. */
  for: { piece: string; qty: number }[];
}

/** Every material still needed to bring each owned piece from its level to its goal. */
export function materialsNeeded(armor: ArmorState): Need[] {
  const needs = new Map<string, Need>();
  for (const [pieceId, { level, goal }] of Object.entries(armor)) {
    const piece = PIECE_BY_ID[pieceId];
    if (!piece) continue;
    for (const [id, qty] of upgradeCost(piece, level, goal)) {
      const n = needs.get(id) ?? { id, qty: 0, for: [] };
      n.qty += qty;
      n.for.push({ piece: pieceId, qty });
      needs.set(id, n);
    }
  }
  return [...needs.values()];
}

/**
 * Splits the inventory into what may be cooked and what is held back for armor upgrades.
 * Each needed ingredient is held up to the amount needed; anything beyond that is available.
 */
export function withhold(inv: Inventory, needs: Need[]): { available: Inventory; held: Inventory } {
  const available: Inventory = { ...inv };
  const held: Inventory = {};
  for (const { id, qty } of needs) {
    const have = available[id] ?? 0;
    const h = Math.min(have, qty);
    if (h <= 0) continue;
    held[id] = h;
    if (have - h > 0) available[id] = have - h;
    else delete available[id];
  }
  return { available, held };
}
