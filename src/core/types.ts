/* Shared types for Our Prehistoric World */

export enum CreatureType {
  Stone = "stone",
  Fern = "fern",
  Ember = "ember",
  Tide = "tide",
  Storm = "storm",
}

export enum Rarity {
  Common = "common",
  Uncommon = "uncommon",
  Rare = "rare",
  Legendary = "legendary",
}

export enum GameScene {
  MainMenu = "main-menu",
  Zoo = "zoo",
  FightSelect = "fight-select",
  Battle = "battle",
  PackShop = "pack-shop",
  Collection = "collection",
}

export interface BaseStats {
  hp: number;
  attack: number;
  defense: number;
  speed: number;
}

export interface MeshConfig {
  bodyShape: "sphere" | "capsule" | "box" | "cone";
  bodyScale: [number, number, number];
  headShape: "sphere" | "box" | "cone";
  headScale: [number, number, number];
  headOffset: [number, number, number];
  extras?: ExtraPart[];
  colorOverride?: string;
}

export interface ExtraPart {
  shape: "sphere" | "box" | "cone" | "cylinder";
  scale: [number, number, number];
  offset: [number, number, number];
  rotation?: [number, number, number];
  colorOverride?: string;
}

export interface CreatureDefinition {
  id: string;
  name: string;
  description: string;
  type: CreatureType;
  rarity: Rarity;
  baseStats: BaseStats;
  moves: string[];
  meshConfig: MeshConfig;
}

export type MoveCategory = "attack" | "heal" | "buff_def" | "buff_atk";

export interface MoveDefinition {
  id: string;
  name: string;
  type: CreatureType;
  power: number;
  accuracy: number;
  description: string;
  category: MoveCategory;
}

export interface CreatureSaveData {
  definitionId: string;
  level: number;
  xp: number;
  instanceId: string;
}

export interface ZooSlot {
  index: number;
  creatureInstanceId: string | null;
}

export interface GameSaveData {
  creatures: CreatureSaveData[];
  zooSlots: ZooSlot[];
  coins: number;
  nextInstanceId: number;
}

export interface PackDefinition {
  id: string;
  name: string;
  cost: number;
  rarityWeights: Record<Rarity, number>;
}

export interface FightOption {
  id: string;
  name: string;
  difficulty: "easy" | "medium" | "hard";
  enemyLevel: number;
  coinReward: number;
  consolationCoins: number;
}
