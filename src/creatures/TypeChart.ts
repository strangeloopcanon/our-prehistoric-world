import { CreatureType } from "../core/types";

const SE = 2.0;  // super effective
const NE = 0.5;  // not very effective
const N = 1.0;   // neutral

type EffectivenessMap = Record<CreatureType, Record<CreatureType, number>>;

/**
 * Type effectiveness matrix.
 * Outer key = attacking type, inner key = defending type.
 *
 * Stone  beats Storm,  weak to Fern
 * Fern   beats Stone,  weak to Ember
 * Ember  beats Fern,   weak to Tide
 * Tide   beats Ember,  weak to Storm
 * Storm  beats Tide,   weak to Stone
 *
 * This forms a clean 5-way cycle:
 * Stone > Storm > Tide > Ember > Fern > Stone
 */
const CHART: EffectivenessMap = {
  [CreatureType.Stone]: {
    [CreatureType.Stone]: N,
    [CreatureType.Fern]:  NE,  // Stone weak vs Fern
    [CreatureType.Ember]: N,
    [CreatureType.Tide]:  N,
    [CreatureType.Storm]: SE,  // Stone beats Storm
  },
  [CreatureType.Fern]: {
    [CreatureType.Stone]: SE,  // Fern beats Stone
    [CreatureType.Fern]:  N,
    [CreatureType.Ember]: NE,  // Fern weak vs Ember
    [CreatureType.Tide]:  N,
    [CreatureType.Storm]: N,
  },
  [CreatureType.Ember]: {
    [CreatureType.Stone]: N,
    [CreatureType.Fern]:  SE,  // Ember beats Fern
    [CreatureType.Ember]: N,
    [CreatureType.Tide]:  NE,  // Ember weak vs Tide
    [CreatureType.Storm]: N,
  },
  [CreatureType.Tide]: {
    [CreatureType.Stone]: N,
    [CreatureType.Fern]:  N,
    [CreatureType.Ember]: SE,  // Tide beats Ember
    [CreatureType.Tide]:  N,
    [CreatureType.Storm]: NE,  // Tide weak vs Storm
  },
  [CreatureType.Storm]: {
    [CreatureType.Stone]: NE,  // Storm weak vs Stone
    [CreatureType.Fern]:  N,
    [CreatureType.Ember]: N,
    [CreatureType.Tide]:  SE,  // Storm beats Tide
    [CreatureType.Storm]: N,
  },
};

export function getTypeEffectiveness(
  attackType: CreatureType,
  defendType: CreatureType,
): number {
  return CHART[attackType][defendType];
}
