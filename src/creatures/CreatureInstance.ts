import type { BaseStats, CreatureDefinition, CreatureSaveData } from "../core/types";

/** XP needed to reach next level: 50 * currentLevel */
function xpForLevel(level: number): number {
  return 50 * level;
}

/**
 * Runtime creature with mutable state.
 * Wraps a CreatureDefinition with HP, XP, and level.
 */
export class CreatureInstance {
  readonly definition: CreatureDefinition;
  readonly instanceId: string;
  level: number;
  xp: number;
  currentHp: number;

  constructor(definition: CreatureDefinition, instanceId: string, level = 1, xp = 0) {
    this.definition = definition;
    this.instanceId = instanceId;
    this.level = level;
    this.xp = xp;
    this.currentHp = this.maxHp;
  }

  /** Stats scale with level: base + (level - 1) * 2 */
  get stats(): BaseStats {
    const b = this.definition.baseStats;
    const bonus = (this.level - 1) * 2;
    return {
      hp: b.hp + bonus * 3,
      attack: b.attack + bonus,
      defense: b.defense + bonus,
      speed: b.speed + bonus,
    };
  }

  get maxHp(): number {
    return this.stats.hp;
  }

  get isAlive(): boolean {
    return this.currentHp > 0;
  }

  get hpPercent(): number {
    return Math.max(0, this.currentHp / this.maxHp);
  }

  takeDamage(amount: number): number {
    const actual = Math.min(this.currentHp, Math.max(1, Math.round(amount)));
    this.currentHp -= actual;
    if (this.currentHp < 0) this.currentHp = 0;
    return actual;
  }

  heal(amount: number): number {
    const missing = this.maxHp - this.currentHp;
    const actual = Math.min(missing, Math.round(amount));
    this.currentHp += actual;
    return actual;
  }

  fullHeal(): void {
    this.currentHp = this.maxHp;
  }

  /** Add XP and return true if a level-up occurred. */
  addXp(amount: number): boolean {
    this.xp += amount;
    let leveled = false;
    while (this.xp >= xpForLevel(this.level)) {
      this.xp -= xpForLevel(this.level);
      this.level++;
      leveled = true;
    }
    if (leveled) {
      this.currentHp = this.maxHp;
    }
    return leveled;
  }

  toSaveData(): CreatureSaveData {
    return {
      definitionId: this.definition.id,
      level: this.level,
      xp: this.xp,
      instanceId: this.instanceId,
    };
  }
}
