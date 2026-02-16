import * as THREE from "three";
import { ZooManager } from "./ZooManager";
import type { CreatureInstance } from "../creatures/CreatureInstance";
import { buildCreatureMesh, animateCreatureIdle } from "../renderer/CreatureMeshBuilder";
import {
  getGroundMaterial,
  getEnclosureMaterial,
  getTypeEnclosureFloor,
  getRockMaterial,
  getFernPropMaterial,
} from "../renderer/Materials";
import { CreatureType } from "../core/types";

const CELL_SIZE = 3;
const FENCE_HEIGHT = 0.5;
const FENCE_THICKNESS = 0.1;
const POST_SIZE = 0.18;

/**
 * Renders the zoo grid in 3D with enclosures and creatures.
 */
export class ZooRenderer {
  private scene: THREE.Scene;
  private zooManager: ZooManager;
  private creatureMeshes: Map<string, THREE.Group> = new Map();
  private zooGroup: THREE.Group;

  constructor(scene: THREE.Scene, zooManager: ZooManager) {
    this.scene = scene;
    this.zooManager = zooManager;
    this.zooGroup = new THREE.Group();
    this.scene.add(this.zooGroup);
  }

  buildGrid(creatures: Map<string, CreatureInstance>): void {
    while (this.zooGroup.children.length > 0) {
      this.zooGroup.remove(this.zooGroup.children[0]);
    }
    this.creatureMeshes.clear();

    const gridSize = this.zooManager.gridSize;
    const totalSize = gridSize * CELL_SIZE + 8;
    const centerOffset = (gridSize * CELL_SIZE) / 2 - CELL_SIZE / 2;

    // Ground plane (larger, extends beyond the grid)
    const groundGeo = new THREE.PlaneGeometry(totalSize, totalSize);
    const ground = new THREE.Mesh(groundGeo, getGroundMaterial());
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(centerOffset, -0.01, centerOffset);
    this.zooGroup.add(ground);

    // Build each cell
    for (const slot of this.zooManager.slots) {
      const { col, row } = this.zooManager.getGridPosition(slot.index);
      const x = col * CELL_SIZE;
      const z = row * CELL_SIZE;

      const creature = slot.creatureInstanceId
        ? creatures.get(slot.creatureInstanceId) ?? null
        : null;

      this.buildEnclosure(x, z, creature?.definition.type ?? null);

      if (creature) {
        this.placeCreatureMesh(creature, x, z);
      }
    }

    // Add environmental props around the zoo
    this.addZooProps(centerOffset);
  }

  private buildEnclosure(
    x: number,
    z: number,
    creatureType: CreatureType | null,
  ): void {
    // Floor -- type-coloured if occupied, neutral if empty
    const floorGeo = new THREE.PlaneGeometry(CELL_SIZE - 0.3, CELL_SIZE - 0.3);
    const floorMat = creatureType
      ? getTypeEnclosureFloor(creatureType)
      : getTypeEnclosureFloor(CreatureType.Stone);
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(x, 0.01, z);
    this.zooGroup.add(floor);

    const fenceMat = getEnclosureMaterial();
    const half = CELL_SIZE / 2 - 0.15;

    // Fence rails
    const sides: [number, number, number, number][] = [
      [x, z - half, CELL_SIZE - 0.3, FENCE_THICKNESS],
      [x, z + half, CELL_SIZE - 0.3, FENCE_THICKNESS],
      [x - half, z, FENCE_THICKNESS, CELL_SIZE - 0.3],
      [x + half, z, FENCE_THICKNESS, CELL_SIZE - 0.3],
    ];

    for (const [fx, fz, w, d] of sides) {
      const fenceGeo = new THREE.BoxGeometry(w, FENCE_HEIGHT * 0.4, d);
      const fence = new THREE.Mesh(fenceGeo, fenceMat);
      fence.position.set(fx, FENCE_HEIGHT * 0.5, fz);
      this.zooGroup.add(fence);

      // Second rail
      const fence2 = new THREE.Mesh(fenceGeo, fenceMat);
      fence2.position.set(fx, FENCE_HEIGHT * 0.2, fz);
      this.zooGroup.add(fence2);
    }

    // Corner posts
    const corners: [number, number][] = [
      [x - half, z - half],
      [x + half, z - half],
      [x - half, z + half],
      [x + half, z + half],
    ];

    for (const [cx, cz] of corners) {
      const postGeo = new THREE.CylinderGeometry(
        POST_SIZE * 0.5,
        POST_SIZE * 0.6,
        FENCE_HEIGHT + 0.1,
        6,
      );
      const post = new THREE.Mesh(postGeo, fenceMat);
      post.position.set(cx, (FENCE_HEIGHT + 0.1) / 2, cz);
      this.zooGroup.add(post);
    }
  }

  private placeCreatureMesh(
    creature: CreatureInstance,
    x: number,
    z: number,
  ): void {
    const mesh = buildCreatureMesh(creature.definition);
    mesh.position.set(x, 0.8, z);
    mesh.scale.setScalar(0.9);
    this.zooGroup.add(mesh);
    this.creatureMeshes.set(creature.instanceId, mesh);
  }

  /** Add rocks, ferns, and atmosphere around the zoo. */
  private addZooProps(center: number): void {
    const rockMat = getRockMaterial();
    const fernMat = getFernPropMaterial();

    // Scatter rocks around the zoo perimeter
    const rockPositions: [number, number, number][] = [
      [center - 7, 0.3, center - 5],
      [center + 7, 0.25, center - 3],
      [center - 6, 0.2, center + 6],
      [center + 8, 0.35, center + 5],
      [center - 8, 0.3, center + 1],
      [center + 6, 0.2, center - 6],
    ];

    for (const [rx, rh, rz] of rockPositions) {
      const geo = new THREE.DodecahedronGeometry(0.5 + Math.random() * 0.4, 0);
      const rock = new THREE.Mesh(geo, rockMat);
      rock.position.set(rx, rh, rz);
      rock.rotation.set(Math.random(), Math.random(), 0);
      this.zooGroup.add(rock);
    }

    // Simple palm-like trees
    const treePositions: [number, number][] = [
      [center - 7, center - 2],
      [center + 7, center + 2],
      [center - 5, center + 7],
      [center + 6, center - 5],
      [center - 8, center + 5],
    ];

    for (const [tx, tz] of treePositions) {
      // Trunk
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.12, 2.5, 6),
        rockMat,
      );
      trunk.position.set(tx, 1.25, tz);
      this.zooGroup.add(trunk);

      // Foliage (layered cones)
      for (let i = 0; i < 3; i++) {
        const leafSize = 0.8 - i * 0.15;
        const leafHeight = 0.6 - i * 0.1;
        const leaf = new THREE.Mesh(
          new THREE.ConeGeometry(leafSize, leafHeight, 7),
          fernMat,
        );
        leaf.position.set(tx, 2.2 + i * 0.4, tz);
        this.zooGroup.add(leaf);
      }
    }
  }

  animate(time: number): void {
    for (const mesh of this.creatureMeshes.values()) {
      animateCreatureIdle(mesh, time, 0.5);
    }
  }

  dispose(): void {
    while (this.zooGroup.children.length > 0) {
      this.zooGroup.remove(this.zooGroup.children[0]);
    }
    this.scene.remove(this.zooGroup);
  }
}
