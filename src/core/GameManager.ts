import * as THREE from "three";
import {
  GameScene,
  Rarity,
  type FightOption,
  type GameSaveData,
} from "./types";
import { saveGame, loadGame, hasSave } from "./SaveManager";
import { UIManager } from "../ui/UIManager";
import { SceneManager } from "../renderer/SceneManager";
import { CreatureInstance } from "../creatures/CreatureInstance";
import { ALL_CREATURES, getCreatureById } from "../creatures/CreatureData";
import { BattleManager, type BattleEvent } from "../battle/BattleManager";
import { getMoveById } from "../battle/MoveData";
import type { MoveCategory } from "./types";
import { buildCreatureMesh, animateCreatureIdle } from "../renderer/CreatureMeshBuilder";
import { getArenaMaterial, getRockMaterial, getFernPropMaterial } from "../renderer/Materials";
import { ZooManager } from "../zoo/ZooManager";
import { ZooRenderer } from "../zoo/ZooRenderer";
import { ZooCamera } from "../zoo/ZooCamera";
import { openPack } from "../packs/PackManager";
import { getPackById } from "../packs/PackData";

const FIGHT_OPTIONS: FightOption[] = [
  { id: "easy", name: "Scuffling Younglings", difficulty: "easy", enemyLevel: 2, coinReward: 50, consolationCoins: 10 },
  { id: "medium", name: "Roaming Beasts", difficulty: "medium", enemyLevel: 5, coinReward: 120, consolationCoins: 25 },
  { id: "hard", name: "Ancient Alphas", difficulty: "hard", enemyLevel: 10, coinReward: 300, consolationCoins: 50 },
];

/**
 * Central orchestrator. Owns all game state and wires UI, rendering, and logic.
 */
export class GameManager {
  // State
  coins = 0;
  ownedCreatures: CreatureInstance[] = [];
  private nextInstanceId = 1;
  private currentScene: GameScene = GameScene.MainMenu;

  // Subsystems
  private ui: UIManager;
  private sceneManager: SceneManager;
  private canvas: HTMLCanvasElement;

  // Zoo
  private zooManager!: ZooManager;
  private zooRenderer: ZooRenderer | null = null;
  private zooCamera: ZooCamera | null = null;
  private zooScene: THREE.Scene | null = null;
  private zooCam: THREE.PerspectiveCamera | null = null;

