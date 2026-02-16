import * as THREE from "three";
import { CreatureType } from "../core/types";

const TYPE_COLORS: Record<CreatureType, string> = {
  [CreatureType.Stone]: "#7f8c8d",
  [CreatureType.Fern]: "#27ae60",
  [CreatureType.Ember]: "#e74c3c",
  [CreatureType.Tide]: "#2980b9",
  [CreatureType.Storm]: "#8e44ad",
};

const materialCache = new Map<string, THREE.MeshLambertMaterial>();

export function getTypeMaterial(type: CreatureType): THREE.MeshLambertMaterial {
  const color = TYPE_COLORS[type];
  return getMaterial(color);
}

export function getMaterial(hexColor: string): THREE.MeshLambertMaterial {
  if (materialCache.has(hexColor)) {
    return materialCache.get(hexColor)!;
  }
  const mat = new THREE.MeshLambertMaterial({ color: hexColor });
  materialCache.set(hexColor, mat);
  return mat;
}

export function getGroundMaterial(): THREE.MeshLambertMaterial {
  return getMaterial("#3a5a20");
}

export function getEnclosureMaterial(): THREE.MeshLambertMaterial {
  return getMaterial("#6b4f2a");
}

export function getEnclosureFloorMaterial(): THREE.MeshLambertMaterial {
  return getMaterial("#a08850");
}

export function getArenaMaterial(): THREE.MeshLambertMaterial {
  return getMaterial("#5a4a30");
}

export function getRockMaterial(): THREE.MeshLambertMaterial {
  return getMaterial("#5a5040");
}

export function getFernPropMaterial(): THREE.MeshLambertMaterial {
  return getMaterial("#2a5a18");
}

export function getTypeEnclosureFloor(type: CreatureType): THREE.MeshLambertMaterial {
  const colors: Record<CreatureType, string> = {
    [CreatureType.Stone]: "#8a7d6d",
    [CreatureType.Fern]: "#5a8040",
    [CreatureType.Ember]: "#8a5040",
    [CreatureType.Tide]: "#4a6a80",
    [CreatureType.Storm]: "#6a5a7a",
  };
  return getMaterial(colors[type]);
}
