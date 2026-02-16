import type { ZooSlot } from "../core/types";

const ZOO_GRID_SIZE = 4;
const TOTAL_SLOTS = ZOO_GRID_SIZE * ZOO_GRID_SIZE;

export class ZooManager {
  slots: ZooSlot[];

  constructor(savedSlots?: ZooSlot[]) {
    if (savedSlots && savedSlots.length > 0) {
      this.slots = savedSlots;
    } else {
      this.slots = Array.from({ length: TOTAL_SLOTS }, (_, i) => ({
        index: i,
        creatureInstanceId: null,
      }));
    }
  }

  get gridSize(): number {
    return ZOO_GRID_SIZE;
  }

  placeCreature(slotIndex: number, instanceId: string): boolean {
    if (slotIndex < 0 || slotIndex >= this.slots.length) return false;
    // Remove creature from any existing slot
    for (const slot of this.slots) {
      if (slot.creatureInstanceId === instanceId) {
        slot.creatureInstanceId = null;
      }
    }
    this.slots[slotIndex].creatureInstanceId = instanceId;
    return true;
  }

  removeCreature(slotIndex: number): void {
    if (slotIndex >= 0 && slotIndex < this.slots.length) {
      this.slots[slotIndex].creatureInstanceId = null;
    }
  }

  getOccupiedSlots(): ZooSlot[] {
    return this.slots.filter((s) => s.creatureInstanceId !== null);
  }

  getEmptySlots(): ZooSlot[] {
    return this.slots.filter((s) => s.creatureInstanceId === null);
  }

  /** Get grid position (col, row) for a slot index. */
  getGridPosition(index: number): { col: number; row: number } {
    return {
      col: index % ZOO_GRID_SIZE,
      row: Math.floor(index / ZOO_GRID_SIZE),
    };
  }

  toSaveData(): ZooSlot[] {
    return this.slots.map((s) => ({ ...s }));
  }
}
