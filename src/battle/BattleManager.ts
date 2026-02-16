import type { MoveDefinition, FightOption } from "../core/types";
import { CreatureInstance } from "../creatures/CreatureInstance";
import { calculateDamage, type DamageResult } from "./DamageCalculator";
import { chooseAIAction, type AIAction } from "./BattleAI";
import { getMoveById } from "./MoveData";

export type BattlePhase =
  | "start"
  | "player_turn"
  | "enemy_turn"
  | "animating"
  | "victory"
  | "defeat";

export interface BattleEvent {
  type:
    | "battle_start"
    | "player_attack"
    | "enemy_attack"
    | "miss"
    | "victory"
    | "defeat"
    | "switch"
    | "player_turn_ready"
    | "defend"
    | "support";
  attacker?: string;
  defender?: string;
  move?: MoveDefinition;
  result?: DamageResult;
  message: string;
}

type BattleEventCallback = (event: BattleEvent) => void;

interface CreatureBattleState {
  defending: boolean;
  atkBoost: number;
  defBoost: number;
}

export class BattleManager {
  playerTeam: CreatureInstance[];
  activePlayerIndex: number;
  enemyCreature: CreatureInstance;
  phase: BattlePhase = "start";
  fightOption: FightOption;
  private onEvent: BattleEventCallback;
  private battleStates = new Map<string, CreatureBattleState>();

  constructor(
    playerTeam: CreatureInstance[],
    enemyCreature: CreatureInstance,
    fightOption: FightOption,
    onEvent: BattleEventCallback,
  ) {
    this.playerTeam = playerTeam.filter((c) => c.isAlive);
    this.activePlayerIndex = 0;
    this.enemyCreature = enemyCreature;
    this.fightOption = fightOption;
    this.onEvent = onEvent;
  }

  get activePlayer(): CreatureInstance {
    return this.playerTeam[this.activePlayerIndex];
  }

  getState(creature: CreatureInstance): CreatureBattleState {
    const key = creature.instanceId;
    if (!this.battleStates.has(key)) {
      this.battleStates.set(key, { defending: false, atkBoost: 0, defBoost: 0 });
    }
    return this.battleStates.get(key)!;
  }

  start(): void {
    this.onEvent({
      type: "battle_start",
      message: `A wild ${this.enemyCreature.definition.name} appeared!`,
    });

    if (this.activePlayer.stats.speed >= this.enemyCreature.stats.speed) {
      this.phase = "player_turn";
      this.onEvent({
        type: "player_turn_ready",
        message: `What will ${this.activePlayer.definition.name} do?`,
      });
    } else {
      this.phase = "enemy_turn";
      this.doEnemyTurn();
    }
  }

  getPlayerMoves(): MoveDefinition[] {
    return this.activePlayer.definition.moves.map(getMoveById);
  }

  // ─── Player: Defend ────────────────────────────────────────

  defend(): void {
    if (this.phase !== "player_turn") return;
    if (!this.activePlayer.isAlive) return;

    const state = this.getState(this.activePlayer);
    state.defending = true;

    this.phase = "enemy_turn";
    this.onEvent({
      type: "defend",
      attacker: this.activePlayer.definition.name,
      message: `${this.activePlayer.definition.name} braces for impact!`,
    });
  }

  // ─── Player: Select Move ──────────────────────────────────

  selectMove(moveId: string): void {
    if (this.phase !== "player_turn") return;
    if (!this.activePlayer.isAlive) return;
    this.phase = "animating";

    const move = getMoveById(moveId);

    // Support moves (heal, buff) don't target the enemy
    if (move.category === "heal") {
      this.handleHeal(this.activePlayer, move, true);
      return;
    }
    if (move.category === "buff_atk") {
      this.handleBuff(this.activePlayer, move, "atkBoost", true);
      return;
    }
    if (move.category === "buff_def") {
      this.handleBuff(this.activePlayer, move, "defBoost", true);
      return;
    }

    // Attack move
    this.executeAttack(this.activePlayer, this.enemyCreature, move, true);
  }

  // ─── Enemy Turn ───────────────────────────────────────────

  doEnemyTurn(): void {
    if (this.phase !== "enemy_turn") return;

    const action = chooseAIAction(this.enemyCreature, this.activePlayer, this.getState(this.enemyCreature));

    if (action.type === "defend") {
      const state = this.getState(this.enemyCreature);
      state.defending = true;
      this.phase = "player_turn";
      this.onEvent({
        type: "defend",
        attacker: this.enemyCreature.definition.name,
        message: `${this.enemyCreature.definition.name} braces for impact!`,
      });
      return;
    }

    const move = action.move;

    if (move.category === "heal") {
      this.handleHeal(this.enemyCreature, move, false);
      return;
    }
    if (move.category === "buff_atk") {
      this.handleBuff(this.enemyCreature, move, "atkBoost", false);
      return;
    }
    if (move.category === "buff_def") {
      this.handleBuff(this.enemyCreature, move, "defBoost", false);
      return;
    }

    this.executeAttack(this.enemyCreature, this.activePlayer, move, false);
  }

