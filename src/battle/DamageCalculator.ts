import type { MoveDefinition } from "../core/types";
import type { CreatureInstance } from "../creatures/CreatureInstance";
import { getTypeEffectiveness } from "../creatures/TypeChart";

export interface DamageResult {
  damage: number;
  effectiveness: number;
  hit: boolean;
}

export interface DamageModifiers {
  attackBoost: number;
  defenseBoost: number;
  defending: boolean;
}

/**
 * Pokemon-style damage formula adapted for Sumsa.
 * damage = ((2 * level / 5 + 2) * power * atk / def / 50 + 2) * typeMultiplier * random
 *
 * Modifiers:
 *  - attackBoost / defenseBoost: additive multiplier (0.3 per buff, max 1.0)
 *  - defending: halves final damage when the defender is bracing
 */
export function calculateDamage(
  attacker: CreatureInstance,
  defender: CreatureInstance,
  move: MoveDefinition,
  modifiers?: Partial<DamageModifiers>,
): DamageResult {
  const hitRoll = Math.random() * 100;
  if (hitRoll > move.accuracy) {
    return { damage: 0, effectiveness: 1, hit: false };
  }

  const level = attacker.level;
  const atk = attacker.stats.attack * (1 + (modifiers?.attackBoost ?? 0));
  const def = defender.stats.defense * (1 + (modifiers?.defenseBoost ?? 0));
  const power = move.power;

  const effectiveness = getTypeEffectiveness(move.type, defender.definition.type);

  const stab = move.type === attacker.definition.type ? 1.3 : 1.0;

  const random = 0.85 + Math.random() * 0.15;

  const baseDamage =
    ((2 * level / 5 + 2) * power * (atk / def)) / 50 + 2;
  let totalDamage = Math.max(1, Math.round(baseDamage * effectiveness * stab * random));

  if (modifiers?.defending) {
    totalDamage = Math.max(1, Math.round(totalDamage * 0.5));
  }

  return { damage: totalDamage, effectiveness, hit: true };
}