  // Battle
  private battleManager: BattleManager | null = null;
  private battleScene: THREE.Scene | null = null;
  private battleCam: THREE.PerspectiveCamera | null = null;
  private playerMesh: THREE.Group | null = null;
  private enemyMesh: THREE.Group | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.sceneManager = new SceneManager(canvas);
    this.ui = new UIManager();
    this.zooManager = new ZooManager();
    this.bindUI();
  }

  // ─── Initialisation ────────────────────────────────────────

  start(): void {
    const continueBtn = document.getElementById("btn-continue") as HTMLButtonElement;
    if (continueBtn) {
      continueBtn.disabled = !hasSave();
    }
    this.showScene(GameScene.MainMenu);
    // Show a placeholder scene behind the menu
    const scene = this.sceneManager.createScene();
    const cam = this.sceneManager.createCamera();
    cam.position.set(0, 3, 6);
    cam.lookAt(0, 0, 0);
    this.sceneManager.setActive(scene, cam);
  }

  // ─── Scene Management ──────────────────────────────────────

  private showScene(scene: GameScene): void {
    this.currentScene = scene;

    switch (scene) {
      case GameScene.MainMenu:
        this.ui.showScreen(GameScene.MainMenu);
        break;

      case GameScene.Zoo:
        this.enterZoo();
        break;

      case GameScene.FightSelect:
        this.enterFightSelect();
        break;

      case GameScene.Battle:
        // Battle is entered via startBattle()
        break;

      case GameScene.PackShop:
        this.ui.showScreen(GameScene.PackShop);
        this.ui.setText("pack-shop-coins", String(this.coins));
        this.updatePackButtons();
        break;

      case GameScene.Collection:
        this.enterCollection();
        break;
    }
  }

  // ─── Zoo ───────────────────────────────────────────────────

  private enterZoo(): void {
    this.ui.showScreen(GameScene.Zoo);
    this.updateZooHUD();

    // Clean up previous zoo resources
    this.zooCamera?.destroy();
    this.zooRenderer?.dispose();

    // Auto-place unplaced creatures BEFORE building the 3D grid
    this.autoPlaceCreatures();

    // Build zoo 3D scene
    this.zooScene = this.sceneManager.createScene();
    this.zooCam = this.sceneManager.createCamera();

    const gridWorldSize = this.zooManager.gridSize * 3;
    const centerX = (this.zooManager.gridSize - 1) * 3 / 2;
    const centerZ = (this.zooManager.gridSize - 1) * 3 / 2;
    this.zooCam.position.set(centerX, gridWorldSize * 0.9, centerZ + gridWorldSize * 0.8);
    this.zooCam.lookAt(centerX, 0, centerZ);

    this.zooRenderer = new ZooRenderer(this.zooScene, this.zooManager);

    const creatureMap = new Map<string, CreatureInstance>();
    for (const c of this.ownedCreatures) {
      creatureMap.set(c.instanceId, c);
    }
    this.zooRenderer.buildGrid(creatureMap);

    this.zooCamera = new ZooCamera(this.zooCam, this.canvas);

    this.sceneManager.setActive(this.zooScene, this.zooCam, (time) => {
      this.zooRenderer?.animate(time);
    });
  }

  private autoPlaceCreatures(): void {
    const placedIds = new Set(
      this.zooManager.slots
        .filter((s) => s.creatureInstanceId !== null)
        .map((s) => s.creatureInstanceId!),
    );
    const unplaced = this.ownedCreatures.filter(
      (c) => !placedIds.has(c.instanceId),
    );
    const emptySlots = this.zooManager.getEmptySlots();

    for (let i = 0; i < unplaced.length && i < emptySlots.length; i++) {
      this.zooManager.placeCreature(emptySlots[i].index, unplaced[i].instanceId);
    }
  }

  private updateZooHUD(): void {
    this.ui.setText("zoo-coins", String(this.coins));
    this.ui.setText("zoo-creature-count", String(this.ownedCreatures.length));
  }

  // ─── Fight Select ──────────────────────────────────────────

  private enterFightSelect(): void {
    this.ui.showScreen(GameScene.FightSelect);

    const listEl = document.getElementById("fight-list")!;
    listEl.innerHTML = "";

    for (const opt of FIGHT_OPTIONS) {
      const div = document.createElement("div");
      div.className = "fight-option";
      div.innerHTML = `
        <div>
          <strong>${opt.name}</strong>
          <div class="fight-reward">Reward: ${opt.coinReward} coins</div>
        </div>
        <span class="fight-difficulty ${opt.difficulty}">${opt.difficulty.toUpperCase()}</span>
      `;
      div.addEventListener("click", () => this.startBattle(opt));
      listEl.appendChild(div);
    }
  }

  // ─── Battle ────────────────────────────────────────────────

  private startBattle(fightOption: FightOption): void {
    if (this.ownedCreatures.length === 0) return;

    // Pick a random enemy creature, scaled to the fight level
    const enemyDef = ALL_CREATURES[Math.floor(Math.random() * ALL_CREATURES.length)];
    const enemyCreature = new CreatureInstance(
      enemyDef,
      "enemy",
      fightOption.enemyLevel,
    );

    // Heal player team
    for (const c of this.ownedCreatures) c.fullHeal();

    this.battleManager = new BattleManager(
      [...this.ownedCreatures],
      enemyCreature,
      fightOption,
      (event) => this.handleBattleEvent(event),
    );

    // Build battle scene
    this.battleScene = this.sceneManager.createScene();
    this.battleCam = this.sceneManager.createCamera();
    this.battleCam.position.set(0, 5, 10);
    this.battleCam.lookAt(0, 0.5, 0);

    // Ground plane
    const groundGeo = new THREE.PlaneGeometry(30, 30);
    const ground = new THREE.Mesh(groundGeo, getArenaMaterial());
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.01;
    this.battleScene.add(ground);

    // Arena circle (lighter area where the fight happens)
    const arenaGeo = new THREE.CircleGeometry(7, 32);
    const arenaMat = new THREE.MeshLambertMaterial({ color: 0x6a5a40 });
    const arena = new THREE.Mesh(arenaGeo, arenaMat);
    arena.rotation.x = -Math.PI / 2;
    arena.position.y = 0.01;
    this.battleScene.add(arena);

    // Scatter rocks and ferns around the arena edges
    this.addBattleProps(this.battleScene);

    // Player creature mesh (front-centre-left, scaled up)
    this.playerMesh = buildCreatureMesh(
      this.battleManager.activePlayer.definition,
    );
    this.playerMesh.position.set(-1.8, 0.8, 2.5);
    this.playerMesh.rotation.y = 0.3;
    this.playerMesh.scale.setScalar(1.3);
    this.battleScene.add(this.playerMesh);

    // Enemy creature mesh (back-centre-right, scaled up)
    this.enemyMesh = buildCreatureMesh(enemyDef);
    this.enemyMesh.position.set(1.8, 0.8, -1.5);
    this.enemyMesh.rotation.y = Math.PI + 0.3;
    this.enemyMesh.scale.setScalar(1.3);
    this.battleScene.add(this.enemyMesh);

    this.sceneManager.setActive(this.battleScene, this.battleCam, (time) => {
      if (this.playerMesh) animateCreatureIdle(this.playerMesh, time);
      if (this.enemyMesh) animateCreatureIdle(this.enemyMesh, time);
    });

    this.ui.showScreen(GameScene.Battle);

    // Show "appeared" message for a moment before first turn
    this.ui.setText("battle-log", `A wild ${enemyDef.name} appeared!`);
    setTimeout(() => {
      this.battleManager?.start();
    }, 1000);
  }

  private handleBattleEvent(event: BattleEvent): void {
    this.ui.setText("battle-log", event.message);

    if (event.result && event.result.hit) {
      const hitEnemy = event.type === "player_attack";
      this.playAttackAnimation(hitEnemy);
      this.showDamageNumber(
        event.result.damage,
        hitEnemy,
        event.result.effectiveness >= 2,
      );
    }

    // Show heal numbers floating up
    if (event.type === "support" && event.move?.category === "heal") {
      const isPlayer = this.battleManager
        ? event.attacker === this.battleManager.activePlayer.definition.name
        : false;
      this.showHealNumber(event.move.power, isPlayer);
    }

    // Defend visual: pulse the defending creature
    if (event.type === "defend") {
      const isPlayer = this.battleManager
        ? event.attacker === this.battleManager.activePlayer.definition.name
        : false;
      this.playDefendAnimation(isPlayer);
    }

    this.updateBattleUI();

    if (event.type === "victory") {
      this.handleVictory();
      return;
    }
    if (event.type === "defeat") {
      this.handleDefeat();
      return;
    }

    // If active creature just died but teammates remain, force switch
    if (
      this.battleManager &&
      this.battleManager.phase === "player_turn" &&
      !this.battleManager.activePlayer.isAlive
    ) {
      this.showSwitchPanel(true);
      return;
    }

    // Schedule enemy turn when it's their turn (after player attack, miss, defend, or switch)
    this.scheduleEnemyTurn();
  }

  /** Schedule the AI turn if the phase is enemy_turn. Single point of control. */
  private scheduleEnemyTurn(): void {
    if (!this.battleManager || this.battleManager.phase !== "enemy_turn") return;
    setTimeout(() => {
      const bm = this.battleManager;
      if (!bm || bm.phase !== "enemy_turn") return;
      bm.doEnemyTurn();
      this.updateBattleUI();

      // doEnemyTurn mutates the phase; re-read without narrowing
      const phaseAfter: string = bm.phase;
      if (phaseAfter === "player_turn" && !bm.activePlayer.isAlive) {
        this.showSwitchPanel(true);
      }
    }, 800);
  }

  private updateBattleUI(): void {
    if (!this.battleManager) return;
    const bm = this.battleManager;

    const player = bm.activePlayer;
    const enemy = bm.enemyCreature;

    this.ui.setText("player-name", player.definition.name);
    this.ui.setText("player-level", `Lv.${player.level}`);
    this.ui.setText("player-hp-text", `${Math.max(0, player.currentHp)}/${player.maxHp}`);
    const pBar = document.getElementById("player-hp-bar") as HTMLElement;
    if (pBar) {
      const pct = player.hpPercent * 100;
      pBar.style.width = `${pct}%`;
      pBar.className = "hp-bar" + (pct < 25 ? " low" : pct < 50 ? " medium" : "");
    }

    this.ui.setText("enemy-name", enemy.definition.name);
    this.ui.setText("enemy-level", `Lv.${enemy.level}`);
    this.ui.setText("enemy-hp-text", `${Math.max(0, enemy.currentHp)}/${enemy.maxHp}`);
    const eBar = document.getElementById("enemy-hp-bar") as HTMLElement;
    if (eBar) {
      const ePct = enemy.hpPercent * 100;
      eBar.style.width = `${ePct}%`;
      eBar.className = "hp-bar" + (ePct < 25 ? " low" : ePct < 50 ? " medium" : "");
    }

    // Buff indicators
    this.renderBuffIndicators("player-info", bm.getState(player));
    this.renderBuffIndicators("enemy-info", bm.getState(enemy));

    // Move buttons
    const movesEl = document.getElementById("move-buttons")!;
    movesEl.innerHTML = "";

    if (bm.phase === "player_turn") {
      const moves = bm.getPlayerMoves();
      for (const move of moves) {
        const btn = document.createElement("button");
        const category: MoveCategory = move.category;

        btn.className = `move-btn type-${move.type}`;
        if (category === "heal") btn.classList.add("move-heal");
        else if (category === "buff_atk" || category === "buff_def") btn.classList.add("move-buff");

        btn.innerHTML = `${move.name}<span class="move-support-label">${this.getMoveSubLabel(move.category, move.power)}</span>`;
        btn.addEventListener("click", () => {
          bm.selectMove(move.id);
        });
        movesEl.appendChild(btn);
      }
    }

    // Defend button
    const defendBtn = document.getElementById("btn-defend") as HTMLButtonElement;
    if (defendBtn) {
      defendBtn.disabled = bm.phase !== "player_turn";
    }

    // Switch button visibility
    const switchBtn = document.getElementById("btn-switch") as HTMLButtonElement;
    if (switchBtn) {
      const hasAliveTeammates = bm.playerTeam.some(
        (c, i) => i !== bm.activePlayerIndex && c.isAlive,
      );
      switchBtn.disabled = bm.phase !== "player_turn" || !hasAliveTeammates;
    }

    // Update player mesh if switched
    if (
      this.playerMesh &&
      this.battleScene &&
      this.playerMesh.userData["creatureId"] !== player.definition.id
    ) {
      this.battleScene.remove(this.playerMesh);
      this.playerMesh = buildCreatureMesh(player.definition);
      this.playerMesh.position.set(-1.8, 0.8, 2.5);
      this.playerMesh.rotation.y = 0.3;
      this.playerMesh.scale.setScalar(1.3);
      this.battleScene.add(this.playerMesh);
    }
  }

  private getMoveSubLabel(category: MoveCategory, power: number): string {
    switch (category) {
      case "attack":
        return `Pow: ${power} | Attack`;
      case "heal":
        return `Heal ${power} HP`;
      case "buff_atk":
        return "Boosts Attack";
      case "buff_def":
        return "Boosts Defense";
    }
  }

  private renderBuffIndicators(
    containerClass: string,
    state: { defending: boolean; atkBoost: number; defBoost: number },
  ): void {
    const parent = document.querySelector(`.${containerClass}`);
    if (!parent) return;

    let indicators = parent.querySelector(".buff-indicators") as HTMLElement;
    if (!indicators) {
      indicators = document.createElement("div");
      indicators.className = "buff-indicators";
      parent.appendChild(indicators);
    }
    indicators.innerHTML = "";

    if (state.defending) {
      const tag = document.createElement("span");
      tag.className = "buff-tag defending";
      tag.textContent = "Defending";
      indicators.appendChild(tag);
    }
    if (state.atkBoost > 0) {
      const tag = document.createElement("span");
      tag.className = "buff-tag atk-up";
      tag.textContent = `ATK +${Math.round(state.atkBoost * 100)}%`;
      indicators.appendChild(tag);
    }
    if (state.defBoost > 0) {
      const tag = document.createElement("span");
      tag.className = "buff-tag def-up";
      tag.textContent = `DEF +${Math.round(state.defBoost * 100)}%`;
      indicators.appendChild(tag);
    }
  }

  /** Scatter environmental props around the battle arena. */
  private addBattleProps(scene: THREE.Scene): void {
    const rockMat = getRockMaterial();
    const fernMat = getFernPropMaterial();

    // Rocks around the perimeter
    const rockPositions: [number, number, number, number][] = [
      [-5, 0.3, -3, 0.7],
      [5.5, 0.25, -2, 0.5],
      [-4, 0.2, 4, 0.4],
      [6, 0.35, 3, 0.6],
      [-6, 0.3, 0, 0.55],
      [3, 0.2, -5, 0.45],
    ];

    for (const [x, h, z, s] of rockPositions) {
      const geo = new THREE.DodecahedronGeometry(s, 0);
      const rock = new THREE.Mesh(geo, rockMat);
      rock.position.set(x, h, z);
      rock.rotation.set(Math.random(), Math.random(), 0);
      scene.add(rock);
    }

    // Simple fern props (cone on a stick)
    const fernPositions: [number, number][] = [
      [-5.5, 2],
      [6, 1],
      [-3, -5],
      [5, -4],
      [-6.5, -1],
    ];

    for (const [x, z] of fernPositions) {
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.07, 0.8, 6),
        rockMat,
      );
      trunk.position.set(x, 0.4, z);
      scene.add(trunk);

      const frond = new THREE.Mesh(
        new THREE.ConeGeometry(0.5, 0.8, 6),
        fernMat,
      );
      frond.position.set(x, 1.0, z);
      scene.add(frond);

      const frond2 = new THREE.Mesh(
        new THREE.ConeGeometry(0.35, 0.5, 6),
        fernMat,
      );
      frond2.position.set(x, 1.5, z);
      scene.add(frond2);
    }
  }

  /** Animate attacker lunging and defender shaking on hit. */
  private playAttackAnimation(hitEnemy: boolean): void {
    const attacker = hitEnemy ? this.playerMesh : this.enemyMesh;
    const defender = hitEnemy ? this.enemyMesh : this.playerMesh;
    if (!attacker || !defender) return;

    const origPos = attacker.position.clone();
    const dir = defender.position.clone().sub(origPos).normalize().multiplyScalar(0.6);

    // Lunge forward
    const startTime = performance.now();
    const animateLunge = () => {
      const elapsed = performance.now() - startTime;
      const t = Math.min(elapsed / 150, 1);
      if (t < 0.5) {
        attacker.position.copy(origPos).addScaledVector(dir, t * 2);
      } else {
        attacker.position.copy(origPos).addScaledVector(dir, (1 - t) * 2);
      }
      if (t < 1) requestAnimationFrame(animateLunge);
      else attacker.position.copy(origPos);
    };
    requestAnimationFrame(animateLunge);

    // Shake defender
    const defOrig = defender.position.clone();
    setTimeout(() => {
      const shakeStart = performance.now();
      const animateShake = () => {
        const elapsed = performance.now() - shakeStart;
        const t = Math.min(elapsed / 300, 1);
        const intensity = (1 - t) * 0.15;
        defender.position.set(
          defOrig.x + (Math.random() - 0.5) * intensity,
          defOrig.y,
          defOrig.z + (Math.random() - 0.5) * intensity,
        );
        if (t < 1) requestAnimationFrame(animateShake);
        else defender.position.copy(defOrig);
      };
      requestAnimationFrame(animateShake);
    }, 100);
  }

  /** Animate defending creature: brief scale-up pulse to show bracing. */
  private playDefendAnimation(isPlayer: boolean): void {
    const mesh = isPlayer ? this.playerMesh : this.enemyMesh;
    if (!mesh) return;

    const origScale = mesh.scale.clone();
    const startTime = performance.now();
    const animate = () => {
      const elapsed = performance.now() - startTime;
      const t = Math.min(elapsed / 400, 1);
      const pulse = 1 + Math.sin(t * Math.PI) * 0.15;
      mesh.scale.copy(origScale).multiplyScalar(pulse);
      if (t < 1) requestAnimationFrame(animate);
      else mesh.scale.copy(origScale);
    };
    requestAnimationFrame(animate);
  }

  private showHealNumber(amount: number, isPlayer: boolean): void {
    const container = document.getElementById("damage-numbers")!;
    const el = document.createElement("div");
    el.className = "damage-number heal";
    el.textContent = `+${amount}`;

    if (isPlayer) {
      el.style.left = "30%";
      el.style.top = "55%";
    } else {
      el.style.left = "60%";
      el.style.top = "25%";
    }

    container.appendChild(el);
    setTimeout(() => el.remove(), 1000);
  }

  private showDamageNumber(
    damage: number,
    hitEnemy: boolean,
    superEffective: boolean,
  ): void {
    const container = document.getElementById("damage-numbers")!;
    const el = document.createElement("div");
    el.className =
      "damage-number" + (superEffective ? " super-effective" : "");
    el.textContent = `-${damage}`;

    // Position roughly over the target
    if (hitEnemy) {
      el.style.left = "60%";
      el.style.top = "25%";
    } else {
      el.style.left = "30%";
      el.style.top = "55%";
    }

    container.appendChild(el);
    setTimeout(() => el.remove(), 1000);
  }

  private handleVictory(): void {
    const rewards = this.battleManager!.getVictoryRewards();
    this.coins += rewards.coins;

    // XP to active creature
    const leveled = this.battleManager!.activePlayer.addXp(rewards.xp);

    // Capture roll
    const captured = Math.random() < rewards.captureChance;
    let capturedCreature: CreatureInstance | null = null;
    if (captured) {
      capturedCreature = this.addCreature(
        this.battleManager!.enemyCreature.definition.id,
      );
    }

    // Show result
    this.ui.setText("result-title", "Victory!");
    let msg = `Earned ${rewards.coins} coins and ${rewards.xp} XP.`;
    if (leveled) {
      msg += ` ${this.battleManager!.activePlayer.definition.name} leveled up!`;
    }
    this.ui.setText("result-message", msg);

    let rewardHtml = "";
    if (capturedCreature) {
      rewardHtml = `<p style="color:#2ecc71; font-size:20px;">Captured ${capturedCreature.definition.name}!</p>`;
    } else {
      rewardHtml = `<p style="color:#999;">The wild creature escaped...</p>`;
    }
    this.ui.setHtml("result-rewards", rewardHtml);

    this.ui.showOverlay("battle-result");
    this.autoSave();
  }

  private handleDefeat(): void {
    const rewards = this.battleManager!.getDefeatRewards();
    this.coins += rewards.coins;

    this.ui.setText("result-title", "Defeat...");
    this.ui.setText(
      "result-message",
      `Your creatures fought bravely. Earned ${rewards.coins} consolation coins.`,
    );
    this.ui.setHtml("result-rewards", "");

    this.ui.showOverlay("battle-result");
    this.autoSave();
  }

  // ─── Switch Creature ───────────────────────────────────────

  private showSwitchPanel(forced = false): void {
    if (!this.battleManager) return;

    const listEl = document.getElementById("switch-list")!;
    listEl.innerHTML = "";

    for (let i = 0; i < this.battleManager.playerTeam.length; i++) {
      const c = this.battleManager.playerTeam[i];
      const card = document.createElement("div");
      card.className = `creature-card rarity-${c.definition.rarity}`;
      if (i === this.battleManager.activePlayerIndex) {
        card.classList.add("selected");
      }

      card.innerHTML = `
        <div class="card-name">${c.definition.name}</div>
        <div class="card-level">Lv.${c.level} | HP: ${c.currentHp}/${c.maxHp}</div>
        <span class="card-type type-${c.definition.type}">${c.definition.type}</span>
      `;

      if (c.isAlive && i !== this.battleManager.activePlayerIndex) {
        card.addEventListener("click", () => {
          this.battleManager!.switchCreature(i);
          this.ui.hideOverlay("switch-panel");
          this.updateBattleUI();
          this.scheduleEnemyTurn();
        });
      } else if (!c.isAlive) {
        card.style.opacity = "0.4";
        card.style.cursor = "not-allowed";
      }

      listEl.appendChild(card);
    }

    // Hide cancel button when switch is forced (creature fainted)
    const cancelBtn = document.getElementById("btn-switch-cancel") as HTMLElement;
    if (cancelBtn) {
      cancelBtn.style.display = forced ? "none" : "";
    }

    this.ui.showOverlay("switch-panel");
  }

  // ─── Packs ─────────────────────────────────────────────────

  private buyPack(packId: string): void {
    const pack = getPackById(packId);
    if (this.coins < pack.cost) return;

    this.coins -= pack.cost;
    const creatureDef = openPack(pack);
    const instance = this.addCreature(creatureDef.id);

    // Show reveal
    const revRarity = document.getElementById("reveal-rarity")!;
    revRarity.textContent = creatureDef.rarity.toUpperCase();
    revRarity.className = `reveal-rarity ${creatureDef.rarity}`;

    this.ui.setText("reveal-name", creatureDef.name);
    this.ui.setText("reveal-type", `${creatureDef.type} type`);

    // Mini 3D creature in reveal
    this.showRevealCreature(creatureDef.id);

    this.ui.showOverlay("pack-reveal");
    this.ui.setText("pack-shop-coins", String(this.coins));
    this.updatePackButtons();
    this.autoSave();

    // Keep reference to suppress unused warning
    void instance;
  }

  private showRevealCreature(creatureId: string): void {
    this.cleanupReveal();
    const container = document.getElementById("reveal-creature-container")!;
    container.innerHTML = "";

    const revealCanvas = document.createElement("canvas");
    revealCanvas.width = 300;
    revealCanvas.height = 300;
    container.appendChild(revealCanvas);

    const renderer = new THREE.WebGLRenderer({
      canvas: revealCanvas,
      antialias: true,
      alpha: true,
    });
    renderer.setSize(300, 300);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    scene.add(new THREE.AmbientLight(0xffeedd, 0.5));
    const dl = new THREE.DirectionalLight(0xffd8a0, 0.9);
    dl.position.set(2, 3, 4);
    scene.add(dl);
    const rl = new THREE.DirectionalLight(0xff6030, 0.2);
    rl.position.set(-2, -1, -3);
    scene.add(rl);

    const cam = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
    cam.position.set(0, 1.5, 4.5);
    cam.lookAt(0, 0.3, 0);

    const def = getCreatureById(creatureId);
    const mesh = buildCreatureMesh(def);
    mesh.position.set(0, 0, 0);
    scene.add(mesh);

    let frameId: number;
    const animate = (time: number) => {
      frameId = requestAnimationFrame(animate);
      mesh.rotation.y = time * 0.002;
      renderer.render(scene, cam);
    };
    frameId = requestAnimationFrame(animate);

    // Store cleanup ref
    container.dataset["cleanup"] = "true";
    const oldCleanup = () => {
      cancelAnimationFrame(frameId);
      renderer.dispose();
    };
    (container as any)._cleanup = oldCleanup;
  }

  private cleanupReveal(): void {
    const container = document.getElementById("reveal-creature-container") as any;
    if (container?._cleanup) {
      container._cleanup();
      container._cleanup = null;
    }
  }

  private updatePackButtons(): void {
    const buttons = document.querySelectorAll(".btn-buy-pack");
    buttons.forEach((btn) => {
      const el = btn as HTMLButtonElement;
      const packId = el.dataset["pack"];
      if (packId) {
        const pack = getPackById(packId);
        el.disabled = this.coins < pack.cost;
      }
    });
  }

  // ─── Collection ────────────────────────────────────────────

  private enterCollection(): void {
    this.ui.showScreen(GameScene.Collection);
    const grid = document.getElementById("collection-grid")!;
    grid.innerHTML = "";

    if (this.ownedCreatures.length === 0) {
      grid.innerHTML =
        '<p style="text-align:center;color:#999;grid-column:1/-1;">No creatures yet. Fight or open packs!</p>';
      return;
    }

    for (const c of this.ownedCreatures) {
      const card = document.createElement("div");
      card.className = `creature-card rarity-${c.definition.rarity}`;
      card.innerHTML = `
        <div class="card-name">${c.definition.name}</div>
        <div class="card-level">Lv.${c.level}</div>
        <div class="card-stats">HP:${c.stats.hp} ATK:${c.stats.attack}<br>DEF:${c.stats.defense} SPD:${c.stats.speed}</div>
        <span class="card-type type-${c.definition.type}">${c.definition.type}</span>
      `;
      card.addEventListener("click", () => this.showCreatureDetail(c));
      grid.appendChild(card);
    }
  }

  // ─── Creature Detail ────────────────────────────────────────

  private showCreatureDetail(creature: CreatureInstance): void {
    const def = creature.definition;
    const stats = creature.stats;

    this.ui.setText("detail-name", def.name);

    const rarityEl = document.getElementById("detail-rarity")!;
    rarityEl.textContent = def.rarity.toUpperCase();
    rarityEl.className = `detail-rarity ${def.rarity}`;

    this.ui.setText("detail-description", def.description);

    const typeEl = document.getElementById("detail-type")!;
    typeEl.textContent = def.type;
    typeEl.className = `detail-type-badge card-type type-${def.type}`;

    this.ui.setText("detail-level", String(creature.level));
    this.ui.setText("detail-hp", String(stats.hp));
    this.ui.setText("detail-atk", String(stats.attack));
    this.ui.setText("detail-def", String(stats.defense));
    this.ui.setText("detail-spd", String(stats.speed));

    // XP bar
    const xpNeeded = 50 * creature.level;
    const xpPct = (creature.xp / xpNeeded) * 100;
    const xpBar = document.getElementById("detail-xp-bar") as HTMLElement;
    if (xpBar) xpBar.style.width = `${xpPct}%`;
    this.ui.setText("detail-xp-text", `${creature.xp} / ${xpNeeded} XP`);

    // Moves list
    const movesEl = document.getElementById("detail-moves")!;
    movesEl.innerHTML = "";
    for (const moveId of def.moves) {
      const move = this.getMoveData(moveId);
      if (!move) continue;
      const item = document.createElement("div");
      item.className = `detail-move-item move-btn type-${move.type}`;
      if (move.category === "heal") item.classList.add("move-heal");
      else if (move.category === "buff_atk" || move.category === "buff_def") item.classList.add("move-buff");

      const metaText = this.getMoveSubLabel(move.category, move.power);
      item.innerHTML = `
        <span class="move-info">${move.name}</span>
        <span class="move-meta">${metaText}</span>
      `;
      movesEl.appendChild(item);
    }

    this.ui.showOverlay("creature-detail");
  }

  private getMoveData(moveId: string) {
    try {
      return getMoveById(moveId);
    } catch {
      return null;
    }
  }

  // ─── Creature Management ───────────────────────────────────

  addCreature(definitionId: string): CreatureInstance {
    const def = getCreatureById(definitionId);
    const instance = new CreatureInstance(
      def,
      `creature_${this.nextInstanceId++}`,
    );
    this.ownedCreatures.push(instance);
    return instance;
  }

  // ─── Save / Load ──────────────────────────────────────────

  private autoSave(): void {
    const data: GameSaveData = {
      creatures: this.ownedCreatures.map((c) => c.toSaveData()),
      zooSlots: this.zooManager.toSaveData(),
      coins: this.coins,
      nextInstanceId: this.nextInstanceId,
    };
    saveGame(data);
  }

  private loadFromSave(): boolean {
    const data = loadGame();
    if (!data) return false;

    try {
      this.coins = data.coins ?? 0;
      this.nextInstanceId = data.nextInstanceId ?? 1;
      this.ownedCreatures = (data.creatures ?? []).map((s) => {
        const def = getCreatureById(s.definitionId);
        return new CreatureInstance(def, s.instanceId, s.level, s.xp);
      });
      this.zooManager = new ZooManager(data.zooSlots);
      return true;
    } catch {
      // Corrupted save -- start fresh
      this.newGame();
      return true;
    }
  }

  private newGame(): void {
    this.coins = 200;
    this.ownedCreatures = [];
    this.nextInstanceId = 1;
    this.zooManager = new ZooManager();

    // Starter creature: give the player a random common creature
    const commons = ALL_CREATURES.filter((c) => c.rarity === Rarity.Common);
    const starter = commons[Math.floor(Math.random() * commons.length)];
    this.addCreature(starter.id);

    this.autoSave();
  }

  // ─── UI Event Binding ──────────────────────────────────────

  private bindUI(): void {
    // Main menu
    document.getElementById("btn-new-game")?.addEventListener("click", () => {
      this.newGame();
      this.showScene(GameScene.Zoo);
    });

    document.getElementById("btn-continue")?.addEventListener("click", () => {
      this.loadFromSave();
      this.showScene(GameScene.Zoo);
    });

    // Zoo
    document.getElementById("btn-fight")?.addEventListener("click", () => {
      if (this.ownedCreatures.length === 0) return;
      this.showScene(GameScene.FightSelect);
    });

    document.getElementById("btn-packs")?.addEventListener("click", () => {
      this.showScene(GameScene.PackShop);
    });

    document.getElementById("btn-collection")?.addEventListener("click", () => {
      this.showScene(GameScene.Collection);
    });

    // Fight select
    document
      .getElementById("btn-fight-back")
      ?.addEventListener("click", () => {
        this.showScene(GameScene.Zoo);
      });

    // Battle
    document.getElementById("btn-defend")?.addEventListener("click", () => {
      if (this.battleManager?.phase === "player_turn") {
        this.battleManager.defend();
        this.updateBattleUI();
        this.scheduleEnemyTurn();
      }
    });

    document.getElementById("btn-switch")?.addEventListener("click", () => {
      if (this.battleManager?.phase === "player_turn") {
        this.showSwitchPanel();
      }
    });

    document.getElementById("btn-result-ok")?.addEventListener("click", () => {
      this.ui.hideOverlay("battle-result");
      this.showScene(GameScene.Zoo);
    });

    document
      .getElementById("btn-switch-cancel")
      ?.addEventListener("click", () => {
        this.ui.hideOverlay("switch-panel");
      });

    // Packs
    document.querySelectorAll(".btn-buy-pack").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const el = e.currentTarget as HTMLElement;
        const packId = el.dataset["pack"];
        if (packId) this.buyPack(packId);
      });
    });

    document.getElementById("btn-pack-back")?.addEventListener("click", () => {
      this.showScene(GameScene.Zoo);
    });

    document.getElementById("btn-reveal-ok")?.addEventListener("click", () => {
      this.cleanupReveal();
      this.ui.hideOverlay("pack-reveal");
      this.updatePackButtons();
      this.updateZooHUD();
    });

    // Collection
    document
      .getElementById("btn-collection-back")
      ?.addEventListener("click", () => {
        this.showScene(GameScene.Zoo);
      });

    // Type Chart
    document.getElementById("btn-type-chart")?.addEventListener("click", () => {
      this.ui.showOverlay("type-chart-screen");
    });

    document
      .getElementById("btn-type-chart-close")
      ?.addEventListener("click", () => {
        this.ui.hideOverlay("type-chart-screen");
      });

    // Creature Detail
    document
      .getElementById("btn-detail-close")
      ?.addEventListener("click", () => {
        this.ui.hideOverlay("creature-detail");
      });
  }
}