  // ─── Shared: Execute Attack ───────────────────────────────

  private executeAttack(
    attacker: CreatureInstance,
    defender: CreatureInstance,
    move: MoveDefinition,
    isPlayer: boolean,
  ): void {
    const atkState = this.getState(attacker);
    const defState = this.getState(defender);

    const result = calculateDamage(attacker, defender, move, {
      attackBoost: atkState.atkBoost,
      defenseBoost: defState.defBoost,
      defending: defState.defending,
    });

    // Clear defending flag after it absorbs one hit
    defState.defending = false;

    if (!result.hit) {
      this.phase = isPlayer ? "enemy_turn" : "player_turn";
      this.onEvent({
        type: "miss",
        attacker: attacker.definition.name,
        move,
        message: `${attacker.definition.name} used ${move.name} but missed!`,
      });
      return;
    }

    defender.takeDamage(result.damage);
    let extra = "";
    if (result.effectiveness >= 2) extra = " Super effective!";
    else if (result.effectiveness <= 0.5) extra = " Not very effective...";

    const eventType = isPlayer ? "player_attack" : "enemy_attack";
    const attackEvent: BattleEvent = {
      type: eventType,
      attacker: attacker.definition.name,
      defender: defender.definition.name,
      move,
      result,
      message: `${attacker.definition.name} used ${move.name}!${extra} Dealt ${result.damage} damage.`,
    };

    if (isPlayer) {
      this.resolvePlayerAttack(attackEvent);
    } else {
      this.resolveEnemyAttack(attackEvent);
    }
  }

  private resolvePlayerAttack(event: BattleEvent): void {
    if (!this.enemyCreature.isAlive) {
      this.phase = "victory";
      this.onEvent(event);
      this.onEvent({
        type: "victory",
        message: `${this.enemyCreature.definition.name} was defeated!`,
      });
      return;
    }

    this.phase = "enemy_turn";
    this.onEvent(event);
  }

  private resolveEnemyAttack(event: BattleEvent): void {
    if (!this.activePlayer.isAlive) {
      const aliveTeammate = this.playerTeam.findIndex(
        (c, i) => i !== this.activePlayerIndex && c.isAlive,
      );
      if (aliveTeammate === -1) {
        this.phase = "defeat";
        this.onEvent(event);
        this.onEvent({
          type: "defeat",
          message: "All your creatures have fainted!",
        });
        return;
      }
      this.phase = "player_turn";
      this.onEvent(event);
      return;
    }

    this.phase = "player_turn";
    this.onEvent(event);
  }

  // ─── Shared: Heal ─────────────────────────────────────────

  private handleHeal(
    creature: CreatureInstance,
    move: MoveDefinition,
    isPlayer: boolean,
  ): void {
    const healed = creature.heal(move.power);

    this.phase = isPlayer ? "enemy_turn" : "player_turn";
    this.onEvent({
      type: "support",
      attacker: creature.definition.name,
      move,
      message: `${creature.definition.name} used ${move.name}! Restored ${healed} HP.`,
    });
  }

  // ─── Shared: Buff ─────────────────────────────────────────

  private handleBuff(
    creature: CreatureInstance,
    move: MoveDefinition,
    stat: "atkBoost" | "defBoost",
    isPlayer: boolean,
  ): void {
    const state = this.getState(creature);
    const cap = 1.0;
    const increment = 0.3;

    if (state[stat] >= cap) {
      this.phase = isPlayer ? "enemy_turn" : "player_turn";
      this.onEvent({
        type: "support",
        attacker: creature.definition.name,
        move,
        message: `${creature.definition.name} used ${move.name}! But it can't go any higher!`,
      });
      return;
    }

    state[stat] = Math.min(state[stat] + increment, cap);
    const statName = stat === "atkBoost" ? "Attack" : "Defense";

    this.phase = isPlayer ? "enemy_turn" : "player_turn";
    this.onEvent({
      type: "support",
      attacker: creature.definition.name,
      move,
      message: `${creature.definition.name} used ${move.name}! ${statName} rose!`,
    });
  }

  // ─── Switch ───────────────────────────────────────────────

  switchCreature(index: number): void {
    if (index === this.activePlayerIndex) return;
    if (!this.playerTeam[index].isAlive) return;

    this.activePlayerIndex = index;
    this.phase = "enemy_turn";
    this.onEvent({
      type: "switch",
      message: `Go, ${this.activePlayer.definition.name}!`,
    });
  }

  // ─── Rewards ──────────────────────────────────────────────

  getVictoryRewards(): { coins: number; xp: number; captureChance: number } {
    const rarityCapture: Record<string, number> = {
      common: 0.8,
      uncommon: 0.5,
      rare: 0.25,
      legendary: 0.1,
    };

    return {
      coins: this.fightOption.coinReward,
      xp: 30 + this.enemyCreature.level * 10,
      captureChance: rarityCapture[this.enemyCreature.definition.rarity] ?? 0.5,
    };
  }

  getDefeatRewards(): { coins: number } {
    return { coins: this.fightOption.consolationCoins };
  }
}
