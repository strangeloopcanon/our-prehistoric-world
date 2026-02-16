import * as THREE from "three";
import type { CreatureDefinition, MeshConfig, ExtraPart } from "../core/types";
import { getTypeMaterial, getMaterial } from "./Materials";

/**
 * Builds a procedural low-poly creature mesh from the definition's MeshConfig.
 * Returns a THREE.Group that can be placed in any scene.
 */
export function buildCreatureMesh(definition: CreatureDefinition): THREE.Group {
  const group = new THREE.Group();
  const cfg = definition.meshConfig;
  const baseMat = getTypeMaterial(definition.type);

  // Body
  const bodyGeo = makeGeometry(cfg.bodyShape, cfg.bodyScale);
  const body = new THREE.Mesh(bodyGeo, baseMat);
  group.add(body);

  // Head
  const headGeo = makeGeometry(cfg.headShape, cfg.headScale);
  const head = new THREE.Mesh(headGeo, baseMat);
  head.position.set(...cfg.headOffset);
  group.add(head);

  // Eyes (two small dark spheres on the head)
  const eyeGeo = new THREE.SphereGeometry(0.06, 8, 8);
  const eyeMat = new THREE.MeshLambertMaterial({ color: "#111111" });
  const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
  const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
  eyeL.position.set(
    cfg.headOffset[0] - 0.12,
    cfg.headOffset[1] + 0.05,
    cfg.headOffset[2] + cfg.headScale[2] * 0.4,
  );
  eyeR.position.set(
    cfg.headOffset[0] + 0.12,
    cfg.headOffset[1] + 0.05,
    cfg.headOffset[2] + cfg.headScale[2] * 0.4,
  );
  group.add(eyeL, eyeR);

  // Extra parts
  if (cfg.extras) {
    for (const extra of cfg.extras) {
      const part = buildExtraPart(extra, baseMat);
      group.add(part);
    }
  }

  group.userData["creatureId"] = definition.id;
  return group;
}

function buildExtraPart(
  extra: ExtraPart,
  defaultMat: THREE.MeshLambertMaterial,
): THREE.Mesh {
  const geo = makeGeometry(extra.shape, extra.scale);
  const mat = extra.colorOverride ? getMaterial(extra.colorOverride) : defaultMat;
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(...extra.offset);
  if (extra.rotation) {
    mesh.rotation.set(...extra.rotation);
  }
  return mesh;
}

function makeGeometry(
  shape: string,
  scale: [number, number, number],
): THREE.BufferGeometry {
  let geo: THREE.BufferGeometry;

  switch (shape) {
    case "sphere":
      geo = new THREE.SphereGeometry(0.5, 12, 8);
      break;
    case "box":
      geo = new THREE.BoxGeometry(1, 1, 1);
      break;
    case "cone":
      geo = new THREE.ConeGeometry(0.5, 1, 8);
      break;
    case "cylinder":
      geo = new THREE.CylinderGeometry(0.5, 0.5, 1, 8);
      break;
    case "capsule":
      geo = new THREE.CapsuleGeometry(0.5, 0.5, 8, 12);
      break;
    default:
      geo = new THREE.SphereGeometry(0.5, 12, 8);
  }

  geo.scale(scale[0], scale[1], scale[2]);
  return geo;
}

/**
 * Simple idle animation: bob up/down and rotate slowly.
 * Uses absolute position/rotation based on time (no per-frame drift).
 */
export function animateCreatureIdle(
  group: THREE.Group,
  time: number,
  speed = 1,
): void {
  const baseY = (group.userData["baseY"] as number) ?? group.position.y;
  if (group.userData["baseY"] === undefined) {
    group.userData["baseY"] = group.position.y;
  }
  group.position.y = baseY + Math.sin(time * 2 * speed) * 0.15;
  group.rotation.y = time * 0.3 * speed;
}
