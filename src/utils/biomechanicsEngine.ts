import * as THREE from 'three';
import type { Gender } from './biometrics';
import type {
  AnatomicalExercise3D,
  CameraOrbitTarget,
  CameraPresetKey,
  ExercisePhaseKey,
  JointId,
  SkeletalKeyframe,
  Vec3Tuple,
} from '@/types/biomechanics3D';

export const DEG2RAD = Math.PI / 180;
export const RAD2DEG = 180 / Math.PI;

export const ALL_JOINT_IDS: JointId[] = [
  'pelvis',
  'lumbarSpine',
  'thoracicSpine',
  'neck',
  'head',
  'clavicleL',
  'clavicleR',
  'shoulderL',
  'shoulderR',
  'elbowL',
  'elbowR',
  'wristL',
  'wristR',
  'hipL',
  'hipR',
  'kneeL',
  'kneeR',
  'ankleL',
  'ankleR',
];

export interface SkeletonDimensions {
  shoulderHalfSpan: number;
  hipHalfSpan: number;
  pelvisToLumbar: number;
  lumbarToThoracic: number;
  thoracicToNeck: number;
  thoracicToClavicleY: number;
  clavicleOffsetX: number;
  neckToHead: number;
  upperArmLen: number;
  forearmLen: number;
  wristToGripLen: number;
  thighLen: number;
  shinLen: number;
  ankleHeight: number;
}

export function getSkeletonDimensions(gender: Gender): SkeletonDimensions {
  return {
    shoulderHalfSpan: gender === 'female' ? 0.182 : 0.215,
    hipHalfSpan: gender === 'female' ? 0.112 : 0.104,
    pelvisToLumbar: 0.10,
    lumbarToThoracic: 0.17,
    thoracicToNeck: 0.24,
    thoracicToClavicleY: 0.20,
    clavicleOffsetX: 0.04,
    neckToHead: 0.09,
    upperArmLen: 0.30,
    forearmLen: 0.26,
    wristToGripLen: 0.065,
    thighLen: 0.43,
    shinLen: 0.41,
    ankleHeight: 0.08,
  };
}

export interface PhaseTimelineSegment {
  phase: ExercisePhaseKey;
  label: string;
  start: number; // 0..1
  end: number; // 0..1
  fromKey: ExercisePhaseKey;
  toKey: ExercisePhaseKey;
  contractionStart: number;
  contractionEnd: number;
}

// Closed-loop 4-phase rep cycle:
//   0.00 -> 0.12 : Setup stabilization
//   0.12 -> 0.46 : Eccentric / controlled lengthening or loading
//   0.46 -> 0.64 : Peak Contraction drive & isometric squeeze
//   0.64 -> 1.00 : Concentric / controlled return to setup
export const REP_TIMELINE: PhaseTimelineSegment[] = [
  {
    phase: 'setup',
    label: '1. Setup & Brace',
    start: 0.0,
    end: 0.12,
    fromKey: 'setup',
    toKey: 'setup',
    contractionStart: 0.12,
    contractionEnd: 0.15,
  },
  {
    phase: 'eccentric',
    label: '2. Eccentric Phase',
    start: 0.12,
    end: 0.46,
    fromKey: 'setup',
    toKey: 'eccentric',
    contractionStart: 0.15,
    contractionEnd: 0.42,
  },
  {
    phase: 'peakContraction',
    label: '3. Peak Contraction',
    start: 0.46,
    end: 0.68,
    fromKey: 'eccentric',
    toKey: 'peakContraction',
    contractionStart: 0.42,
    contractionEnd: 1.0,
  },
  {
    phase: 'concentric',
    label: '4. Controlled Return',
    start: 0.68,
    end: 1.0,
    fromKey: 'peakContraction',
    toKey: 'concentric',
    contractionStart: 1.0,
    contractionEnd: 0.15,
  },
];

export function smoothStep(t: number): number {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
}

