import { Platform } from 'react-native';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { Asset } from 'expo-asset';
import type { Gender } from '@/utils/biometrics';
import { getSkeletonDimensions } from '@/utils/biomechanicsEngine';
import type { AnatomicalMuscleId, HumanoidBoneName } from '@/types/biomechanics3D';

// Static asset module references bundled by Metro (metro.config.js assetExts: ['glb', 'gltf', 'png'])
import maleGlbModule from '../../../assets/models/male_humanoid.glb';
import femaleGlbModule from '../../../assets/models/female_humanoid.glb';
import muscleUvMaskModule from '../../../assets/textures/muscle_uv_mask.png';

export const HUMANOID_BONE_NAMES: readonly HumanoidBoneName[] = [
  'hips',
  'spine',
  'spine1',
  'spine2',
  'neck',
  'head',
  'leftShoulder',
  'leftArm',
  'leftForeArm',
  'leftHand',
  'rightShoulder',
  'rightArm',
  'rightForeArm',
  'rightHand',
  'leftUpLeg',
  'leftLeg',
  'leftFoot',
  'rightUpLeg',
  'rightLeg',
  'rightFoot',
] as const;

const BONE_PARENTS: readonly number[] = [
  -1, // 0 hips
  0,  // 1 spine
  1,  // 2 spine1
  2,  // 3 spine2
  3,  // 4 neck
  4,  // 5 head
  3,  // 6 leftShoulder
  6,  // 7 leftArm
  7,  // 8 leftForeArm
  8,  // 9 leftHand
  3,  // 10 rightShoulder
  10, // 11 rightArm
  11, // 12 rightForeArm
  12, // 13 rightHand
  0,  // 14 leftUpLeg
  14, // 15 leftLeg
  15, // 16 leftFoot
  0,  // 17 rightUpLeg
  17, // 18 rightLeg
  18, // 19 rightFoot
];

/**
 * Maps shader integer region IDs (1..17) to AnatomicalMuscleId.
 * 0 = Neutral skin, 18 = Compression shorts, 19 = Sculpted hair / footwear.
 */
export const REGION_ID_TO_MUSCLE: Record<number, AnatomicalMuscleId> = {
  1: 'rectusAbdominis',
  2: 'obliques',
  3: 'hipFlexors',
  4: 'pectorals',
  5: 'anteriorDeltoids',
  6: 'lateralDeltoids',
  7: 'posteriorDeltoids',
  8: 'biceps',
  9: 'triceps',
  10: 'forearms',
  11: 'upperTraps',
  12: 'latissimusDorsi',
  13: 'erectorSpinae',
  14: 'glutes',
  15: 'quadriceps',
  16: 'hamstrings',
  17: 'calves',
};

export const MUSCLE_TO_REGION_ID: Record<AnatomicalMuscleId, number> = {
  rectusAbdominis: 1,
  obliques: 2,
  hipFlexors: 3,
  pectorals: 4,
  anteriorDeltoids: 5,
  lateralDeltoids: 6,
  posteriorDeltoids: 7,
  biceps: 8,
  triceps: 9,
  forearms: 10,
  upperTraps: 11,
  latissimusDorsi: 12,
  erectorSpinae: 13,
  glutes: 14,
  quadriceps: 15,
  hamstrings: 16,
  calves: 17,
};

function clamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v));
}

