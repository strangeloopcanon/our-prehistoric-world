import { CreatureType, type MoveDefinition } from "../core/types";

export const ALL_MOVES: MoveDefinition[] = [
  // ── Stone attacks ──
  { id: "rock_slam",      name: "Rock Slam",      type: CreatureType.Stone, power: 60, accuracy: 95, description: "Slams the foe with solid stone.", category: "attack" },
  { id: "boulder_toss",   name: "Boulder Toss",   type: CreatureType.Stone, power: 80, accuracy: 80, description: "Hurls a massive boulder.", category: "attack" },
  { id: "pebble_shot",    name: "Pebble Shot",    type: CreatureType.Stone, power: 40, accuracy: 100, description: "Rapid-fire pebbles.", category: "attack" },
  { id: "quake_stomp",    name: "Quake Stomp",    type: CreatureType.Stone, power: 90, accuracy: 75, description: "Shakes the ground violently.", category: "attack" },

  // ── Fern attacks ──
  { id: "vine_whip",      name: "Vine Whip",      type: CreatureType.Fern,  power: 55, accuracy: 100, description: "Lashes out with sharp vines.", category: "attack" },
  { id: "spore_blast",    name: "Spore Blast",    type: CreatureType.Fern,  power: 70, accuracy: 90, description: "Releases a cloud of toxic spores.", category: "attack" },
  { id: "root_crush",     name: "Root Crush",     type: CreatureType.Fern,  power: 85, accuracy: 80, description: "Roots erupt from below.", category: "attack" },
  { id: "leaf_blade",     name: "Leaf Blade",     type: CreatureType.Fern,  power: 65, accuracy: 95, description: "Slashes with razor-sharp leaves.", category: "attack" },

  // ── Ember attacks ──
  { id: "flame_bite",     name: "Flame Bite",     type: CreatureType.Ember, power: 60, accuracy: 95, description: "Bites with burning jaws.", category: "attack" },
  { id: "inferno_breath", name: "Inferno Breath", type: CreatureType.Ember, power: 85, accuracy: 80, description: "Unleashes searing fire.", category: "attack" },
  { id: "ember_swipe",    name: "Ember Swipe",    type: CreatureType.Ember, power: 50, accuracy: 100, description: "A quick fiery claw swipe.", category: "attack" },
  { id: "eruption",       name: "Eruption",       type: CreatureType.Ember, power: 95, accuracy: 70, description: "Volcanic explosion of heat.", category: "attack" },

  // ── Tide attacks ──
  { id: "aqua_jet",       name: "Aqua Jet",       type: CreatureType.Tide,  power: 55, accuracy: 100, description: "High-pressure water blast.", category: "attack" },
  { id: "tidal_crash",    name: "Tidal Crash",    type: CreatureType.Tide,  power: 80, accuracy: 85, description: "Crashes like a wave.", category: "attack" },
  { id: "whirlpool",      name: "Whirlpool",      type: CreatureType.Tide,  power: 70, accuracy: 90, description: "Traps foe in a spinning vortex.", category: "attack" },
  { id: "deep_dive",      name: "Deep Dive",      type: CreatureType.Tide,  power: 90, accuracy: 75, description: "Drags the foe into the depths.", category: "attack" },

  // ── Storm attacks ──
  { id: "spark_bolt",     name: "Spark Bolt",     type: CreatureType.Storm, power: 55, accuracy: 100, description: "A quick bolt of lightning.", category: "attack" },
  { id: "thunder_crash",  name: "Thunder Crash",  type: CreatureType.Storm, power: 85, accuracy: 80, description: "Thunder shakes the battlefield.", category: "attack" },
  { id: "gale_strike",    name: "Gale Strike",    type: CreatureType.Storm, power: 65, accuracy: 95, description: "Strikes with cutting wind.", category: "attack" },
  { id: "tempest",        name: "Tempest",        type: CreatureType.Storm, power: 95, accuracy: 70, description: "Summons a devastating storm.", category: "attack" },

  // ── Defensive / Support moves ──
  { id: "harden",         name: "Harden",         type: CreatureType.Stone, power: 0, accuracy: 100, description: "Toughens the body, raising defense.", category: "buff_def" },
  { id: "stone_wall",     name: "Stone Wall",     type: CreatureType.Stone, power: 0, accuracy: 100, description: "Erects a wall of stone for protection.", category: "buff_def" },
  { id: "regenerate",     name: "Regenerate",     type: CreatureType.Fern,  power: 40, accuracy: 100, description: "Restores health with natural energy.", category: "heal" },
  { id: "photosynthesis", name: "Photosynthesis", type: CreatureType.Fern,  power: 60, accuracy: 100, description: "Basks in light to deeply heal.", category: "heal" },
  { id: "heat_up",        name: "Heat Up",        type: CreatureType.Ember, power: 0, accuracy: 100, description: "Stokes inner flames, raising attack.", category: "buff_atk" },
  { id: "war_cry",        name: "War Cry",        type: CreatureType.Storm, power: 0, accuracy: 100, description: "A thundering roar that boosts attack.", category: "buff_atk" },
  { id: "tidal_heal",     name: "Tidal Heal",     type: CreatureType.Tide,  power: 35, accuracy: 100, description: "Soothing waters restore health.", category: "heal" },
  { id: "shell_guard",    name: "Shell Guard",    type: CreatureType.Tide,  power: 0, accuracy: 100, description: "Retreats into a shell, raising defense.", category: "buff_def" },
];

const MOVE_MAP = new Map<string, MoveDefinition>();
for (const m of ALL_MOVES) {
  MOVE_MAP.set(m.id, m);
}

export function getMoveById(id: string): MoveDefinition {
  const move = MOVE_MAP.get(id);
  if (!move) throw new Error(`Unknown move: ${id}`);
  return move;
}