function lerpNum(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpVec3(a: Vec3Tuple, b: Vec3Tuple, t: number): Vec3Tuple {
  return [lerpNum(a[0], b[0], t), lerpNum(a[1], b[1], t), lerpNum(a[2], b[2], t)];
}

export interface EvaluatedBiomechanicsFrame {
  normalizedTime: number;
  phase: ExercisePhaseKey;
  phaseLabel: string;
  contractionIntensity: number; // 0..1 drives active muscle emissive glow
  rootPosition: Vec3Tuple;
  rootRotationRad: Vec3Tuple;
  jointAnglesDeg: Record<JointId, Vec3Tuple>;
  jointAnglesRad: Record<JointId, Vec3Tuple>;
  worldPositions: SkeletonWorldPositions;
  protractor: ComputedProtractorOverlay;
}

export interface SkeletonWorldPositions {
  joints: Record<JointId, Vec3Tuple>;
  handGripL: Vec3Tuple;
  handGripR: Vec3Tuple;
  handMidpoint: Vec3Tuple;
  headCrown: Vec3Tuple;
  trapShelf: Vec3Tuple;
  soleL: Vec3Tuple;
  soleR: Vec3Tuple;
}

export interface ComputedProtractorOverlay {
  label: string;
  angleDeg: number;
  vertex: Vec3Tuple;
  rayAEnd: Vec3Tuple;
  rayBEnd: Vec3Tuple;
  arcPoints: Vec3Tuple[];
  badgePosition: Vec3Tuple;
  staticNote?: string;
}

const ZERO_VEC: Vec3Tuple = [0, 0, 0];

function getJointDeg(kf: SkeletalKeyframe, joint: JointId): Vec3Tuple {
  return kf.joints[joint] ?? ZERO_VEC;
}

export function evaluateExerciseFrame(
  exercise: AnatomicalExercise3D,
  rawProgress: number,
  gender: Gender = 'male',
): EvaluatedBiomechanicsFrame {
  const p = ((rawProgress % 1) + 1) % 1;
  let seg = REP_TIMELINE[0]!;
  for (const candidate of REP_TIMELINE) {
    if (p >= candidate.start && p <= candidate.end) {
      seg = candidate;
      break;
    }
  }

  const span = Math.max(0.0001, seg.end - seg.start);
  const localLinear = (p - seg.start) / span;
  const eased = smoothStep(localLinear);

  const kfFrom = exercise.keyframes[seg.fromKey];
  const kfTo = exercise.keyframes[seg.toKey];

  const rootPosition = lerpVec3(kfFrom.rootPosition, kfTo.rootPosition, eased);
  const rotFrom = kfFrom.rootRotationDeg ?? ZERO_VEC;
  const rotTo = kfTo.rootRotationDeg ?? ZERO_VEC;
  const rootRotDeg = lerpVec3(rotFrom, rotTo, eased);
  const rootRotationRad: Vec3Tuple = [
    rootRotDeg[0] * DEG2RAD,
    rootRotDeg[1] * DEG2RAD,
    rootRotDeg[2] * DEG2RAD,
  ];

  const jointAnglesDeg = {} as Record<JointId, Vec3Tuple>;
  const jointAnglesRad = {} as Record<JointId, Vec3Tuple>;

  for (const jid of ALL_JOINT_IDS) {
    const a = getJointDeg(kfFrom, jid);
    const b = getJointDeg(kfTo, jid);
    const deg = lerpVec3(a, b, eased);
    jointAnglesDeg[jid] = deg;
    jointAnglesRad[jid] = [deg[0] * DEG2RAD, deg[1] * DEG2RAD, deg[2] * DEG2RAD];
  }

  const contractionIntensity = lerpNum(seg.contractionStart, seg.contractionEnd, eased);
  const worldPositions = computeSkeletonWorldPositions(
    rootPosition,
    rootRotationRad,
    jointAnglesRad,
    gender,
  );
  const protractor = computeProtractorOverlay(exercise, worldPositions);

  return {
    normalizedTime: p,
    phase: seg.phase,
    phaseLabel: seg.label,
    contractionIntensity,
    rootPosition,
    rootRotationRad,
    jointAnglesDeg,
    jointAnglesRad,
    worldPositions,
    protractor,
  };
}

function makeTransformMatrix(pos: Vec3Tuple, rotRad: Vec3Tuple): THREE.Matrix4 {
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion().setFromEuler(
    new THREE.Euler(rotRad[0], rotRad[1], rotRad[2], 'XYZ'),
  );
  m.compose(
    new THREE.Vector3(pos[0], pos[1], pos[2]),
    q,
    new THREE.Vector3(1, 1, 1),
  );
  return m;
}

function extractPos(m: THREE.Matrix4): Vec3Tuple {
  const e = m.elements;
  return [e[12] ?? 0, e[13] ?? 0, e[14] ?? 0];
}

function transformOffset(parent: THREE.Matrix4, offset: Vec3Tuple): Vec3Tuple {
  const v = new THREE.Vector3(offset[0], offset[1], offset[2]).applyMatrix4(parent);
  return [v.x, v.y, v.z];
}

export function computeSkeletonWorldPositions(
  rootPosition: Vec3Tuple,
  rootRotationRad: Vec3Tuple,
  jointAnglesRad: Record<JointId, Vec3Tuple>,
  gender: Gender = 'male',
): SkeletonWorldPositions {
  const d = getSkeletonDimensions(gender);
  const chain = (
    parent: THREE.Matrix4,
    offset: Vec3Tuple,
    joint: JointId,
  ): THREE.Matrix4 => {
    const local = makeTransformMatrix(offset, jointAnglesRad[joint]);
    return new THREE.Matrix4().multiplyMatrices(parent, local);
  };

  const mRoot = makeTransformMatrix(rootPosition, rootRotationRad);
  const mPelvis = chain(mRoot, [0, 0, 0], 'pelvis');
  const mLumbar = chain(mPelvis, [0, d.pelvisToLumbar, 0], 'lumbarSpine');
  const mThoracic = chain(mLumbar, [0, d.lumbarToThoracic, 0], 'thoracicSpine');
  const mNeck = chain(mThoracic, [0, d.thoracicToNeck, 0], 'neck');
  const mHead = chain(mNeck, [0, d.neckToHead, 0], 'head');

  const mClavL = chain(
    mThoracic,
    [d.clavicleOffsetX, d.thoracicToClavicleY, 0.01],
    'clavicleL',
  );
  const mShoulderL = chain(
    mClavL,
    [d.shoulderHalfSpan - d.clavicleOffsetX, 0, -0.01],
    'shoulderL',
  );
  const mElbowL = chain(mShoulderL, [0, -d.upperArmLen, 0], 'elbowL');
  const mWristL = chain(mElbowL, [0, -d.forearmLen, 0], 'wristL');

  const mClavR = chain(
    mThoracic,
    [-d.clavicleOffsetX, d.thoracicToClavicleY, 0.01],
    'clavicleR',
  );
  const mShoulderR = chain(
    mClavR,
    [-(d.shoulderHalfSpan - d.clavicleOffsetX), 0, -0.01],
    'shoulderR',
  );
  const mElbowR = chain(mShoulderR, [0, -d.upperArmLen, 0], 'elbowR');
  const mWristR = chain(mElbowR, [0, -d.forearmLen, 0], 'wristR');

  const mHipL = chain(mPelvis, [d.hipHalfSpan, -0.02, 0], 'hipL');
  const mKneeL = chain(mHipL, [0, -d.thighLen, 0], 'kneeL');
  const mAnkleL = chain(mKneeL, [0, -d.shinLen, 0], 'ankleL');

  const mHipR = chain(mPelvis, [-d.hipHalfSpan, -0.02, 0], 'hipR');
  const mKneeR = chain(mHipR, [0, -d.thighLen, 0], 'kneeR');
  const mAnkleR = chain(mKneeR, [0, -d.shinLen, 0], 'ankleR');

  const handGripL = transformOffset(mWristL, [0, -d.wristToGripLen, 0.01]);
  const handGripR = transformOffset(mWristR, [0, -d.wristToGripLen, 0.01]);
  const handMidpoint: Vec3Tuple = [
    (handGripL[0] + handGripR[0]) / 2,
    (handGripL[1] + handGripR[1]) / 2,
    (handGripL[2] + handGripR[2]) / 2,
  ];

  return {
    joints: {
      pelvis: extractPos(mPelvis),
      lumbarSpine: extractPos(mLumbar),
      thoracicSpine: extractPos(mThoracic),
      neck: extractPos(mNeck),
      head: extractPos(mHead),
      clavicleL: extractPos(mClavL),
      clavicleR: extractPos(mClavR),
      shoulderL: extractPos(mShoulderL),
      shoulderR: extractPos(mShoulderR),
      elbowL: extractPos(mElbowL),
      elbowR: extractPos(mElbowR),
      wristL: extractPos(mWristL),
      wristR: extractPos(mWristR),
      hipL: extractPos(mHipL),
      hipR: extractPos(mHipR),
      kneeL: extractPos(mKneeL),
      kneeR: extractPos(mKneeR),
      ankleL: extractPos(mAnkleL),
      ankleR: extractPos(mAnkleR),
    },
    handGripL,
    handGripR,
    handMidpoint,
    headCrown: transformOffset(mHead, [0, 0.20, 0]),
    trapShelf: transformOffset(mThoracic, [0, 0.215, -0.055]),
    soleL: transformOffset(mAnkleL, [0, -d.ankleHeight, 0.04]),
    soleR: transformOffset(mAnkleR, [0, -d.ankleHeight, 0.04]),
  };
}

export function computeProtractorOverlay(
  exercise: AnatomicalExercise3D,
  world: SkeletonWorldPositions,
): ComputedProtractorOverlay {
  const spec = exercise.protractor;
  const vArr = world.joints[spec.vertexJoint];
  const v = new THREE.Vector3(vArr[0], vArr[1], vArr[2]);

  let dirA: THREE.Vector3;
  if (spec.fromJoint === 'worldVertical') {
    dirA = new THREE.Vector3(0, 1, 0);
  } else if (spec.fromJoint === 'benchPlane') {
    const benchRad = ((exercise.equipment.benchAngleDeg ?? 0) * Math.PI) / 180;
    dirA = new THREE.Vector3(0, Math.sin(benchRad), -Math.cos(benchRad)).normalize();
  } else {
    const aArr = world.joints[spec.fromJoint];
    dirA = new THREE.Vector3(aArr[0], aArr[1], aArr[2]).sub(v);
  }

  const bArr = world.joints[spec.toJoint];
  const dirB = new THREE.Vector3(bArr[0], bArr[1], bArr[2]).sub(v);

  if (dirA.lengthSq() < 1e-6) dirA.set(0, 1, 0);
  if (dirB.lengthSq() < 1e-6) dirB.set(0, 0, 1);
  dirA.normalize();
  dirB.normalize();

  const dot = Math.min(1, Math.max(-1, dirA.dot(dirB)));
  const angleRad = Math.acos(dot);
  const angleDeg = Math.round(angleRad * RAD2DEG);

  const rayLen = 0.22;
  const arcRadius = 0.14;
  const segments = 18;
  const arcPoints: Vec3Tuple[] = [];

  // Slerp along the great-circle plane from dirA to dirB
  const axis = new THREE.Vector3().crossVectors(dirA, dirB);
  if (axis.lengthSq() < 1e-6) {
    axis.set(1, 0, 0);
  } else {
    axis.normalize();
  }

  for (let i = 0; i <= segments; i++) {
    const frac = i / segments;
    const rotated = dirA.clone().applyAxisAngle(axis, angleRad * frac).multiplyScalar(arcRadius).add(v);
    arcPoints.push([rotated.x, rotated.y, rotated.z]);
  }

  const bisector = dirA
    .clone()
    .applyAxisAngle(axis, angleRad * 0.5)
    .multiplyScalar(arcRadius + 0.08)
    .add(v);

  const endA = v.clone().add(dirA.clone().multiplyScalar(rayLen));
  const endB = v.clone().add(dirB.clone().multiplyScalar(rayLen));

  return {
    label: spec.label,
    angleDeg,
    vertex: vArr,
    rayAEnd: [endA.x, endA.y, endA.z],
    rayBEnd: [endB.x, endB.y, endB.z],
    arcPoints,
    badgePosition: [bisector.x, bisector.y, bisector.z],
    staticNote: spec.staticNote,
  };
}

export function resolveCameraPreset(
  preset: CameraPresetKey,
  optimal: CameraOrbitTarget,
): CameraOrbitTarget {
  switch (preset) {
    case 'optimal':
      return optimal;
    case 'side':
      return {
        azimuthDeg: 90,
        polarDeg: 14,
        distance: optimal.distance,
        target: optimal.target,
      };
    case 'three_quarter':
      return {
        azimuthDeg: 45,
        polarDeg: 20,
        distance: optimal.distance,
        target: optimal.target,
      };
    case 'front':
      return {
        azimuthDeg: 0,
        polarDeg: 14,
        distance: optimal.distance,
        target: optimal.target,
      };
    case 'rear':
      return {
        azimuthDeg: 180,
        polarDeg: 16,
        distance: optimal.distance,
        target: optimal.target,
      };
  }
}

export function computeOrbitCameraPosition(
  orbit: CameraOrbitTarget,
  minFloorY = 0.12,
): Vec3Tuple {
  const az = orbit.azimuthDeg * DEG2RAD;
  const pol = Math.min(82, Math.max(-5, orbit.polarDeg)) * DEG2RAD;
  const dist = Math.min(5.5, Math.max(1.25, orbit.distance));

  const horiz = dist * Math.cos(pol);
  const x = orbit.target[0] + horiz * Math.sin(az);
  const z = orbit.target[2] + horiz * Math.cos(az);
  const y = Math.max(minFloorY, orbit.target[1] + dist * Math.sin(pol));
  return [x, y, z];
}
