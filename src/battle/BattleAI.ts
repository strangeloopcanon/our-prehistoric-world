import type { MoveDefinition } from "../core/types";
import type { CreatureInstance } from "../creatures/CreatureInstance";
import { getTypeEffectiveness } from "../creatures/TypeChart";
import { getMoveById } from "./MoveData";

export type AIAction =
  | { type: "move"; move: MoveDefinition }
  | { type: "defend" };

interface BattleState {
  defending: boolean;
  atkBoost: number;
  defBoost: number;
}

/**
 * AI decision-making: considers healing, buffing, defending, and attacking
 * based on the current battle situation.
 */
export function chooseAIAction(
  aiCreature: CreatureInstance,
  playerCreature: CreatureInstance,
  state: BattleState,
): AIAction {
  const moves = aiCreature.definition.moves.map(getMoveById);
  const hpPct = aiCreature.currentHp / aiCreature.maxHp;

  const healMoves = moves.filter((m) => m.category === "heal");
  const buffAtkMoves = moves.filter((m) => m.category === "buff_atk");
  const buffDefMoves = moves.filter((m) => m.category === "buff_def");
  const attackMoves = moves.filter((m) => m.category === "attack");

  // Low HP: try to heal (50% chance if below 30%)
  if (hpPct < 0.3 && healMoves.length > 0 && Math.random() < 0.5) {
    return { type: "move", move: healMoves[0] };
  }

  // Low-ish HP: consider defending (20% chance if below 50%)
  if (hpPct < 0.5 && Math.random() < 0.2) {
    return { type: "defend" };
  }

  // Buff attack if not yet buffed much (15% chance)
  if (state.atkBoost < 0.6 && buffAtkMoves.length > 0 && Math.random() < 0.15) {
    return { type: "move", move: buffAtkMoves[0] };
  }

  // Buff defense if not yet buffed much (15% chance)
  if (state.defBoost < 0.6 && buffDefMoves.length > 0 && Math.random() < 0.15) {
    return { type: "move", move: buffDefMoves[0] };
  }

  // Moderate HP heal (25% chance if below 50%)
  if (hpPct < 0.5 && healMoves.length > 0 && Math.random() < 0.25) {
    return { type: "move", move: healMoves[0] };
  }

  // Fall through to weighted-random attack selection
  if (attackMoves.length === 0) {
    // No attack moves available; use any move or defend
    if (moves.length > 0) return { type: "move", move: moves[0] };
    return { type: "defend" };
  }

  return { type: "move", move: chooseAttackMove(attackMoves, playerCreature) };
}

/**
 * Weighted-random attack move selection favouring super-effective moves.
 */
function chooseAttackMove(
  attackMoves: MoveDefinition[],
  playerCreature: CreatureInstance,
): MoveDefinition {
  const weights = attackMoves.map((move) => {
    const eff = getTypeEffectiveness(move.type, playerCreature.definition.type);
    let weight = 1;

    if (eff >= 2) weight = 4;
    else if (eff > 1) weight = 2;
    else if (eff < 1) weight = 0.3;

    weight *= 0.5 + (move.power / 100) * 0.5;
    return weight;
  });

  const totalWeight = weights.reduce((sum, w) => sum + w, 0);
  let roll = Math.random() * totalWeight;

  for (let i = 0; i < attackMoves.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return attackMoves[i];
  }

  return attackMoves[attackMoves.length - 1];
}