function smoothstep(e0: number, e1: number, x: number): number {
  const t = clamp((x - e0) / (e1 - e0 || 1e-6), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Evaluates the exact UV muscle-mask texel at (u, v) in [0..1] (flipY = false).
 * Identical mathematical formulation to assets/textures/muscle_uv_mask.png.
 */
export function evaluateAnatomicalUvMask(
  uRaw: number,
  vRaw: number,
): { regionId: number; belly: number; contour: number } {
  const u = ((uRaw % 1) + 1) % 1;
  const v = clamp(vRaw, 0, 1);

  let regionId = 0;
  let belly = 0.0;
  let contour = 0.72;
  const striation = 0.5 + 0.5 * Math.sin(u * Math.PI * 64);

  if (v < 0.5) {
    const tv = v / 0.5;
    const distFront = Math.abs(u - 0.5) * 2.0;
    const distBack = 1.0 - distFront;

    if (tv < 0.19) {
      regionId = 18;
      contour = tv > 0.165 ? 0.35 : 0.55;
    } else if (tv < 0.7) {
      const torsoFrac = (tv - 0.19) / 0.51;

      if (torsoFrac < 0.56 && distFront < 0.23) {
        const lineaAlba = smoothstep(0.014, 0.038, distFront);
        const rowPhase = Math.abs(Math.sin((torsoFrac / 0.56) * Math.PI * 3.2));
        const lateralFade = 1.0 - smoothstep(0.16, 0.23, distFront);
        const b = lineaAlba * (0.35 + 0.65 * rowPhase) * lateralFade;
        regionId = 1;
        belly = clamp(b, 0.15, 1.0);
        contour = 0.44 + 0.48 * b + 0.06 * striation;
      } else if (torsoFrac < 0.58 && distFront >= 0.23 && distFront < 0.52) {
        const obCenter = 1.0 - Math.abs(distFront - 0.37) / 0.15;
        const diag = 0.5 + 0.5 * Math.sin((torsoFrac * 18 + distFront * 14) * Math.PI);
        regionId = 2;
        belly = clamp(obCenter * (0.65 + 0.35 * diag), 0.15, 0.95);
        contour = 0.48 + 0.4 * belly;
      } else if (torsoFrac >= 0.56 && torsoFrac < 0.9 && distFront < 0.4) {
        const sternalGap = smoothstep(0.016, 0.05, distFront);
        const pecV = 1.0 - Math.abs((torsoFrac - 0.73) / 0.17);
        const pecU = 1.0 - smoothstep(0.26, 0.4, distFront);
        const b = sternalGap * clamp(pecV, 0, 1) * pecU;
        regionId = 4;
        belly = clamp(b, 0.18, 1.0);
        contour = 0.5 + 0.44 * b + 0.04 * striation;
      } else if (torsoFrac >= 0.8 && distBack > 0.25) {
        const trapB =
          smoothstep(0.25, 0.65, distBack) * (1.0 - smoothstep(0.92, 1.0, torsoFrac) * 0.3);
        regionId = 11;
        belly = clamp(trapB, 0.2, 0.96);
        contour = 0.52 + 0.38 * trapB;
      } else if (torsoFrac < 0.68 && distBack > 0.76) {
        const spineGroove = smoothstep(0.95, 0.89, distBack);
        const b = spineGroove * smoothstep(0.76, 0.84, distBack);
        regionId = 13;
        belly = clamp(b, 0.2, 0.95);
        contour = 0.42 + 0.46 * b;
      } else if (torsoFrac >= 0.22 && torsoFrac < 0.82 && distBack >= 0.44) {
        const latV = 1.0 - Math.abs((torsoFrac - 0.54) / 0.3);
        const latU = 1.0 - Math.abs((distBack - 0.66) / 0.24);
        const b = clamp(latV, 0, 1) * clamp(latU, 0, 1);
        regionId = 12;
        belly = clamp(0.25 + 0.75 * b, 0.2, 1.0);
        contour = 0.48 + 0.42 * b + 0.05 * striation;
      } else {
        regionId = 0;
        contour = 0.68;
      }
    } else if (tv < 0.8) {
      regionId = 0;
      contour = 0.66 + 0.12 * Math.cos(distFront * Math.PI * 2);
    } else {
      const headFrac = (tv - 0.8) / 0.2;
      if (headFrac > 0.56 || (headFrac > 0.26 && distBack > 0.46)) {
        regionId = 19;
        contour = 0.4 + 0.15 * striation;
      } else {
        regionId = 0;
        contour = 0.74 - 0.08 * Math.abs(headFrac - 0.35);
      }
    }
  } else if (v < 0.75) {
    const av = (v - 0.5) / 0.25;
    const distFront = Math.abs(u - 0.5) * 2.0;

    if (av < 0.24) {
      const capFade = 1.0 - smoothstep(0.18, 0.24, av);
      if (distFront < 0.34) {
        regionId = 5;
        belly = clamp((1.0 - distFront / 0.34) * 0.75 + 0.25, 0.2, 1.0) * (0.4 + 0.6 * capFade);
      } else if (distFront < 0.68) {
        regionId = 6;
        belly = clamp(1.0 - Math.abs(distFront - 0.51) / 0.18, 0.25, 1.0) * (0.4 + 0.6 * capFade);
      } else {
        regionId = 7;
        belly =
          clamp(((distFront - 0.66) / 0.34) * 0.75 + 0.25, 0.2, 1.0) * (0.4 + 0.6 * capFade);
      }
      contour = 0.5 + 0.42 * belly + 0.05 * striation;
    } else if (av < 0.54) {
      const armMid = Math.sin(((av - 0.24) / 0.3) * Math.PI);
      if (distFront < 0.46) {
        regionId = 8;
        const b = (1.0 - smoothstep(0.28, 0.46, distFront)) * (0.3 + 0.7 * armMid);
        belly = clamp(b, 0.2, 1.0);
        contour = 0.48 + 0.46 * belly + 0.04 * striation;
      } else {
        regionId = 9;
        const b = smoothstep(0.46, 0.64, distFront) * (0.3 + 0.7 * armMid);
        belly = clamp(b, 0.2, 1.0);
        contour = 0.46 + 0.46 * belly + 0.05 * striation;
      }
    } else if (av < 0.84) {
      const foreFade = 1.0 - smoothstep(0.54, 0.84, av) * 0.55;
      regionId = 10;
      belly = clamp(foreFade * (0.65 + 0.35 * Math.sin(distFront * Math.PI * 2)), 0.2, 0.95);
      contour = 0.52 + 0.38 * belly + 0.05 * striation;
    } else {
      regionId = 0;
      contour = 0.72;
    }
  } else {
    const lv = (v - 0.75) / 0.25;
    const distFront = Math.abs(u - 0.5) * 2.0;

    if (lv < 0.17) {
      if (distFront > 0.52) {
        regionId = 14;
        belly = clamp(
          smoothstep(0.52, 0.78, distFront) * Math.sin((lv / 0.17) * Math.PI * 0.85 + 0.2),
          0.25,
          1.0,
        );
        contour = 0.48 + 0.44 * belly;
      } else if (lv < 0.1 && distFront < 0.34) {
        regionId = 3;
        belly = clamp((1.0 - distFront / 0.34) * 0.85, 0.25, 0.95);
        contour = 0.52 + 0.38 * belly;
      } else {
        regionId = 18;
        contour = lv > 0.15 ? 0.36 : 0.54;
      }
    } else if (lv < 0.24) {
      regionId = 18;
      contour = lv > 0.22 ? 0.35 : 0.54;
    } else if (lv < 0.54) {
      const thighMid = Math.sin(((lv - 0.24) / 0.3) * Math.PI);
      if (distFront < 0.56) {
        regionId = 15;
        const sweep = 0.65 + 0.35 * Math.cos(distFront * Math.PI * 2.5);
        belly = clamp(
          (1.0 - smoothstep(0.42, 0.56, distFront)) * (0.32 + 0.68 * thighMid) * sweep,
          0.22,
          1.0,
        );
        contour = 0.48 + 0.46 * belly + 0.05 * striation;
      } else {
        regionId = 16;
        belly = clamp(smoothstep(0.56, 0.72, distFront) * (0.3 + 0.7 * thighMid), 0.22, 1.0);
        contour = 0.46 + 0.44 * belly + 0.05 * striation;
      }
    } else if (lv < 0.61) {
      regionId = 0;
      contour = 0.64 + 0.12 * (1.0 - distFront);
    } else if (lv < 0.88) {
      const calfFrac = (lv - 0.61) / 0.27;
      if (distFront > 0.3) {
        regionId = 17;
        const gastrocPeak =
          calfFrac < 0.58
            ? Math.sin((calfFrac / 0.58) * Math.PI)
            : 0.35 * (1.0 - (calfFrac - 0.58) / 0.42);
        const twoHeads = 0.78 + 0.22 * Math.sin(distFront * Math.PI * 3);
        belly = clamp(
          smoothstep(0.3, 0.48, distFront) * (0.28 + 0.72 * gastrocPeak) * twoHeads,
          0.2,
          1.0,
        );
        contour = 0.46 + 0.46 * belly + 0.05 * striation;
      } else {
        regionId = 17;
        belly = 0.28 * (1.0 - calfFrac * 0.5);
        contour = 0.62 + 0.15 * striation;
      }
    } else {
      regionId = lv > 0.91 ? 19 : 0;
      contour = lv > 0.91 ? 0.38 : 0.68;
    }
  }

  return { regionId, belly, contour };
}

export function resolveMuscleFromUv(u: number, v: number): AnatomicalMuscleId | null {
  const { regionId } = evaluateAnatomicalUvMask(u, v);
  return REGION_ID_TO_MUSCLE[regionId] ?? null;
}

let cachedUvMaskTexture: THREE.DataTexture | null = null;
let maskAssetWarmStarted = false;

/**
 * Returns a GPU-ready RGBA muscle UV mask texture (NearestFilter so discrete muscle IDs never bleed)
 * while warming the bundled assets/textures/muscle_uv_mask.png in Expo's asset cache.
 */
export function getMuscleUvMaskTexture(): THREE.DataTexture {
  if (!maskAssetWarmStarted && Platform.OS === 'web') {
    maskAssetWarmStarted = true;
    try {
      const asset = Asset.fromModule(muscleUvMaskModule);
      void asset.downloadAsync().catch(() => {});
    } catch {
      // Headless / Jest environment without native asset bridge
    }
  }

  if (cachedUvMaskTexture) return cachedUvMaskTexture;

  const size = 512;
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    const v = (y + 0.5) / size;
    for (let x = 0; x < size; x++) {
      const u = (x + 0.5) / size;
      const { regionId, belly, contour } = evaluateAnatomicalUvMask(u, v);
      const i = (y * size + x) * 4;
      data[i] = Math.round(clamp(regionId * 12, 0, 255));
      data[i + 1] = Math.round(clamp(belly * 255, 0, 255));
      data[i + 2] = Math.round(clamp(contour * 255, 0, 255));
      data[i + 3] = 255;
    }
  }

  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.flipY = false;
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  cachedUvMaskTexture = tex;
  return tex;
}

export function createMuscleFiberNormalMap(): THREE.DataTexture {
  const w = 64;
  const h = 64;
  const data = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const wave = Math.cos((x / w) * Math.PI * 24);
      const micro = Math.sin((y / h) * Math.PI * 8) * 0.25;
      const nx = Math.max(0, Math.min(255, Math.round((wave * 0.36 + micro * 0.1 + 1) * 127.5)));
      data[i] = nx;
      data[i + 1] = 128;
      data[i + 2] = 242;
      data[i + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, w, h, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 4);
  tex.needsUpdate = true;
  return tex;
}

export interface RiggedHumanoidInstance {
  rootGroup: THREE.Group;
  skinnedMesh: THREE.SkinnedMesh;
  bonesByName: Record<HumanoidBoneName, THREE.Bone>;
  source: 'glb' | 'procedural-skinned';
}

function normalizeWeights4(
  j0: number,
  w0: number,
  j1: number,
  w1: number,
  j2: number,
  w2: number,
  j3: number,
  w3: number,
): { joints: [number, number, number, number]; weights: [number, number, number, number] } {
  const sum = w0 + w1 + w2 + w3 || 1;
  return {
    joints: [j0, j1, j2, j3],
    weights: [w0 / sum, w1 / sum, w2 / sum, w3 / sum],
  };
}

/**
 * Builds the exact 20-bone continuous SkinnedMesh + Skeleton + 2 BMI/Muscle blendshapes
 * synchronously so frame 0 renders immediately with zero pop while GLTFLoader resolves the .glb.
 */
export function createSynchronousRiggedHumanoid(
  gender: Gender,
  material: THREE.Material,
): RiggedHumanoidInstance {
  const isFemale = gender === 'female';
  const d = getSkeletonDimensions(gender);

  const localTranslations: [number, number, number][] = [
    [0, 0, 0],
    [0, d.pelvisToLumbar, 0],
    [0, d.lumbarToThoracic * 0.53, 0],
    [0, d.lumbarToThoracic * 0.47, 0],
    [0, d.thoracicToNeck, 0],
    [0, d.neckToHead, 0],
    [d.clavicleOffsetX, d.thoracicToClavicleY, 0.01],
    [d.shoulderHalfSpan - d.clavicleOffsetX, 0, -0.01],
    [0, -d.upperArmLen, 0],
    [0, -d.forearmLen, 0],
    [-d.clavicleOffsetX, d.thoracicToClavicleY, 0.01],
    [-(d.shoulderHalfSpan - d.clavicleOffsetX), 0, -0.01],
    [0, -d.upperArmLen, 0],
    [0, -d.forearmLen, 0],
    [d.hipHalfSpan, -0.02, 0],
    [0, -d.thighLen, 0],
    [0, -d.shinLen, 0],
    [-d.hipHalfSpan, -0.02, 0],
    [0, -d.thighLen, 0],
    [0, -d.shinLen, 0],
  ];

  const bones: THREE.Bone[] = [];
  const bonesByName = {} as Record<HumanoidBoneName, THREE.Bone>;
  const worldPos: [number, number, number][] = [];

  for (let i = 0; i < HUMANOID_BONE_NAMES.length; i++) {
    const bName = HUMANOID_BONE_NAMES[i]!;
    const bone = new THREE.Bone();
    bone.name = bName;
    const lt = localTranslations[i]!;
    bone.position.set(lt[0], lt[1], lt[2]);
    bones.push(bone);
    bonesByName[bName] = bone;

    const pIdx = BONE_PARENTS[i]!;
    if (pIdx >= 0) {
      bones[pIdx]!.add(bone);
      const pw = worldPos[pIdx]!;
      worldPos.push([pw[0] + lt[0], pw[1] + lt[1], pw[2] + lt[2]]);
    } else {
      worldPos.push([lt[0], lt[1], lt[2]]);
    }
  }

  const positions: number[] = [];
  const uvs: number[] = [];
  const skinIndices: number[] = [];
  const skinWeights: number[] = [];
  const morphMuscleDef: number[] = [];
  const morphBodyMass: number[] = [];
  const indices: number[] = [];

  const pushVertex = (
    pos: [number, number, number],
    uv: [number, number],
    jw: { joints: [number, number, number, number]; weights: [number, number, number, number] },
    mDef: [number, number, number],
    mMass: [number, number, number],
  ): void => {
    positions.push(pos[0], pos[1], pos[2]);
    uvs.push(uv[0], uv[1]);
    skinIndices.push(jw.joints[0], jw.joints[1], jw.joints[2], jw.joints[3]);
    skinWeights.push(jw.weights[0], jw.weights[1], jw.weights[2], jw.weights[3]);
    morphMuscleDef.push(mDef[0], mDef[1], mDef[2]);
    morphBodyMass.push(mMass[0], mMass[1], mMass[2]);
  };

  const stitchGrid = (baseIdx: number, ringsCount: number, radialSegs: number): void => {
    const stride = radialSegs + 1;
    for (let r = 0; r < ringsCount - 1; r++) {
      for (let s = 0; s < radialSegs; s++) {
        const a = baseIdx + r * stride + s;
        const b = a + 1;
        const c = a + stride;
        const e = c + 1;
        indices.push(a, c, b);
        indices.push(b, c, e);
      }
    }
  };

  // 1. Continuous Torso -> Neck -> Sculpted Head Loft
  const torsoSegs = 40;
  const torsoYMin = -0.095;
  const torsoYMax = 0.805;
  const torsoRings = 54;
  const torsoBase = positions.length / 3;

  for (let r = 0; r < torsoRings; r++) {
    const frac = r / (torsoRings - 1);
    const y = torsoYMin + frac * (torsoYMax - torsoYMin);
    const vUv = clamp(frac * 0.49, 0.005, 0.495);

    let jw: ReturnType<typeof normalizeWeights4>;
    if (y < 0.05) {
      const t = smoothstep(-0.04, 0.05, y);
      jw = normalizeWeights4(0, 1 - t * 0.4, 1, t * 0.4, 14, (1 - t) * 0.08, 17, (1 - t) * 0.08);
    } else if (y < 0.18) {
      const t = smoothstep(0.05, 0.18, y);
      jw = normalizeWeights4(0, (1 - t) * 0.55, 1, 0.45 + 0.35 * (1 - Math.abs(t - 0.5)), 2, t * 0.55, 0, 0);
    } else if (y < 0.3) {
      const t = smoothstep(0.18, 0.3, y);
      jw = normalizeWeights4(1, (1 - t) * 0.45, 2, 0.55, 3, t * 0.55, 0, 0);
    } else if (y < 0.49) {
      const t = smoothstep(0.3, 0.49, y);
      jw = normalizeWeights4(2, (1 - t) * 0.35, 3, 0.65 + 0.25 * t, 4, t * 0.12, 0, 0);
    } else if (y < 0.59) {
      const t = smoothstep(0.49, 0.59, y);
      jw = normalizeWeights4(3, (1 - t) * 0.45, 4, 0.55, 5, t * 0.45, 0, 0);
    } else {
      const t = smoothstep(0.59, 0.64, y);
      jw = normalizeWeights4(4, 1 - t, 5, t, 0, 0, 0, 0);
    }

    for (let s = 0; s <= torsoSegs; s++) {
      const uFrac = s / torsoSegs;
      const theta = (uFrac - 0.5) * Math.PI * 2.0;
      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);

      let rx = 0.14;
      let rz = 0.1;
      let zCenter = 0.0;
      let muscleRelief = 0.0;
      let massFactor = 0.0;

      if (y < 0.505) {
        const t = (y - torsoYMin) / (0.505 - torsoYMin);
        const pelvisClose = smoothstep(0.0, 0.07, t);

        if (isFemale) {
          const hipCurve = Math.exp(-Math.pow((t - 0.16) / 0.14, 2)) * 0.03;
          const waistNip = Math.exp(-Math.pow((t - 0.38) / 0.13, 2)) * -0.022;
          const ribChest = Math.exp(-Math.pow((t - 0.72) / 0.18, 2)) * 0.024;
          const neckSlope = smoothstep(0.86, 1.0, t);
          rx = (0.142 + hipCurve + waistNip + ribChest) * (1 - neckSlope * 0.64) * pelvisClose;
          rz =
            (0.102 + hipCurve * 0.65 + waistNip * 0.45 + ribChest * 0.55) *
            (1 - neckSlope * 0.52) *
            pelvisClose;
        } else {
          const hipBase = Math.exp(-Math.pow((t - 0.15) / 0.14, 2)) * 0.014;
          const waistTaper = Math.exp(-Math.pow((t - 0.36) / 0.14, 2)) * -0.014;
          const latChestFlare = smoothstep(0.42, 0.78, t) * 0.044;
          const neckSlope = smoothstep(0.86, 1.0, t);
          rx = (0.148 + hipBase + waistTaper + latChestFlare) * (1 - neckSlope * 0.67) * pelvisClose;
          rz =
            (0.106 + waistTaper * 0.4 + latChestFlare * 0.38) *
            (1 - neckSlope * 0.54) *
            pelvisClose;
        }

        if (t > 0.05 && t < 0.28 && cosT < -0.15) {
          const gluteBell = Math.sin(((t - 0.05) / 0.23) * Math.PI);
          const cleft = smoothstep(0.0, 0.28, Math.abs(sinT));
          const gluteProj = (isFemale ? 0.036 : 0.028) * gluteBell * cleft * Math.pow(-cosT, 1.3);
          rz += gluteProj;
          muscleRelief += gluteProj * 0.35;
        }

        if (t > 0.25 && t < 0.62 && cosT > 0.55) {
          const absRows = Math.max(0, Math.sin(((t - 0.25) / 0.37) * Math.PI * 3.0));
          const lineaAlba =
            smoothstep(0.03, 0.18, Math.abs(sinT)) * (1.0 - smoothstep(0.42, 0.62, Math.abs(sinT)));
          const absBump = (isFemale ? 0.005 : 0.009) * (0.35 + 0.65 * absRows) * lineaAlba * cosT;
          rz += absBump;
          muscleRelief += absBump * 0.95;
        }

        if (t > 0.6 && t < 0.86 && cosT > 0.25) {
          const pecBell = Math.sin(((t - 0.6) / 0.26) * Math.PI);
          const sternalCleft =
            smoothstep(0.04, 0.26, Math.abs(sinT)) * (1.0 - smoothstep(0.68, 0.92, Math.abs(sinT)));
          const pecProj = (isFemale ? 0.034 : 0.02) * pecBell * sternalCleft * Math.pow(cosT, 1.2);
          rz += pecProj;
          muscleRelief += pecProj * (isFemale ? 0.25 : 0.55);
        }

        if (t > 0.38 && t < 0.84 && cosT < 0.1) {
          const latWing = Math.sin(((t - 0.38) / 0.46) * Math.PI) * Math.pow(Math.abs(sinT), 1.4);
          rx += (isFemale ? 0.01 : 0.022) * latWing;
          if (cosT < -0.75) {
            rz += (1.0 - smoothstep(0.0, 0.2, Math.abs(sinT))) * -0.009;
          }
          muscleRelief += 0.007 * latWing;
        }

        massFactor = Math.sin(clamp(t, 0.05, 0.92) * Math.PI) * 0.026;
      } else if (y < 0.595) {
        const nt = (y - 0.505) / 0.09;
        const baseW = isFemale ? 0.052 : 0.06;
        rx = baseW * (1.0 - 0.08 * Math.sin(nt * Math.PI));
        rz = baseW * 1.04;
        zCenter = 0.008 * nt;
        massFactor = 0.004;
      } else {
        const ht = (y - 0.595) / (torsoYMax - 0.595);
        const dome = Math.sin(clamp(ht, 0.02, 0.995) * Math.PI);
        const craniumScale = Math.pow(dome, 0.58);
        const headW = isFemale ? 0.074 : 0.078;
        const headD = isFemale ? 0.09 : 0.094;
        const jawTaper = ht < 0.35 ? 0.72 + 0.28 * (ht / 0.35) : 1.0;

        rx = headW * craniumScale * jawTaper;
        rz = headD * craniumScale * (ht < 0.3 ? 0.84 + 0.16 * (ht / 0.3) : 1.0);
        zCenter = 0.014 * Math.sin(ht * Math.PI * 0.85);

        if (cosT > 0.72) {
          const midFace = Math.pow((cosT - 0.72) / 0.28, 1.6);
          const noseBridge = Math.exp(-Math.pow((ht - 0.44) / 0.09, 2)) * 0.015 * midFace;
          const browRidge =
            Math.exp(-Math.pow((ht - 0.58) / 0.05, 2)) * (isFemale ? 0.003 : 0.006) * midFace;
          const chinPoint = Math.exp(-Math.pow((ht - 0.12) / 0.07, 2)) * 0.008 * midFace;
          rz += noseBridge + browRidge + chinPoint;
        }
        if (ht > 0.55 || (ht > 0.28 && cosT < -0.35)) {
          const hairLift = isFemale ? 0.009 : 0.005;
          rx += hairLift * dome;
          rz += hairLift * dome * (isFemale && cosT < -0.6 && ht < 0.55 ? 1.8 : 1.0);
        }
      }

      let vertJw = jw;
      if (y > 0.38 && y < 0.51 && Math.abs(sinT) > 0.55) {
        const shBlend = smoothstep(0.55, 0.98, Math.abs(sinT)) * smoothstep(0.38, 0.47, y) * 0.38;
        const shBone = sinT >= 0 ? 6 : 10;
        vertJw = normalizeWeights4(3, 1 - shBlend, shBone, shBlend, 2, 0.1, 0, 0);
      }

      pushVertex(
        [sinT * rx, y, zCenter + cosT * rz],
        [uFrac, vUv],
        vertJw,
        [sinT * muscleRelief, 0, cosT * muscleRelief],
        [sinT * massFactor, 0, cosT * massFactor],
      );
    }
  }
  stitchGrid(torsoBase, torsoRings, torsoSegs);

  // 2. Continuous Left & Right Upper Limbs
  const armSegs = 24;
  const armRings = 34;
  const totalArmLen = d.upperArmLen + d.forearmLen + 0.145;

  for (const isLeft of [true, false]) {
    const signX = isLeft ? 1 : -1;
    const bClav = isLeft ? 6 : 10;
    const bArm = isLeft ? 7 : 11;
    const bFore = isLeft ? 8 : 12;
    const bHand = isLeft ? 9 : 13;

    const shoulderRoot = worldPos[bArm]!;
    const armBase = positions.length / 3;

    for (let r = 0; r < armRings; r++) {
      const frac = r / (armRings - 1);
      const distDown = -0.045 + frac * (totalArmLen + 0.045);
      const wy = shoulderRoot[1] - distDown;
      const medialTuck = distDown < 0 ? (-distDown / 0.045) * -0.032 * signX : 0;
      const wxCenter = shoulderRoot[0] + medialTuck;
      const wzCenter = shoulderRoot[2] + (frac > 0.82 ? 0.008 : 0);

      let jw: ReturnType<typeof normalizeWeights4>;
      if (distDown < 0.03) {
        const t = smoothstep(-0.045, 0.03, distDown);
        jw = normalizeWeights4(bClav, (1 - t) * 0.55, bArm, 0.45 + t * 0.55, 3, (1 - t) * 0.2, 0, 0);
      } else if (distDown < d.upperArmLen - 0.04) {
        jw = normalizeWeights4(bArm, 1.0, 0, 0, 0, 0, 0, 0);
      } else if (distDown < d.upperArmLen + 0.04) {
        const t = smoothstep(d.upperArmLen - 0.04, d.upperArmLen + 0.04, distDown);
        jw = normalizeWeights4(bArm, 1 - t, bFore, t, 0, 0, 0, 0);
      } else if (distDown < d.upperArmLen + d.forearmLen - 0.03) {
        jw = normalizeWeights4(bFore, 1.0, 0, 0, 0, 0, 0, 0);
      } else if (distDown < d.upperArmLen + d.forearmLen + 0.03) {
        const t = smoothstep(
          d.upperArmLen + d.forearmLen - 0.03,
          d.upperArmLen + d.forearmLen + 0.03,
          distDown,
        );
        jw = normalizeWeights4(bFore, 1 - t, bHand, t, 0, 0, 0, 0);
      } else {
        jw = normalizeWeights4(bHand, 1.0, 0, 0, 0, 0, 0, 0);
      }

      const vUv = clamp(0.505 + frac * 0.24, 0.505, 0.745);
      const tipClose = 1.0 - smoothstep(0.93, 1.0, frac) * 0.88;
      const rootCapClose = smoothstep(0.0, 0.035, frac);
      const scaleEnds = tipClose * (0.45 + 0.55 * rootCapClose);

      for (let s = 0; s <= armSegs; s++) {
        const uFrac = s / armSegs;
        const theta = (uFrac - 0.5) * Math.PI * 2.0;
        const sinT = Math.sin(theta);
        const cosT = Math.cos(theta);
        const scaleG = isFemale ? 0.84 : 1.0;

        let rx = 0.045 * scaleG;
        let rz = 0.045 * scaleG;
        let mRelief = 0.0;
        let mMass = 0.008;

        if (distDown < 0.11) {
          const deltBell = Math.sin(clamp((distDown + 0.045) / 0.155, 0.08, 0.98) * Math.PI);
          rx = (0.046 + 0.024 * deltBell) * scaleG;
          rz = (0.048 + 0.022 * deltBell) * scaleG;
          mRelief = 0.009 * deltBell;
          mMass = 0.012 * deltBell;
        } else if (distDown < d.upperArmLen) {
          const uFracArm = (distDown - 0.11) / (d.upperArmLen - 0.11);
          const belly = Math.sin(uFracArm * Math.PI);
          const bicepPeak = cosT > 0 ? Math.pow(cosT, 1.5) * 0.014 * belly : 0;
          const tricepSweep =
            cosT < 0 ? Math.pow(-cosT, 1.3) * 0.013 * Math.sin(uFracArm * Math.PI * 0.9 + 0.2) : 0;
          rx = (0.044 + 0.008 * belly) * scaleG;
          rz = (0.045 + bicepPeak + tricepSweep) * scaleG;
          mRelief = (0.008 * belly + bicepPeak * 0.5) * scaleG;
          mMass = 0.011;
        } else if (distDown < d.upperArmLen + d.forearmLen) {
          const fFrac = (distDown - d.upperArmLen) / d.forearmLen;
          const taper = 1.0 - 0.36 * fFrac;
          const brachio = Math.sin(Math.min(1, fFrac * 1.6) * Math.PI) * 0.01;
          rx = (0.041 * taper + brachio * 0.75) * scaleG;
          rz = (0.039 * taper + brachio * 0.55) * scaleG;
          mRelief = 0.005 * scaleG;
          mMass = 0.006 * taper;
        } else {
          const hFrac = (distDown - d.upperArmLen - d.forearmLen) / 0.145;
          const palmSwell = Math.sin(clamp(hFrac * 1.15, 0.1, 0.95) * Math.PI);
          rx = 0.038 * (0.75 + 0.3 * palmSwell) * scaleG;
          rz = 0.017 * (1.0 - 0.35 * hFrac) * scaleG;
          mMass = 0.002;
        }

        pushVertex(
          [wxCenter + sinT * rx * scaleEnds, wy, wzCenter + cosT * rz * scaleEnds],
          [uFrac, vUv],
          jw,
          [sinT * mRelief, 0, cosT * mRelief],
          [sinT * mMass, 0, cosT * mMass],
        );
      }
    }
    stitchGrid(armBase, armRings, armSegs);
  }

  // 3. Continuous Left & Right Lower Limbs
  const legSegs = 28;
  const legRings = 40;
  const legVerticalLen = d.thighLen + d.shinLen + d.ankleHeight;

  for (const isLeft of [true, false]) {
    const bHip = isLeft ? 14 : 17;
    const bKnee = isLeft ? 15 : 18;
    const bFoot = isLeft ? 16 : 19;

    const hipRoot = worldPos[bHip]!;
    const legBase = positions.length / 3;

    for (let r = 0; r < legRings; r++) {
      const frac = r / (legRings - 1);
      const distDown = -0.05 + frac * (legVerticalLen + 0.05);
      const wy = Math.max(-0.94, hipRoot[1] - distDown);

      let jw: ReturnType<typeof normalizeWeights4>;
      if (distDown < 0.04) {
        const t = smoothstep(-0.05, 0.04, distDown);
        jw = normalizeWeights4(0, (1 - t) * 0.52, bHip, 0.48 + t * 0.52, 0, 0, 0, 0);
      } else if (distDown < d.thighLen - 0.045) {
        jw = normalizeWeights4(bHip, 1.0, 0, 0, 0, 0, 0, 0);
      } else if (distDown < d.thighLen + 0.045) {
        const t = smoothstep(d.thighLen - 0.045, d.thighLen + 0.045, distDown);
        jw = normalizeWeights4(bHip, 1 - t, bKnee, t, 0, 0, 0, 0);
      } else if (distDown < d.thighLen + d.shinLen - 0.03) {
        jw = normalizeWeights4(bKnee, 1.0, 0, 0, 0, 0, 0, 0);
      } else if (distDown < d.thighLen + d.shinLen + 0.025) {
        const t = smoothstep(
          d.thighLen + d.shinLen - 0.03,
          d.thighLen + d.shinLen + 0.025,
          distDown,
        );
        jw = normalizeWeights4(bKnee, 1 - t, bFoot, t, 0, 0, 0, 0);
      } else {
        jw = normalizeWeights4(bFoot, 1.0, 0, 0, 0, 0, 0, 0);
      }

      const vUv = clamp(0.755 + frac * 0.24, 0.755, 0.995);
      const soleClose = 1.0 - smoothstep(0.975, 1.0, frac) * 0.85;

      for (let s = 0; s <= legSegs; s++) {
        const uFrac = s / legSegs;
        const theta = (uFrac - 0.5) * Math.PI * 2.0;
        const sinT = Math.sin(theta);
        const cosT = Math.cos(theta);

        let rx = 0.075;
        let rz = 0.078;
        let zShift = 0.0;
        let mRelief = 0.0;
        let mMass = 0.012;

        if (distDown < d.thighLen) {
          const tFrac = clamp((distDown + 0.05) / (d.thighLen + 0.05), 0, 1);
          const taper = 1.0 - 0.34 * tFrac;
          const quadSweep = Math.sin(tFrac * Math.PI) * (isFemale ? 0.015 : 0.019);
          const gluteTie =
            tFrac < 0.24 && cosT < 0
              ? Math.sin((1 - tFrac / 0.24) * Math.PI * 0.5) * -cosT * 0.02
              : 0;
          const rectusFem = cosT > 0 ? Math.pow(cosT, 1.4) * quadSweep * 0.65 : 0;
          const hamBelly = cosT < 0 ? Math.pow(-cosT, 1.3) * Math.sin(tFrac * Math.PI) * 0.014 : 0;

          rx = (isFemale ? 0.084 : 0.082) * taper + quadSweep * 0.45;
          rz = (isFemale ? 0.086 : 0.084) * taper + rectusFem + hamBelly + gluteTie;
          mRelief = 0.01 * Math.sin(tFrac * Math.PI);
          mMass = 0.018 * taper;
        } else if (distDown < d.thighLen + 0.05) {
          rx = 0.054;
          rz = 0.056 + (cosT > 0.5 ? 0.005 * cosT : 0);
          mMass = 0.006;
        } else if (distDown < d.thighLen + d.shinLen) {
          const sFrac = (distDown - d.thighLen - 0.05) / (d.shinLen - 0.05);
          const taper = 1.0 - 0.42 * sFrac;
          const gastrocBulb = sFrac < 0.58 ? Math.sin((sFrac / 0.58) * Math.PI) : 0.0;
          const calfBack =
            cosT < 0 ? Math.pow(-cosT, 1.25) * (isFemale ? 0.016 : 0.021) * gastrocBulb : 0;

          rx = 0.053 * taper + gastrocBulb * 0.008;
          rz = 0.054 * taper + calfBack;
          zShift = -0.005 * gastrocBulb;
          mRelief = calfBack * 0.45 + 0.004 * gastrocBulb;
          mMass = 0.009 * taper;
        } else {
          const fFrac = clamp((distDown - d.thighLen - d.shinLen) / d.ankleHeight, 0, 1);
          const archForward = smoothstep(0.15, 0.92, fFrac);
          rx = 0.044 + 0.008 * archForward;
          rz = 0.052 + 0.068 * archForward;
          zShift = 0.052 * archForward;
          mMass = 0.002;
        }

        pushVertex(
          [hipRoot[0] + sinT * rx * soleClose, wy, hipRoot[2] + zShift + cosT * rz * soleClose],
          [uFrac, vUv],
          jw,
          [sinT * mRelief, 0, cosT * mRelief],
          [sinT * mMass, 0, cosT * mMass],
        );
      }
    }
    stitchGrid(legBase, legRings, legSegs);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setIndex(indices);
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skinIndices, 4));
  geometry.setAttribute('skinWeight', new THREE.Float32BufferAttribute(skinWeights, 4));
  geometry.morphAttributes.position = [
    new THREE.Float32BufferAttribute(morphMuscleDef, 3),
    new THREE.Float32BufferAttribute(morphBodyMass, 3),
  ];
  geometry.computeVertexNormals();

  const skinnedMesh = new THREE.SkinnedMesh(geometry, material);
  skinnedMesh.name = `${gender}_AnatomicalHumanoidMesh`;
  skinnedMesh.frustumCulled = false;
  skinnedMesh.morphTargetDictionary = {
    muscleDefinition: 0,
    bodyMassScale: 1,
  };
  skinnedMesh.morphTargetInfluences = [0.35, 0.0];

  const rootGroup = new THREE.Group();
  rootGroup.name = `${gender}_Armature`;
  rootGroup.add(bones[0]!);
  rootGroup.add(skinnedMesh);

  rootGroup.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton(bones);
  skinnedMesh.bind(skeleton);

  return {
    rootGroup,
    skinnedMesh,
    bonesByName,
    source: 'procedural-skinned',
  };
}

