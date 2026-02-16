import { Rarity, type PackDefinition, type CreatureDefinition } from "../core/types";
import { getCreaturesByRarity, ALL_CREATURES } from "../creatures/CreatureData";

/**
 * Rolls a rarity from the pack's weight table, then picks a random creature of that rarity.
 * Falls back to the closest available rarity if none exist for the rolled one.
 */
export function openPack(pack: PackDefinition): CreatureDefinition {
  const rarity = rollRarity(pack);
  let pool = getCreaturesByRarity(rarity);

  // Fallback chain if a rarity has no creatures defined
  if (pool.length === 0) {
    const fallbackOrder = [Rarity.Common, Rarity.Uncommon, Rarity.Rare, Rarity.Legendary];
    for (const r of fallbackOrder) {
      pool = getCreaturesByRarity(r);
      if (pool.length > 0) break;
    }
  }

  if (pool.length === 0) {
    // Absolute fallback: any creature
    return ALL_CREATURES[Math.floor(Math.random() * ALL_CREATURES.length)];
  }

  return pool[Math.floor(Math.random() * pool.length)];
}

function rollRarity(pack: PackDefinition): Rarity {
  const entries = Object.entries(pack.rarityWeights) as [Rarity, number][];
  const totalWeight = entries.reduce((sum, [, w]) => sum + w, 0);
  let roll = Math.random() * totalWeight;

  for (const [rarity, weight] of entries) {
    roll -= weight;
    if (roll <= 0) return rarity;
  }

  return Rarity.Common;
}
