/**
 * Generates a real rigged GLB 2.0 humanoid explorer model (`public/models/explorer.glb`)
 * with an 18-bone skeleton, SkinnedMesh geometry, PBR materials, and all 7 required
 * skeletal AnimationClips:
 *   Idle, Walking, Looking, Discovery, Reaching, Interaction, Standing
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';

// Polyfill FileReader for Node.js so GLTFExporter binary mode works seamlessly
if (typeof globalThis.FileReader === 'undefined') {
  globalThis.FileReader = class FileReader {
    readAsArrayBuffer(blob) {
      blob.arrayBuffer().then((buf) => {
        this.result = buf;
        if (this.onloadend) this.onloadend({ target: this });
        if (this.onload) this.onload({ target: this });
      });
    }
    readAsDataURL(blob) {
      blob.arrayBuffer().then((buf) => {
        const b64 = Buffer.from(buf).toString('base64');
        this.result = `data:${blob.type || 'application/octet-stream'};base64,${b64}`;
        if (this.onloadend) this.onloadend({ target: this });
        if (this.onload) this.onload({ target: this });
      });
    }
  };
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outPath = path.resolve(__dirname, '../public/models/explorer.glb');

// ---------------------------------------------------------------------------
// 1. Skeleton Hierarchy (18 Bones, ~1.78m tall human proportions)
// ---------------------------------------------------------------------------
const bones = {};
function makeBone(name, parent, pos) {
  const b = new THREE.Bone();
  b.name = name;
  b.position.set(pos[0], pos[1], pos[2]);
  if (parent) parent.add(b);
  bones[name] = b;
  return b;
}

const hips = makeBone('Hips', null, [0, 0.96, 0]);
const spine = makeBone('Spine', hips, [0, 0.14, 0]);
const chest = makeBone('Chest', spine, [0, 0.22, 0]);
const neck = makeBone('Neck', chest, [0, 0.24, 0]);
const head = makeBone('Head', neck, [0, 0.11, 0]);

const leftShoulder = makeBone('LeftShoulder', chest, [0.09, 0.18, 0]);
const leftUpperArm = makeBone('LeftUpperArm', leftShoulder, [0.11, -0.02, 0]);
const leftForeArm = makeBone('LeftForeArm', leftUpperArm, [0, -0.27, 0]);
const leftHand = makeBone('LeftHand', leftForeArm, [0, -0.24, 0]);

const rightShoulder = makeBone('RightShoulder', chest, [-0.09, 0.18, 0]);
const rightUpperArm = makeBone('RightUpperArm', rightShoulder, [-0.11, -0.02, 0]);
const rightForeArm = makeBone('RightForeArm', rightUpperArm, [0, -0.27, 0]);
const rightHand = makeBone('RightHand', rightForeArm, [0, -0.24, 0]);

const leftUpLeg = makeBone('LeftUpLeg', hips, [0.10, -0.04, 0]);
const leftLeg = makeBone('LeftLeg', leftUpLeg, [0, -0.43, 0]);
const leftFoot = makeBone('LeftFoot', leftLeg, [0, -0.42, 0]);

const rightUpLeg = makeBone('RightUpLeg', hips, [-0.10, -0.04, 0]);
const rightLeg = makeBone('RightLeg', rightUpLeg, [0, -0.43, 0]);
const rightFoot = makeBone('RightFoot', rightLeg, [0, -0.42, 0]);

const cloakBack = makeBone('CloakBack', spine, [0, 0.16, -0.10]);

const boneList = [
  hips,
  spine,
  chest,
  neck,
  head,
  leftShoulder,
  leftUpperArm,
  leftForeArm,
  leftHand,
  rightShoulder,
  rightUpperArm,
  rightForeArm,
  rightHand,
  leftUpLeg,
  leftLeg,
  leftFoot,
  rightUpLeg,
  rightLeg,
  rightFoot,
  cloakBack,
];

const boneIndex = Object.fromEntries(boneList.map((b, i) => [b.name, i]));
const skeleton = new THREE.Skeleton(boneList);
hips.updateMatrixWorld(true);

// ---------------------------------------------------------------------------
// 2. Sculpted Humanoid Mesh Assembly with Smooth Skinning Weights
// ---------------------------------------------------------------------------
const parts = [];

function addPart(geom, boneA, boneB = null, weightA = 1.0, worldOffset = [0, 0, 0], colorHex = '#172d24', rot = [0, 0, 0]) {
  const g = geom.index ? geom.toNonIndexed() : geom.clone();
  const pos = g.getAttribute('position');
  const count = pos.count;

  // Apply local rotation & translation to place geometry in bind-pose space
  const mat = new THREE.Matrix4();
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rot[0], rot[1], rot[2]));
  mat.compose(new THREE.Vector3(...worldOffset), q, new THREE.Vector3(1, 1, 1));
  g.applyMatrix4(mat);

  const colors = new Float32Array(count * 3);
  const c = new THREE.Color(colorHex);
  for (let i = 0; i < count; i++) {
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const idxA = boneIndex[boneA];
  const idxB = boneB ? boneIndex[boneB] : 0;
  const wA = boneB ? weightA : 1.0;
  const wB = boneB ? 1.0 - weightA : 0.0;

  const skinIndices = new Uint16Array(count * 4);
  const skinWeights = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    skinIndices[i * 4] = idxA;
    skinIndices[i * 4 + 1] = idxB;
    skinWeights[i * 4] = wA;
    skinWeights[i * 4 + 1] = wB;
  }
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skinIndices, 4));
  g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(skinWeights, 4));
  parts.push(g);
}

// Colors: deep emerald-charcoal cloak, blackened bronze armor/belt, aged gold trim, warm skin
const COL_CLOAK = '#112920';
const COL_TUNIC = '#19352A';
const COL_BRONZE = '#35281C';
const COL_GOLD = '#C89D48';
const COL_SKIN = '#C4A586';
const COL_BOOTS = '#1D1610';

// Pelvis & belted waist
addPart(new THREE.CylinderGeometry(0.145, 0.16, 0.18, 16), 'Hips', 'Spine', 0.85, [0, 0.97, 0], COL_TUNIC);
addPart(new THREE.CylinderGeometry(0.158, 0.158, 0.045, 18), 'Hips', 'Spine', 0.7, [0, 1.03, 0], COL_BRONZE);
addPart(new THREE.BoxGeometry(0.06, 0.055, 0.03), 'Hips', null, 1.0, [0, 1.03, 0.155], COL_GOLD);

// Lower & upper torso
addPart(new THREE.CylinderGeometry(0.175, 0.142, 0.24, 16), 'Spine', 'Chest', 0.65, [0, 1.18, 0], COL_TUNIC);
addPart(new THREE.CylinderGeometry(0.195, 0.172, 0.25, 16), 'Chest', 'Spine', 0.85, [0, 1.38, 0], COL_CLOAK);

// Mantle / Bronze Collar & Mantle Shoulders
addPart(new THREE.TorusGeometry(0.165, 0.032, 10, 22), 'Chest', null, 1.0, [0, 1.50, 0], COL_BRONZE, [Math.PI / 2, 0, 0]);
addPart(new THREE.TorusGeometry(0.138, 0.014, 8, 22), 'Chest', null, 1.0, [0, 1.515, 0.01], COL_GOLD, [Math.PI / 2, 0, 0]);

// Flowing Cloak Back (tapered multi-segment cape tail)
addPart(new THREE.CylinderGeometry(0.16, 0.24, 0.48, 14, 1, false, -Math.PI * 0.45, Math.PI * 0.9), 'CloakBack', 'Chest', 0.65, [0, 1.24, -0.06], COL_CLOAK, [0.08, Math.PI, 0]);
addPart(new THREE.CylinderGeometry(0.24, 0.30, 0.52, 14, 1, false, -Math.PI * 0.45, Math.PI * 0.9), 'CloakBack', 'Hips', 0.8, [0, 0.76, -0.10], COL_CLOAK, [0.10, Math.PI, 0]);

// Neck, Sculpted Head & Archivist Hood/Cowl
addPart(new THREE.CylinderGeometry(0.052, 0.062, 0.12, 12), 'Neck', 'Head', 0.5, [0, 1.57, 0], COL_SKIN);
addPart(new THREE.SphereGeometry(0.102, 18, 16), 'Head', null, 1.0, [0, 1.69, 0.015], COL_SKIN);
// Hooded Cowl arching gently over the crown and sides of head
addPart(new THREE.SphereGeometry(0.122, 18, 16, 0, Math.PI * 2, 0, Math.PI * 0.66), 'Head', 'Neck', 0.9, [0, 1.695, -0.018], COL_CLOAK, [-0.28, 0, 0]);
addPart(new THREE.TorusGeometry(0.11, 0.018, 8, 20), 'Head', null, 1.0, [0, 1.69, 0.04], COL_GOLD, [0.15, 0, 0]);

// Left Arm
addPart(new THREE.SphereGeometry(0.064, 12, 12), 'LeftShoulder', 'LeftUpperArm', 0.55, [0.205, 1.48, 0], COL_BRONZE);
addPart(new THREE.CylinderGeometry(0.056, 0.046, 0.27, 12), 'LeftUpperArm', 'LeftForeArm', 0.85, [0.21, 1.345, 0], COL_CLOAK);
addPart(new THREE.CylinderGeometry(0.045, 0.036, 0.24, 12), 'LeftForeArm', 'LeftHand', 0.85, [0.21, 1.09, 0], COL_TUNIC);
addPart(new THREE.CylinderGeometry(0.040, 0.038, 0.06, 12), 'LeftForeArm', null, 1.0, [0.21, 0.99, 0], COL_BRONZE);
addPart(new THREE.SphereGeometry(0.042, 10, 10), 'LeftHand', null, 1.0, [0.21, 0.94, 0.01], COL_SKIN);

// Right Arm
addPart(new THREE.SphereGeometry(0.064, 12, 12), 'RightShoulder', 'RightUpperArm', 0.55, [-0.205, 1.48, 0], COL_BRONZE);
addPart(new THREE.CylinderGeometry(0.056, 0.046, 0.27, 12), 'RightUpperArm', 'RightForeArm', 0.85, [-0.21, 1.345, 0], COL_CLOAK);
addPart(new THREE.CylinderGeometry(0.045, 0.036, 0.24, 12), 'RightForeArm', 'RightHand', 0.85, [-0.21, 1.09, 0], COL_TUNIC);
addPart(new THREE.CylinderGeometry(0.040, 0.038, 0.06, 12), 'RightForeArm', null, 1.0, [-0.21, 0.99, 0], COL_BRONZE);
addPart(new THREE.SphereGeometry(0.042, 10, 10), 'RightHand', null, 1.0, [-0.21, 0.94, 0.01], COL_SKIN);

// Left Leg & Boot
addPart(new THREE.CylinderGeometry(0.078, 0.060, 0.43, 14), 'LeftUpLeg', 'LeftLeg', 0.85, [0.10, 0.705, 0], COL_TUNIC);
addPart(new THREE.CylinderGeometry(0.058, 0.046, 0.42, 14), 'LeftLeg', 'LeftFoot', 0.85, [0.10, 0.28, 0], COL_BOOTS);
addPart(new THREE.BoxGeometry(0.095, 0.065, 0.21), 'LeftFoot', null, 1.0, [0.10, 0.035, 0.05], COL_BOOTS);

// Right Leg & Boot
addPart(new THREE.CylinderGeometry(0.078, 0.060, 0.43, 14), 'RightUpLeg', 'RightLeg', 0.85, [-0.10, 0.705, 0], COL_TUNIC);
addPart(new THREE.CylinderGeometry(0.058, 0.046, 0.42, 14), 'RightLeg', 'RightFoot', 0.85, [-0.10, 0.28, 0], COL_BOOTS);
addPart(new THREE.BoxGeometry(0.095, 0.065, 0.21), 'RightFoot', null, 1.0, [-0.10, 0.035, 0.05], COL_BOOTS);

// Merge all parts into one clean BufferGeometry
function mergePartGeometries(geoms) {
  let totalVerts = 0;
  for (const g of geoms) totalVerts += g.getAttribute('position').count;

  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const colors = new Float32Array(totalVerts * 3);
  const skinIndices = new Uint16Array(totalVerts * 4);
  const skinWeights = new Float32Array(totalVerts * 4);

  let offset = 0;
  for (const g of geoms) {
    const pos = g.getAttribute('position');
    if (!g.getAttribute('normal')) g.computeVertexNormals();
    const norm = g.getAttribute('normal');
    const col = g.getAttribute('color');
    const si = g.getAttribute('skinIndex');
    const sw = g.getAttribute('skinWeight');

    positions.set(pos.array, offset * 3);
    normals.set(norm.array, offset * 3);
    colors.set(col.array, offset * 3);
    skinIndices.set(si.array, offset * 4);
    skinWeights.set(sw.array, offset * 4);
    offset += pos.count;
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  merged.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  merged.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skinIndices, 4));
  merged.setAttribute('skinWeight', new THREE.Float32BufferAttribute(skinWeights, 4));
  return merged;
}

const mergedGeom = mergePartGeometries(parts);
const material = new THREE.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.62,
  metalness: 0.24,
});

const skinnedMesh = new THREE.SkinnedMesh(mergedGeom, material);
skinnedMesh.name = 'ExplorerMesh';
skinnedMesh.castShadow = true;
skinnedMesh.receiveShadow = true;
skinnedMesh.add(hips);
skinnedMesh.bind(skeleton);

const root = new THREE.Group();
root.name = 'HumanExplorerRoot';
root.add(skinnedMesh);

// ---------------------------------------------------------------------------
// 3. Skeletal Animation Helpers & All 7 Required Clips
// ---------------------------------------------------------------------------
function qTrack(boneName, times, eulers) {
  const values = [];
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  for (const [rx, ry, rz] of eulers) {
    e.set(rx, ry, rz, 'XYZ');
    q.setFromEuler(e);
    values.push(q.x, q.y, q.z, q.w);
  }
  return new THREE.QuaternionKeyframeTrack(`${boneName}.quaternion`, times, values);
}

function pTrack(boneName, times, positions) {
  const values = positions.flat();
  return new THREE.VectorKeyframeTrack(`${boneName}.position`, times, values);
}

// 1. IDLE — natural breathing, slight weight shift, subtle arm poise
const idleClip = new THREE.AnimationClip('Idle', 3.6, [
  pTrack('Hips', [0, 1.8, 3.6], [[0, 0.96, 0], [0, 0.968, 0], [0, 0.96, 0]]),
  qTrack('Hips', [0, 1.8, 3.6], [[0, -0.02, 0], [0, 0.02, 0], [0, -0.02, 0]]),
  qTrack('Chest', [0, 1.8, 3.6], [[0.02, 0, 0], [-0.03, 0, 0], [0.02, 0, 0]]),
  qTrack('Head', [0, 1.8, 3.6], [[0.02, -0.05, 0], [-0.03, 0.05, 0], [0.02, -0.05, 0]]),
  qTrack('LeftUpperArm', [0, 1.8, 3.6], [[0.04, 0, 0.09], [-0.03, 0, 0.12], [0.04, 0, 0.09]]),
  qTrack('RightUpperArm', [0, 1.8, 3.6], [[-0.03, 0, -0.09], [0.04, 0, -0.12], [-0.03, 0, -0.09]]),
  qTrack('LeftForeArm', [0, 1.8, 3.6], [[-0.16, 0, 0], [-0.22, 0, 0], [-0.16, 0, 0]]),
  qTrack('RightForeArm', [0, 1.8, 3.6], [[-0.18, 0, 0], [-0.24, 0, 0], [-0.18, 0, 0]]),
  qTrack('CloakBack', [0, 1.8, 3.6], [[0.04, 0, 0], [0.09, 0, 0], [0.04, 0, 0]]),
]);

// 2. WALKING — natural alternating leg stride, knee flexion, arm swing, hip bob & weight shift
const walkTimes = [0, 0.3, 0.6, 0.9, 1.2];
const walkingClip = new THREE.AnimationClip('Walking', 1.2, [
  pTrack('Hips', walkTimes, [
    [0, 0.955, 0],
    [0.015, 0.982, 0],
    [0, 0.955, 0],
    [-0.015, 0.982, 0],
    [0, 0.955, 0],
  ]),
  qTrack('Hips', walkTimes, [
    [0.02, 0.07, -0.025],
    [0.01, 0.0, 0.025],
    [0.02, -0.07, 0.025],
    [0.01, 0.0, -0.025],
    [0.02, 0.07, -0.025],
  ]),
  qTrack('Chest', walkTimes, [
    [0.05, -0.08, 0.02],
    [0.04, 0, -0.02],
    [0.05, 0.08, -0.02],
    [0.04, 0, 0.02],
    [0.05, -0.08, 0.02],
  ]),
  qTrack('Head', walkTimes, [
    [-0.02, 0.03, 0],
    [-0.01, 0, 0],
    [-0.02, -0.03, 0],
    [-0.01, 0, 0],
    [-0.02, 0.03, 0],
  ]),
  // Legs: negative X rotates leg forward
  qTrack('LeftUpLeg', walkTimes, [
    [-0.44, 0, 0],
    [0.08, 0, 0],
    [0.42, 0, 0],
    [-0.12, 0, 0],
    [-0.44, 0, 0],
  ]),
  qTrack('LeftLeg', walkTimes, [
    [0.12, 0, 0],
    [0.18, 0, 0],
    [0.32, 0, 0],
    [0.82, 0, 0],
    [0.12, 0, 0],
  ]),
  qTrack('LeftFoot', walkTimes, [
    [-0.12, 0, 0],
    [0.05, 0, 0],
    [0.24, 0, 0],
    [-0.18, 0, 0],
    [-0.12, 0, 0],
  ]),
  qTrack('RightUpLeg', walkTimes, [
    [0.42, 0, 0],
    [-0.12, 0, 0],
    [-0.44, 0, 0],
    [0.08, 0, 0],
    [0.42, 0, 0],
  ]),
  qTrack('RightLeg', walkTimes, [
    [0.32, 0, 0],
    [0.82, 0, 0],
    [0.12, 0, 0],
    [0.18, 0, 0],
    [0.32, 0, 0],
  ]),
  qTrack('RightFoot', walkTimes, [
    [0.24, 0, 0],
    [-0.18, 0, 0],
    [-0.12, 0, 0],
    [0.05, 0, 0],
    [0.24, 0, 0],
  ]),
  // Opposite arm swing
  qTrack('LeftUpperArm', walkTimes, [
    [0.34, 0, 0.10],
    [0.02, 0, 0.09],
    [-0.36, 0, 0.10],
    [-0.04, 0, 0.09],
    [0.34, 0, 0.10],
  ]),
  qTrack('LeftForeArm', walkTimes, [
    [-0.25, 0, 0],
    [-0.32, 0, 0],
    [-0.48, 0, 0],
    [-0.28, 0, 0],
    [-0.25, 0, 0],
  ]),
  qTrack('RightUpperArm', walkTimes, [
    [-0.36, 0, -0.10],
    [-0.04, 0, -0.09],
    [0.34, 0, -0.10],
    [0.02, 0, -0.09],
    [-0.36, 0, -0.10],
  ]),
  qTrack('RightForeArm', walkTimes, [
    [-0.48, 0, 0],
    [-0.28, 0, 0],
    [-0.25, 0, 0],
    [-0.32, 0, 0],
    [-0.48, 0, 0],
  ]),
  qTrack('CloakBack', walkTimes, [
    [0.22, 0.05, 0],
    [0.16, 0, 0],
    [0.22, -0.05, 0],
    [0.16, 0, 0],
    [0.22, 0.05, 0],
  ]),
]);

// 3. LOOKING — turning head and upper torso smoothly in awe
const lookTimes = [0, 1.0, 2.0, 3.0, 4.0];
const lookingClip = new THREE.AnimationClip('Looking', 4.0, [
  qTrack('Spine', lookTimes, [[0, 0, 0], [0, 0.16, 0], [0, 0.04, 0], [0, -0.18, 0], [0, 0, 0]]),
  qTrack('Chest', lookTimes, [[0, 0, 0], [-0.04, 0.18, 0], [-0.02, 0, 0], [-0.05, -0.18, 0], [0, 0, 0]]),
  qTrack('Neck', lookTimes, [[0, 0, 0], [-0.08, 0.22, 0], [-0.14, 0, 0], [-0.08, -0.22, 0], [0, 0, 0]]),
  qTrack('Head', lookTimes, [
    [0, 0, 0],
    [-0.14, 0.34, -0.05],
    [-0.22, 0.04, 0.04],
    [-0.12, -0.36, 0.05],
    [0, 0, 0],
  ]),
  qTrack('LeftUpperArm', lookTimes, [
    [0.02, 0, 0.10],
    [-0.08, 0, 0.12],
    [-0.04, 0, 0.11],
    [-0.10, 0, 0.13],
    [0.02, 0, 0.10],
  ]),
  qTrack('RightUpperArm', lookTimes, [
    [0.02, 0, -0.10],
    [-0.12, 0, -0.14],
    [-0.16, 0, -0.12],
    [-0.08, 0, -0.12],
    [0.02, 0, -0.10],
  ]),
  qTrack('RightForeArm', lookTimes, [
    [-0.24, 0, 0],
    [-0.55, 0, 0],
    [-0.62, 0, 0],
    [-0.40, 0, 0],
    [-0.24, 0, 0],
  ]),
]);

// 4. DISCOVERY — stopping, leaning slightly forward, gazing up in wonder
const discTimes = [0, 1.9, 3.8];
const discoveryClip = new THREE.AnimationClip('Discovery', 3.8, [
  pTrack('Hips', discTimes, [[0, 0.96, 0], [0, 0.968, 0.02], [0, 0.96, 0]]),
  qTrack('Chest', discTimes, [[0.04, 0.06, 0], [-0.08, -0.04, 0], [0.04, 0.06, 0]]),
  qTrack('Head', discTimes, [[-0.18, 0.14, -0.04], [-0.28, -0.08, 0.03], [-0.18, 0.14, -0.04]]),
  qTrack('RightUpperArm', discTimes, [[-0.45, 0, -0.14], [-0.62, 0.08, -0.18], [-0.45, 0, -0.14]]),
  qTrack('RightForeArm', discTimes, [[-0.85, 0, 0], [-0.96, 0, 0], [-0.85, 0, 0]]),
  qTrack('LeftUpperArm', discTimes, [[-0.10, 0, 0.14], [-0.18, 0, 0.18], [-0.10, 0, 0.14]]),
  qTrack('LeftForeArm', discTimes, [[-0.35, 0, 0], [-0.45, 0, 0], [-0.35, 0, 0]]),
]);

// 5. REACHING — slowly extending right arm forward/upward toward a glowing manuscript
const reachTimes = [0, 1.5, 3.0];
const reachingClip = new THREE.AnimationClip('Reaching', 3.0, [
  qTrack('Spine', reachTimes, [[0.04, 0, 0], [0.10, -0.10, 0], [0.04, 0, 0]]),
  qTrack('Chest', reachTimes, [[0.06, -0.08, 0], [0.14, -0.18, -0.04], [0.06, -0.08, 0]]),
  qTrack('Head', reachTimes, [[-0.10, -0.06, 0], [-0.18, -0.10, 0], [-0.10, -0.06, 0]]),
  qTrack('RightShoulder', reachTimes, [[0, 0, -0.04], [0, 0.14, -0.12], [0, 0, -0.04]]),
  qTrack('RightUpperArm', reachTimes, [[-0.78, 0.04, -0.10], [-1.36, 0.10, -0.08], [-0.78, 0.04, -0.10]]),
  qTrack('RightForeArm', reachTimes, [[-0.42, 0, 0], [-0.16, 0, 0], [-0.42, 0, 0]]),
  qTrack('LeftUpperArm', reachTimes, [[0.14, 0, 0.14], [0.24, 0, 0.18], [0.14, 0, 0.14]]),
  qTrack('LeftForeArm', reachTimes, [[-0.30, 0, 0], [-0.42, 0, 0], [-0.30, 0, 0]]),
]);

// 6. INTERACTION — attentive reverent response when a visitor inspects a collection
const interTimes = [0, 1.6, 3.2];
const interactionClip = new THREE.AnimationClip('Interaction', 3.2, [
  qTrack('Chest', interTimes, [[0.08, 0, 0], [0.14, 0.05, 0], [0.08, 0, 0]]),
  qTrack('Head', interTimes, [[-0.08, 0.06, 0.04], [-0.14, -0.06, -0.04], [-0.08, 0.06, 0.04]]),
  qTrack('LeftUpperArm', interTimes, [[-0.58, -0.16, 0.14], [-0.72, -0.22, 0.18], [-0.58, -0.16, 0.14]]),
  qTrack('LeftForeArm', interTimes, [[-0.68, 0, 0], [-0.78, 0, 0], [-0.68, 0, 0]]),
  qTrack('RightUpperArm', interTimes, [[-0.62, 0.16, -0.14], [-0.76, 0.22, -0.18], [-0.62, 0.16, -0.14]]),
  qTrack('RightForeArm', interTimes, [[-0.72, 0, 0], [-0.82, 0, 0], [-0.72, 0, 0]]),
]);

// 7. STANDING — grounded stationary posture facing the luminous wall / doorway
const standTimes = [0, 1.7, 3.4];
const standingClip = new THREE.AnimationClip('Standing', 3.4, [
  pTrack('Hips', standTimes, [[0, 0.96, 0], [0, 0.964, 0], [0, 0.96, 0]]),
  qTrack('Chest', standTimes, [[-0.02, 0, 0], [-0.05, 0, 0], [-0.02, 0, 0]]),
  qTrack('Head', standTimes, [[-0.12, 0, 0], [-0.16, 0.03, 0], [-0.12, 0, 0]]),
  qTrack('LeftUpperArm', standTimes, [[0.03, 0, 0.08], [0.01, 0, 0.09], [0.03, 0, 0.08]]),
  qTrack('RightUpperArm', standTimes, [[0.03, 0, -0.08], [0.01, 0, -0.09], [0.03, 0, -0.08]]),
  qTrack('LeftForeArm', standTimes, [[-0.14, 0, 0], [-0.17, 0, 0], [-0.14, 0, 0]]),
  qTrack('RightForeArm', standTimes, [[-0.14, 0, 0], [-0.17, 0, 0], [-0.14, 0, 0]]),
]);

const animations = [
  idleClip,
  walkingClip,
  lookingClip,
  discoveryClip,
  reachingClip,
  interactionClip,
  standingClip,
];

// Export binary GLB
const exporter = new GLTFExporter();
exporter.parse(
  root,
  (result) => {
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, Buffer.from(result));
    console.log(`Generated rigged GLB at ${outPath} (${(result.byteLength / 1024).toFixed(1)} KB) with ${animations.length} animations.`);
  },
  (err) => {
    console.error('GLTFExporter failed:', err);
    process.exit(1);
  },
  { binary: true, animations }
);