const glbArrayBufferCache: Partial<Record<Gender, Promise<ArrayBuffer | null>>> = {};

async function fetchBundledGlbBuffer(gender: Gender): Promise<ArrayBuffer | null> {
  // On native Android/iOS, createSynchronousRiggedHumanoid already constructs the exact
  // 6,234-vertex 20-bone SkinnedMesh in memory without triggering RN BlobManager ArrayBuffer XHR errors.
  if (Platform.OS !== 'web') {
    return null;
  }
  if (!glbArrayBufferCache[gender]) {
    glbArrayBufferCache[gender] = (async () => {
      try {
        const mod = gender === 'female' ? femaleGlbModule : maleGlbModule;
        const asset = Asset.fromModule(mod);
        if (!asset.localUri) {
          await asset.downloadAsync();
        }
        const uri = asset.localUri ?? asset.uri;
        if (!uri) return null;
        const res = await fetch(uri);
        if (!res.ok) return null;
        return await res.arrayBuffer();
      } catch {
        return null;
      }
    })();
  }
  return glbArrayBufferCache[gender]!;
}

/**
 * Loads and parses the offline bundled `assets/models/male_humanoid.glb` or
 * `assets/models/female_humanoid.glb` binary glTF 2.0 SkinnedMesh + 20-bone Skeleton + Blendshapes.
 */
