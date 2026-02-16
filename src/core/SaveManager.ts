import type { GameSaveData } from "./types";

const SAVE_KEY = "our_prehistoric_world_save";

export function saveGame(data: GameSaveData): void {
  try {
    const json = JSON.stringify(data);
    localStorage.setItem(SAVE_KEY, json);
  } catch {
    // localStorage may be full or unavailable
  }
}

export function loadGame(): GameSaveData | null {
  try {
    const json = localStorage.getItem(SAVE_KEY);
    if (!json) return null;
    return JSON.parse(json) as GameSaveData;
  } catch {
    return null;
  }
}

export function hasSave(): boolean {
  return localStorage.getItem(SAVE_KEY) !== null;
}

export function deleteSave(): void {
  localStorage.removeItem(SAVE_KEY);
}
