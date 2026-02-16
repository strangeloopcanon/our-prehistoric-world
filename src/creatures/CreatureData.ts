import { CreatureType, Rarity, type CreatureDefinition } from "../core/types";

/**
 * All 14 creatures of Sumsa.
 * Spread across 5 types and 4 rarities for balanced pack/battle progression.
 */
export const ALL_CREATURES: CreatureDefinition[] = [
  // ── Stone ──
  {
    id: "granitusk",
    name: "Granitusk",
    description: "A tusked beast whose hide is living granite. Slow but nearly indestructible.",
    type: CreatureType.Stone,
    rarity: Rarity.Common,
    baseStats: { hp: 70, attack: 40, defense: 60, speed: 25 },
    moves: ["rock_slam", "pebble_shot", "harden"],
    meshConfig: {
      bodyShape: "box",
      bodyScale: [1.2, 0.8, 1.6],
      headShape: "box",
      headScale: [0.6, 0.5, 0.6],
      headOffset: [0, 0.5, 0.9],
      extras: [
        { shape: "cone", scale: [0.12, 0.5, 0.12], offset: [0.2, 0.6, 1.2], rotation: [Math.PI / 2, 0, 0] },
        { shape: "cone", scale: [0.12, 0.5, 0.12], offset: [-0.2, 0.6, 1.2], rotation: [Math.PI / 2, 0, 0] },
      ],
    },
  },
  {
    id: "boulderback",
    name: "Boulderback",
    description: "Carries a mountain on its shell. When it charges, the earth trembles.",
    type: CreatureType.Stone,
    rarity: Rarity.Uncommon,
    baseStats: { hp: 85, attack: 45, defense: 70, speed: 20 },
    moves: ["rock_slam", "boulder_toss", "stone_wall"],
    meshConfig: {
      bodyShape: "sphere",
      bodyScale: [1.4, 1.0, 1.4],
      headShape: "sphere",
      headScale: [0.4, 0.4, 0.5],
      headOffset: [0, 0.2, 0.8],
      extras: [
        { shape: "sphere", scale: [1.0, 0.6, 1.0], offset: [0, 0.8, 0], colorOverride: "#5a5a5a" },
      ],
    },
  },
  {
    id: "monolith",
    name: "Monolith",
    description: "An ancient pillar of stone given life. Its gaze alone can crack boulders.",
    type: CreatureType.Stone,
    rarity: Rarity.Rare,
    baseStats: { hp: 90, attack: 65, defense: 75, speed: 30 },
    moves: ["quake_stomp", "boulder_toss", "rock_slam", "harden"],
    meshConfig: {
      bodyShape: "box",
      bodyScale: [0.7, 2.0, 0.7],
      headShape: "sphere",
      headScale: [0.5, 0.5, 0.5],
      headOffset: [0, 1.3, 0],
      extras: [
        { shape: "box", scale: [0.15, 0.6, 0.15], offset: [0.5, 0.3, 0], rotation: [0, 0, 0.3] },
        { shape: "box", scale: [0.15, 0.6, 0.15], offset: [-0.5, 0.3, 0], rotation: [0, 0, -0.3] },
      ],
    },
  },

  // ── Fern ──
  {
    id: "fernfang",
    name: "Fernfang",
    description: "A nimble predator cloaked in fern fronds. Strikes before you see it.",
    type: CreatureType.Fern,
    rarity: Rarity.Common,
    baseStats: { hp: 55, attack: 50, defense: 35, speed: 55 },
    moves: ["vine_whip", "leaf_blade", "regenerate"],
    meshConfig: {
      bodyShape: "capsule",
      bodyScale: [0.5, 0.7, 0.9],
      headShape: "cone",
      headScale: [0.35, 0.4, 0.35],
      headOffset: [0, 0.5, 0.6],
      extras: [
        { shape: "cone", scale: [0.1, 0.3, 0.3], offset: [0.3, 0.3, -0.3], rotation: [0, 0, 0.5], colorOverride: "#1a8a3a" },
        { shape: "cone", scale: [0.1, 0.3, 0.3], offset: [-0.3, 0.3, -0.3], rotation: [0, 0, -0.5], colorOverride: "#1a8a3a" },
      ],
    },
  },
  {
    id: "mosshorn",
    name: "Mosshorn",
    description: "Moss blankets its thick horns. Gentle unless provoked, then unstoppable.",
    type: CreatureType.Fern,
    rarity: Rarity.Uncommon,
    baseStats: { hp: 75, attack: 55, defense: 50, speed: 35 },
    moves: ["root_crush", "vine_whip", "regenerate"],
    meshConfig: {
      bodyShape: "sphere",
      bodyScale: [1.0, 0.8, 1.2],
      headShape: "sphere",
      headScale: [0.5, 0.45, 0.5],
      headOffset: [0, 0.4, 0.7],
      extras: [
        { shape: "cone", scale: [0.1, 0.6, 0.1], offset: [0.25, 0.8, 0.5], rotation: [-0.3, 0, 0.3] },
        { shape: "cone", scale: [0.1, 0.6, 0.1], offset: [-0.25, 0.8, 0.5], rotation: [-0.3, 0, -0.3] },
      ],
    },
  },
  {
    id: "bogmire",
    name: "Bogmire",
    description: "Rises from Sumsa's swamps reeking of peat. Its vines drag prey beneath the mud.",
    type: CreatureType.Fern,
    rarity: Rarity.Rare,
    baseStats: { hp: 80, attack: 60, defense: 55, speed: 40 },
    moves: ["root_crush", "spore_blast", "vine_whip", "photosynthesis"],
    meshConfig: {
      bodyShape: "sphere",
      bodyScale: [1.0, 0.9, 1.0],
      headShape: "sphere",
      headScale: [0.4, 0.35, 0.4],
      headOffset: [0, 0.6, 0.5],
      extras: [
        { shape: "cylinder", scale: [0.08, 0.6, 0.08], offset: [0.5, 0.2, 0], rotation: [0, 0, 0.6], colorOverride: "#0d5e26" },
        { shape: "cylinder", scale: [0.08, 0.6, 0.08], offset: [-0.5, 0.2, 0], rotation: [0, 0, -0.6], colorOverride: "#0d5e26" },
        { shape: "sphere", scale: [0.2, 0.2, 0.2], offset: [0, 0.9, 0.3], colorOverride: "#4a2a0a" },
      ],
    },
  },
  {
    id: "thornveil",
    name: "Thornveil",
    description: "A floating mass of thorny vines that drifts through Sumsa's ancient forests.",
    type: CreatureType.Fern,
    rarity: Rarity.Legendary,
    baseStats: { hp: 80, attack: 75, defense: 55, speed: 60 },
    moves: ["root_crush", "spore_blast", "leaf_blade", "photosynthesis"],
    meshConfig: {
      bodyShape: "sphere",
      bodyScale: [0.8, 0.8, 0.8],
      headShape: "cone",
      headScale: [0.3, 0.5, 0.3],
      headOffset: [0, 0.8, 0],
      extras: [
        { shape: "cylinder", scale: [0.06, 0.7, 0.06], offset: [0.5, 0, 0], rotation: [0, 0, Math.PI / 4], colorOverride: "#0d5e26" },
        { shape: "cylinder", scale: [0.06, 0.7, 0.06], offset: [-0.5, 0, 0], rotation: [0, 0, -Math.PI / 4], colorOverride: "#0d5e26" },
        { shape: "cylinder", scale: [0.06, 0.6, 0.06], offset: [0, 0, 0.5], rotation: [Math.PI / 4, 0, 0], colorOverride: "#0d5e26" },
        { shape: "cylinder", scale: [0.06, 0.6, 0.06], offset: [0, 0, -0.5], rotation: [-Math.PI / 4, 0, 0], colorOverride: "#0d5e26" },
      ],
    },
  },

  // ── Ember ──
  {
    id: "cinderscale",
    name: "Cinderscale",
    description: "Scales glow like dying coals. Even its footprints smoulder.",
    type: CreatureType.Ember,
    rarity: Rarity.Common,
    baseStats: { hp: 55, attack: 55, defense: 40, speed: 45 },
    moves: ["flame_bite", "ember_swipe", "heat_up"],
    meshConfig: {
      bodyShape: "capsule",
      bodyScale: [0.6, 0.6, 1.1],
      headShape: "cone",
      headScale: [0.35, 0.35, 0.4],
      headOffset: [0, 0.35, 0.7],
      extras: [
        { shape: "cone", scale: [0.15, 0.5, 0.15], offset: [0, 0.1, -0.7], rotation: [-0.4, 0, 0], colorOverride: "#ff6600" },
      ],
    },
  },
  {
    id: "blazetail",
    name: "Blazetail",
    description: "Its tail burns eternally. Said to have been lit by the first sunrise over Sumsa.",
    type: CreatureType.Ember,
    rarity: Rarity.Uncommon,
    baseStats: { hp: 60, attack: 65, defense: 40, speed: 50 },
    moves: ["inferno_breath", "flame_bite", "eruption", "heat_up"],
    meshConfig: {
      bodyShape: "capsule",
      bodyScale: [0.7, 0.7, 1.0],
      headShape: "sphere",
      headScale: [0.4, 0.35, 0.4],
      headOffset: [0, 0.4, 0.6],
      extras: [
        { shape: "cone", scale: [0.2, 0.8, 0.2], offset: [0, 0.3, -0.8], rotation: [-0.6, 0, 0], colorOverride: "#ff4400" },
        { shape: "sphere", scale: [0.15, 0.15, 0.15], offset: [0, 0.8, -1.2], colorOverride: "#ffcc00" },
      ],
    },
  },
  {
    id: "magmajaw",
    name: "Magmajaw",
    description: "Its lower jaw drips with molten rock. Eats ore for breakfast.",
    type: CreatureType.Ember,
    rarity: Rarity.Rare,
    baseStats: { hp: 75, attack: 70, defense: 50, speed: 40 },
    moves: ["eruption", "inferno_breath", "flame_bite", "heat_up"],
    meshConfig: {
      bodyShape: "box",
      bodyScale: [1.0, 0.8, 1.2],
      headShape: "box",
      headScale: [0.6, 0.4, 0.5],
      headOffset: [0, 0.5, 0.7],
      extras: [
        { shape: "box", scale: [0.5, 0.12, 0.3], offset: [0, 0.2, 0.9], colorOverride: "#ff4400" },
        { shape: "cone", scale: [0.15, 0.3, 0.15], offset: [0, 0.8, 0.5], rotation: [0, 0, 0], colorOverride: "#ffcc00" },
      ],
    },
  },
  {
    id: "pyroclasm",
    name: "Pyroclasm",
    description: "Born in erupting volcanoes. Its roar sends lava raining from the sky.",
    type: CreatureType.Ember,
    rarity: Rarity.Legendary,
    baseStats: { hp: 85, attack: 80, defense: 50, speed: 55 },
    moves: ["eruption", "inferno_breath", "ember_swipe", "heat_up"],
    meshConfig: {
      bodyShape: "sphere",
      bodyScale: [1.2, 1.0, 1.2],
      headShape: "box",
      headScale: [0.6, 0.5, 0.6],
      headOffset: [0, 0.7, 0.5],
      extras: [
        { shape: "cone", scale: [0.2, 0.4, 0.2], offset: [0, 1.1, 0.5], rotation: [0, 0, 0], colorOverride: "#ff2200" },
        { shape: "cone", scale: [0.3, 0.6, 0.3], offset: [0, 0.8, -0.6], rotation: [-0.5, 0, 0], colorOverride: "#ff6600" },
      ],
    },
  },

  // ── Tide ──
  {
    id: "tideclaw",
    name: "Tideclaw",
    description: "Snaps its claws with the force of crashing waves.",
    type: CreatureType.Tide,
    rarity: Rarity.Common,
    baseStats: { hp: 60, attack: 50, defense: 50, speed: 40 },
    moves: ["aqua_jet", "tidal_crash", "tidal_heal"],
    meshConfig: {
      bodyShape: "sphere",
      bodyScale: [0.9, 0.6, 0.8],
      headShape: "sphere",
      headScale: [0.35, 0.3, 0.35],
      headOffset: [0, 0.3, 0.5],
      extras: [
        { shape: "box", scale: [0.5, 0.15, 0.25], offset: [0.7, 0.1, 0.2], rotation: [0, 0, -0.3] },
        { shape: "box", scale: [0.5, 0.15, 0.25], offset: [-0.7, 0.1, 0.2], rotation: [0, 0, 0.3] },
      ],
    },
  },
  {
    id: "deepshell",
    name: "Deepshell",
    description: "Its shell holds an ocean. Tilt it and tides pour forth.",
    type: CreatureType.Tide,
    rarity: Rarity.Uncommon,
    baseStats: { hp: 80, attack: 45, defense: 65, speed: 30 },
    moves: ["whirlpool", "tidal_crash", "shell_guard"],
    meshConfig: {
      bodyShape: "sphere",
      bodyScale: [1.2, 0.7, 1.2],
      headShape: "sphere",
      headScale: [0.3, 0.3, 0.3],
      headOffset: [0, 0.15, 0.7],
      extras: [
        { shape: "sphere", scale: [1.3, 0.3, 1.3], offset: [0, 0.5, 0], colorOverride: "#1a6b8a" },
      ],
    },
  },
  {
    id: "abyssalord",
    name: "Abyssalord",
    description: "Rules the deepest trenches of Sumsa's primordial seas. Rarely seen on land.",
    type: CreatureType.Tide,
    rarity: Rarity.Rare,
    baseStats: { hp: 90, attack: 60, defense: 65, speed: 45 },
    moves: ["deep_dive", "tidal_crash", "whirlpool", "shell_guard"],
    meshConfig: {
      bodyShape: "capsule",
      bodyScale: [0.8, 0.8, 1.6],
      headShape: "cone",
      headScale: [0.5, 0.4, 0.5],
      headOffset: [0, 0.4, 0.9],
      extras: [
        { shape: "cone", scale: [0.6, 0.15, 0.8], offset: [0.5, 0.3, -0.3], rotation: [0, 0, 0.5], colorOverride: "#0e4a6e" },
        { shape: "cone", scale: [0.6, 0.15, 0.8], offset: [-0.5, 0.3, -0.3], rotation: [0, 0, -0.5], colorOverride: "#0e4a6e" },
      ],
    },
  },

  // ── Storm ──
  {
    id: "sparksnap",
    name: "Sparksnap",
    description: "A scrappy little hunter that crackles with static. Its bite leaves you tingling.",
    type: CreatureType.Storm,
    rarity: Rarity.Common,
    baseStats: { hp: 50, attack: 45, defense: 30, speed: 60 },
    moves: ["spark_bolt", "gale_strike", "war_cry"],
    meshConfig: {
      bodyShape: "capsule",
      bodyScale: [0.4, 0.4, 0.6],
      headShape: "sphere",
      headScale: [0.3, 0.25, 0.3],
      headOffset: [0, 0.35, 0.4],
      extras: [
        { shape: "cone", scale: [0.08, 0.3, 0.08], offset: [0.15, 0.5, 0.3], rotation: [-0.2, 0, 0.4], colorOverride: "#d4af37" },
        { shape: "cone", scale: [0.08, 0.3, 0.08], offset: [-0.15, 0.5, 0.3], rotation: [-0.2, 0, -0.4], colorOverride: "#d4af37" },
      ],
    },
  },
  {
    id: "thunderwing",
    name: "Thunderwing",
    description: "Each wingbeat cracks the sky with lightning.",
    type: CreatureType.Storm,
    rarity: Rarity.Uncommon,
    baseStats: { hp: 55, attack: 60, defense: 35, speed: 65 },
    moves: ["spark_bolt", "thunder_crash", "war_cry"],
    meshConfig: {
      bodyShape: "capsule",
      bodyScale: [0.5, 0.5, 0.8],
      headShape: "sphere",
      headScale: [0.3, 0.3, 0.3],
      headOffset: [0, 0.4, 0.5],
      extras: [
        { shape: "cone", scale: [0.8, 0.1, 0.5], offset: [0.6, 0.3, 0], rotation: [0, 0, 0.4], colorOverride: "#7b5fbd" },
        { shape: "cone", scale: [0.8, 0.1, 0.5], offset: [-0.6, 0.3, 0], rotation: [0, 0, -0.4], colorOverride: "#7b5fbd" },
      ],
    },
  },
  {
    id: "galecrest",
    name: "Galecrest",
    description: "A crested beast that rides hurricanes for sport across the plains of Sumsa.",
    type: CreatureType.Storm,
    rarity: Rarity.Rare,
    baseStats: { hp: 65, attack: 70, defense: 45, speed: 70 },
    moves: ["thunder_crash", "tempest", "gale_strike", "war_cry"],
    meshConfig: {
      bodyShape: "capsule",
      bodyScale: [0.6, 0.6, 1.0],
      headShape: "cone",
      headScale: [0.35, 0.5, 0.35],
      headOffset: [0, 0.5, 0.6],
      extras: [
        { shape: "cone", scale: [0.9, 0.08, 0.5], offset: [0.6, 0.35, -0.1], rotation: [0, 0, 0.3], colorOverride: "#6a4fad" },
        { shape: "cone", scale: [0.9, 0.08, 0.5], offset: [-0.6, 0.35, -0.1], rotation: [0, 0, -0.3], colorOverride: "#6a4fad" },
        { shape: "cone", scale: [0.15, 0.4, 0.15], offset: [0, 0.9, 0.4], rotation: [-0.3, 0, 0], colorOverride: "#ffd700" },
      ],
    },
  },
];

const CREATURE_MAP = new Map<string, CreatureDefinition>();
for (const c of ALL_CREATURES) {
  CREATURE_MAP.set(c.id, c);
}

export function getCreatureById(id: string): CreatureDefinition {
  const c = CREATURE_MAP.get(id);
  if (!c) throw new Error(`Unknown creature: ${id}`);
  return c;
}

export function getCreaturesByRarity(rarity: Rarity): CreatureDefinition[] {
  return ALL_CREATURES.filter((c) => c.rarity === rarity);
}
