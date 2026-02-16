import { Rarity, type PackDefinition } from "../core/types";

export const ALL_PACKS: PackDefinition[] = [
  {
    id: "basic",
    name: "Basic Pack",
    cost: 100,
    rarityWeights: {
      [Rarity.Common]: 70,
      [Rarity.Uncommon]: 25,
      [Rarity.Rare]: 5,
      [Rarity.Legendary]: 0,
    },
  },
  {
    id: "premium",
    name: "Premium Pack",
    cost: 300,
    rarityWeights: {
      [Rarity.Common]: 40,
      [Rarity.Uncommon]: 35,
      [Rarity.Rare]: 20,
      [Rarity.Legendary]: 5,
    },
  },
  {
    id: "legendary",
    name: "Legendary Pack",
    cost: 800,
    rarityWeights: {
      [Rarity.Common]: 0,
      [Rarity.Uncommon]: 30,
      [Rarity.Rare]: 45,
      [Rarity.Legendary]: 25,
    },
  },
];

export function getPackById(id: string): PackDefinition {
  const pack = ALL_PACKS.find((p) => p.id === id);
  if (!pack) throw new Error(`Unknown pack: ${id}`);
  return pack;
}
