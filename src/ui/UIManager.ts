import { GameScene } from "../core/types";

const SCREEN_IDS: Record<GameScene, string> = {
  [GameScene.MainMenu]: "main-menu",
  [GameScene.Zoo]: "zoo-hud",
  [GameScene.FightSelect]: "fight-select",
  [GameScene.Battle]: "battle-hud",
  [GameScene.PackShop]: "pack-shop",
  [GameScene.Collection]: "collection-screen",
};

/**
 * Manages visibility of HTML UI screens layered over the 3D canvas.
 */
export class UIManager {
  private currentScreens: Set<string> = new Set();

  showScreen(scene: GameScene): void {
    this.hideAll();
    const id = SCREEN_IDS[scene];
    const el = document.getElementById(id);
    if (el) {
      el.classList.remove("hidden");
      this.currentScreens.add(id);
    }
  }

  showOverlay(elementId: string): void {
    const el = document.getElementById(elementId);
    if (el) {
      el.classList.remove("hidden");
      this.currentScreens.add(elementId);
    }
  }

  hideOverlay(elementId: string): void {
    const el = document.getElementById(elementId);
    if (el) {
      el.classList.add("hidden");
      this.currentScreens.delete(elementId);
    }
  }

  hideAll(): void {
    for (const id of Object.values(SCREEN_IDS)) {
      const el = document.getElementById(id);
      if (el) el.classList.add("hidden");
    }
    // Also hide overlays
    for (const overlayId of ["battle-result", "switch-panel", "pack-reveal", "type-chart-screen", "creature-detail"]) {
      const el = document.getElementById(overlayId);
      if (el) el.classList.add("hidden");
    }
    this.currentScreens.clear();
  }

  /** Helper to set text content of an element by ID. */
  setText(id: string, text: string): void {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  /** Helper to set innerHTML. */
  setHtml(id: string, html: string): void {
    const el = document.getElementById(id);
    if (el) el.innerHTML = html;
  }
}