export async function loadHumanoidFromBundledGLB(
  gender: Gender,
  material: THREE.Material,
): Promise<RiggedHumanoidInstance | null> {
  const buffer = await fetchBundledGlbBuffer(gender);
  if (!buffer) return null;

  return new Promise((resolve) => {
    const loader = new GLTFLoader();
    loader.parse(
      buffer,
      '',
      (gltf) => {
        let foundMesh: THREE.SkinnedMesh | null = null;
        const bonesByName = {} as Record<HumanoidBoneName, THREE.Bone>;

        gltf.scene.traverse((obj) => {
          if ((obj as THREE.Bone).isBone) {
            const bone = obj as THREE.Bone;
            if ((HUMANOID_BONE_NAMES as readonly string[]).includes(bone.name)) {
              bonesByName[bone.name as HumanoidBoneName] = bone;
            }
          }
          if ((obj as THREE.SkinnedMesh).isSkinnedMesh && !foundMesh) {
            foundMesh = obj as THREE.SkinnedMesh;
          }
        });

        if (!foundMesh || Object.keys(bonesByName).length < HUMANOID_BONE_NAMES.length) {
          resolve(null);
          return;
        }

        const sm = foundMesh as THREE.SkinnedMesh;
        sm.material = material;
        sm.frustumCulled = false;
        if (!sm.morphTargetDictionary || Object.keys(sm.morphTargetDictionary).length === 0) {
          sm.morphTargetDictionary = {
            muscleDefinition: 0,
            bodyMassScale: 1,
          };
        }
        if (!sm.morphTargetInfluences) {
          sm.morphTargetInfluences = [0.35, 0.0];
        }

        resolve({
          rootGroup: gltf.scene,
          skinnedMesh: sm,
          bonesByName,
          source: 'glb',
        });
      },
      () => resolve(null),
    );
  });
}
