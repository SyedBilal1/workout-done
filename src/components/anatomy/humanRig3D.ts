import type { RigPose3D, Vec3 } from '@/data/movementPatterns';
import type { MuscleId } from '@/data/muscles';
import type { Gender } from '@/utils/biometrics';

export interface Point2D {
  x: number;
  y: number;
  z: number;
}

export interface ProjectedRig {
  head: Point2D;
  neck: Point2D;
  thorax: Point2D;
  pelvis: Point2D;
  shoulderL: Point2D;
  elbowL: Point2D;
  wristL: Point2D;
  shoulderR: Point2D;
  elbowR: Point2D;
  wristR: Point2D;
  hipL: Point2D;
  kneeL: Point2D;
  ankleL: Point2D;
  footL: Point2D;
  hipR: Point2D;
  kneeR: Point2D;
  ankleR: Point2D;
  footR: Point2D;
}

export interface DrawableLayer {
  key: string;
  zOrder: number;
  d: string;
  fill: string;
  fillOpacity?: number;
  stroke?: string;
  strokeWidth?: number;
}

export function interpolateRig3D(start: RigPose3D, peak: RigPose3D, t: number): RigPose3D {
  const lerp3 = (a: Vec3, b: Vec3): Vec3 => [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
  return {
    head: lerp3(start.head, peak.head),
    neck: lerp3(start.neck, peak.neck),
    thorax: lerp3(start.thorax, peak.thorax),
    pelvis: lerp3(start.pelvis, peak.pelvis),
    shoulderL: lerp3(start.shoulderL, peak.shoulderL),
    elbowL: lerp3(start.elbowL, peak.elbowL),
    wristL: lerp3(start.wristL, peak.wristL),
    shoulderR: lerp3(start.shoulderR, peak.shoulderR),
    elbowR: lerp3(start.elbowR, peak.elbowR),
    wristR: lerp3(start.wristR, peak.wristR),
    hipL: lerp3(start.hipL, peak.hipL),
    kneeL: lerp3(start.kneeL, peak.kneeL),
    ankleL: lerp3(start.ankleL, peak.ankleL),
    footL: lerp3(start.footL, peak.footL),
    hipR: lerp3(start.hipR, peak.hipR),
    kneeR: lerp3(start.kneeR, peak.kneeR),
    ankleR: lerp3(start.ankleR, peak.ankleR),
    footR: lerp3(start.footR, peak.footR),
  };
}

export function scaleRigForGender(pose: RigPose3D, gender: Gender): RigPose3D {
  if (gender === 'male') return pose;
  const adjustShoulder = (v: Vec3): Vec3 => [v[0] * 0.86, v[1], v[2]];
  const adjustHip = (v: Vec3): Vec3 => [v[0] * 1.07, v[1], v[2]];
  const adjustArm = (v: Vec3): Vec3 => [v[0] * 0.92, v[1], v[2]];
  return {
    ...pose,
    shoulderL: adjustShoulder(pose.shoulderL),
    shoulderR: adjustShoulder(pose.shoulderR),
    elbowL: adjustArm(pose.elbowL),
    elbowR: adjustArm(pose.elbowR),
    wristL: adjustArm(pose.wristL),
    wristR: adjustArm(pose.wristR),
    hipL: adjustHip(pose.hipL),
    hipR: adjustHip(pose.hipR),
  };
}

export function projectVec3(
  v: Vec3,
  yawDeg: number,
  cx = 160,
  cy = 122,
): Point2D {
  const rad = (yawDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const rx = v[0] * cos + v[2] * sin;
  const rz = -v[0] * sin + v[2] * cos;
  const persp = 1 + rz * 0.0014;
  return {
    x: cx + rx * persp,
    y: cy + v[1] * persp,
    z: rz,
  };
}

export function projectRig(pose: RigPose3D, yawDeg: number, cx = 160, cy = 122): ProjectedRig {
  const p = (v: Vec3): Point2D => projectVec3(v, yawDeg, cx, cy);
  return {
    head: p(pose.head),
    neck: p(pose.neck),
    thorax: p(pose.thorax),
    pelvis: p(pose.pelvis),
    shoulderL: p(pose.shoulderL),
    elbowL: p(pose.elbowL),
    wristL: p(pose.wristL),
    shoulderR: p(pose.shoulderR),
    elbowR: p(pose.elbowR),
    wristR: p(pose.wristR),
    hipL: p(pose.hipL),
    kneeL: p(pose.kneeL),
    ankleL: p(pose.ankleL),
    footL: p(pose.footL),
    hipR: p(pose.hipR),
    kneeR: p(pose.kneeR),
    ankleR: p(pose.ankleR),
    footR: p(pose.footR),
  };
}

const f1 = (n: number): string => n.toFixed(1);

export function buildFusiformLimbPath(
  a: Point2D,
  b: Point2D,
  radii: {
    startPos: number;
    peakPos: number;
    endPos: number;
    startNeg: number;
    peakNeg: number;
    endNeg: number;
    peakT?: number;
  },
): string {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy);
  const peakT = radii.peakT ?? 0.42;

  if (len < 3.5) {
    const r = Math.max(radii.peakPos, radii.peakNeg);
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2;
    return `M ${f1(mx - r)} ${f1(my)} A ${f1(r)} ${f1(r)} 0 1 0 ${f1(mx + r)} ${f1(my)} A ${f1(r)} ${f1(r)} 0 1 0 ${f1(mx - r)} ${f1(my)} Z`;
  }

  const tx = dx / len;
  const ty = dy / len;
  const nx = -ty;
  const ny = tx;

  const pt = (along: number, normal: number): [number, number] => [
    a.x + tx * along + nx * normal,
    a.y + ty * along + ny * normal,
  ];

  const [sPosX, sPosY] = pt(0, radii.startPos);
  const [sNegX, sNegY] = pt(0, -radii.startNeg);
  const [sCapX, sCapY] = pt(-Math.max(radii.startPos, radii.startNeg) * 0.55, 0);

  const [c1PosX, c1PosY] = pt(len * peakT * 0.65, radii.peakPos * 1.08);
  const [c2PosX, c2PosY] = pt(len * (peakT + (1 - peakT) * 0.55), radii.peakPos * 0.9);
  const [ePosX, ePosY] = pt(len, radii.endPos);

  const [eCapX, eCapY] = pt(len + Math.max(radii.endPos, radii.endNeg) * 0.55, 0);
  const [eNegX, eNegY] = pt(len, -radii.endNeg);

  const [c2NegX, c2NegY] = pt(len * (peakT + (1 - peakT) * 0.55), -radii.peakNeg * 0.9);
  const [c1NegX, c1NegY] = pt(len * peakT * 0.65, -radii.peakNeg * 1.08);

  return [
    `M ${f1(sPosX)} ${f1(sPosY)}`,
    `C ${f1(c1PosX)} ${f1(c1PosY)} ${f1(c2PosX)} ${f1(c2PosY)} ${f1(ePosX)} ${f1(ePosY)}`,
    `Q ${f1(eCapX)} ${f1(eCapY)} ${f1(eNegX)} ${f1(eNegY)}`,
    `C ${f1(c2NegX)} ${f1(c2NegY)} ${f1(c1NegX)} ${f1(c1NegY)} ${f1(sNegX)} ${f1(sNegY)}`,
    `Q ${f1(sCapX)} ${f1(sCapY)} ${f1(sPosX)} ${f1(sPosY)}`,
    'Z',
  ].join(' ');
}

function buildFootPath(ankle: Point2D, foot: Point2D, scale: number): string {
  const dx = foot.x - ankle.x;
  const dy = foot.y - ankle.y;
  const len = Math.hypot(dx, dy);
  if (len < 3) {
    const r = 5.2 * scale;
    return `M ${f1(ankle.x - r)} ${f1(ankle.y + 2)} Q ${f1(ankle.x)} ${f1(ankle.y - 3)} ${f1(ankle.x + r)} ${f1(ankle.y + 2)} Q ${f1(ankle.x)} ${f1(ankle.y + 6)} ${f1(ankle.x - r)} ${f1(ankle.y + 2)} Z`;
  }
  const tx = dx / len;
  const ty = dy / len;
  const heelX = ankle.x - tx * 3.5;
  const heelY = ankle.y + 4.2;
  const toeX = foot.x + tx * 3.2;
  const toeY = foot.y + 1.5;
  const topInstepX = ankle.x + tx * (len * 0.55);
  const topInstepY = ankle.y + ty * (len * 0.55) - 3.6;

  return `M ${f1(ankle.x - tx * 3)} ${f1(ankle.y - 1.5)} Q ${f1(topInstepX)} ${f1(topInstepY)} ${f1(toeX)} ${f1(toeY - 1.5)} Q ${f1(toeX + tx * 1.5)} ${f1(toeY + 2)} ${f1(foot.x)} ${f1(toeY + 2)} L ${f1(heelX)} ${f1(heelY)} Q ${f1(ankle.x - tx * 4)} ${f1(ankle.y + 2)} ${f1(ankle.x - tx * 3)} ${f1(ankle.y - 1.5)} Z`;
}

function buildHandPath(elbow: Point2D, wrist: Point2D, r: number): string {
  const dx = wrist.x - elbow.x;
  const dy = wrist.y - elbow.y;
  const len = Math.max(1, Math.hypot(dx, dy));
  const cx = wrist.x + (dx / len) * (r * 0.85);
  const cy = wrist.y + (dy / len) * (r * 0.85);
  return `M ${f1(cx - r)} ${f1(cy)} A ${f1(r)} ${f1(r)} 0 1 0 ${f1(cx + r)} ${f1(cy)} A ${f1(r)} ${f1(r)} 0 1 0 ${f1(cx - r)} ${f1(cy)} Z`;
}

export function buildHumanBodyLayers(params: {
  pose3D: RigPose3D;
  yawDeg: number;
  gender: Gender;
  contractionT: number;
  primaryMuscles: MuscleId[];
  secondaryMuscles: MuscleId[];
  bodyFill: string;
  bodyShadeFill: string;
  outlineColor: string;
  primaryColor: string;
  secondaryColor: string;
}): { layers: DrawableLayer[]; rig: ProjectedRig } {
  const {
    pose3D,
    yawDeg,
    gender,
    contractionT,
    primaryMuscles,
    secondaryMuscles,
    bodyFill,
    bodyShadeFill,
    outlineColor,
    primaryColor,
    secondaryColor,
  } = params;

  const scaled3D = scaleRigForGender(pose3D, gender);
  const rig = projectRig(scaled3D, yawDeg);
  const primarySet = new Set(primaryMuscles);
  const secondarySet = new Set(secondaryMuscles);

  const muscleColor = (ids: MuscleId[], fallback: string): { fill: string; opacity: number } => {
    for (const id of ids) {
      if (primarySet.has(id)) {
        return { fill: primaryColor, opacity: 0.78 + 0.2 * contractionT };
      }
    }
    for (const id of ids) {
      if (secondarySet.has(id)) {
        return { fill: secondaryColor, opacity: 0.72 + 0.16 * contractionT };
      }
    }
    return { fill: fallback, opacity: 1 };
  };

  const rad = (yawDeg * Math.PI) / 180;
  const cosYaw = Math.cos(rad);
  const sinYaw = Math.sin(rad);
  const absCos = Math.abs(cosYaw);
  const absSin = Math.abs(sinYaw);
  const gScale = gender === 'female' ? 0.88 : 1.0;

  const layers: DrawableLayer[] = [];

  // ---- LEGS (Left & Right, depth-sorted by z) ----
  const addLeg = (
    sideKey: 'L' | 'R',
    hip: Point2D,
    knee: Point2D,
    ankle: Point2D,
    foot: Point2D,
  ): void => {
    const meanZ = (hip.z + knee.z + ankle.z) / 3;
    const baseFill = meanZ < -2 ? bodyShadeFill : bodyFill;

    const thighTone = muscleColor(['quads', 'hamstrings', 'adductors'], baseFill);
    const calfTone = muscleColor(['calves'], baseFill);

    // Thigh
    layers.push({
      key: `thigh-${sideKey}`,
      zOrder: meanZ - 0.5,
      d: buildFusiformLimbPath(hip, knee, {
        startPos: 8.6 * gScale,
        peakPos: 9.6 * gScale,
        endPos: 5.5 * gScale,
        startNeg: 8.2 * gScale,
        peakNeg: 8.8 * gScale,
        endNeg: 5.4 * gScale,
        peakT: 0.4,
      }),
      fill: thighTone.fill,
      fillOpacity: thighTone.opacity,
      stroke: outlineColor,
      strokeWidth: 1.2,
    });

    // Calf / Shin
    layers.push({
      key: `calf-${sideKey}`,
      zOrder: meanZ - 0.3,
      d: buildFusiformLimbPath(knee, ankle, {
        startPos: 5.4 * gScale,
        peakPos: 6.8 * gScale,
        endPos: 3.5 * gScale,
        startNeg: 5.2 * gScale,
        peakNeg: 5.8 * gScale,
        endNeg: 3.4 * gScale,
        peakT: 0.32,
      }),
      fill: calfTone.fill,
      fillOpacity: calfTone.opacity,
      stroke: outlineColor,
      strokeWidth: 1.2,
    });

    // Foot / Athletic shoe
    layers.push({
      key: `foot-${sideKey}`,
      zOrder: foot.z,
      d: buildFootPath(ankle, foot, gScale),
      fill: baseFill,
      stroke: outlineColor,
      strokeWidth: 1.2,
    });
  };

  addLeg('L', rig.hipL, rig.kneeL, rig.ankleL, rig.footL);
  addLeg('R', rig.hipR, rig.kneeR, rig.ankleR, rig.footR);

  // ---- TORSO, PELVIS, CHEST / LATS / ABS / GLUTES ----
  const spineDx = rig.pelvis.x - rig.neck.x;
  const spineDy = rig.pelvis.y - rig.neck.y;
  const spineLen = Math.max(18, Math.hypot(spineDx, spineDy));
  const stx = spineDx / spineLen;
  const sty = spineDy / spineLen;
  const snx = -sty;
  const sny = stx;

  // Determine which 2D normal direction points toward athlete's anterior (+z) in side views
  const antProjX = 10 * sinYaw;
  const antSign = antProjX * snx >= 0 ? 1 : -1;

  const corShoulder = gender === 'female' ? 17.5 : 21.0;
  const corChest = gender === 'female' ? 15.2 : 18.4;
  const corWaist = gender === 'female' ? 10.8 : 13.4;
  const corHip = gender === 'female' ? 15.6 : 14.8;

  const sagChestAnt = gender === 'female' ? 10.6 : 11.4;
  const sagBackPost = gender === 'female' ? 7.4 : 8.6;
  const sagWaistAnt = gender === 'female' ? 7.0 : 8.2;
  const sagWaistPost = gender === 'female' ? 6.4 : 7.4;
  const sagHipAnt = gender === 'female' ? 7.8 : 8.4;
  const sagGlutePost = gender === 'female' ? 11.8 : 11.0;

  const halfPos = (cor: number, sagAnt: number, sagPost: number): number =>
    cor * absCos + (antSign > 0 ? sagAnt : sagPost) * absSin;
  const halfNeg = (cor: number, sagAnt: number, sagPost: number): number =>
    cor * absCos + (antSign > 0 ? sagPost : sagAnt) * absSin;

  const spinePt = (tAlong: number, offsetNorm: number): [number, number] => [
    rig.neck.x + stx * (spineLen * tAlong) + snx * offsetNorm,
    rig.neck.y + sty * (spineLen * tAlong) + sny * offsetNorm,
  ];

  const shPos = halfPos(corShoulder, sagChestAnt * 0.9, sagBackPost * 0.95);
  const shNeg = halfNeg(corShoulder, sagChestAnt * 0.9, sagBackPost * 0.95);
  const chPos = halfPos(corChest, sagChestAnt, sagBackPost);
  const chNeg = halfNeg(corChest, sagChestAnt, sagBackPost);
  const waPos = halfPos(corWaist, sagWaistAnt, sagWaistPost);
  const waNeg = halfNeg(corWaist, sagWaistAnt, sagWaistPost);
  const hiPos = halfPos(corHip, sagHipAnt, sagGlutePost);
  const hiNeg = halfNeg(corHip, sagHipAnt, sagGlutePost);

  const [nkPosX, nkPosY] = spinePt(0.02, 5.5 * gScale);
  const [nkNegX, nkNegY] = spinePt(0.02, -5.5 * gScale);
  const [shPosX, shPosY] = spinePt(0.14, shPos);
  const [shNegX, shNegY] = spinePt(0.14, -shNeg);
  const [chPosX, chPosY] = spinePt(0.42, chPos);
  const [chNegX, chNegY] = spinePt(0.42, -chNeg);
  const [waPosX, waPosY] = spinePt(0.74, waPos);
  const [waNegX, waNegY] = spinePt(0.74, -waNeg);
  const [hiPosX, hiPosY] = spinePt(1.02, hiPos);
  const [hiNegX, hiNegY] = spinePt(1.02, -hiNeg);
  const [pelBotX, pelBotY] = spinePt(1.16, 0);

  const torsoZ = (rig.thorax.z + rig.pelvis.z) / 2;

  const torsoShellD = [
    `M ${f1(nkPosX)} ${f1(nkPosY)}`,
    `Q ${f1((nkPosX + shPosX) / 2)} ${f1((nkPosY + shPosY) / 2 - 1)} ${f1(shPosX)} ${f1(shPosY)}`,
    `C ${f1(chPosX)} ${f1(chPosY)} ${f1(waPosX)} ${f1(waPosY)} ${f1(waPosX)} ${f1(waPosY)}`,
    `Q ${f1(hiPosX)} ${f1(hiPosY)} ${f1(pelBotX)} ${f1(pelBotY)}`,
    `Q ${f1(hiNegX)} ${f1(hiNegY)} ${f1(waNegX)} ${f1(waNegY)}`,
    `C ${f1(waNegX)} ${f1(waNegY)} ${f1(chNegX)} ${f1(chNegY)} ${f1(shNegX)} ${f1(shNegY)}`,
    `Q ${f1((nkNegX + shNegX) / 2)} ${f1((nkNegY + shNegY) / 2 - 1)} ${f1(nkNegX)} ${f1(nkNegY)}`,
    'Z',
  ].join(' ');

  const cardioActive = primarySet.has('cardio_system') || secondarySet.has('cardio_system');

  layers.push({
    key: 'torso-shell',
    zOrder: torsoZ,
    d: torsoShellD,
    fill: bodyFill,
    stroke: cardioActive ? primaryColor : outlineColor,
    strokeWidth: cardioActive ? 1.8 : 1.35,
  });

  // Anterior Pectoral & Abdominal plates (visible in Front, 3/4, and anterior edge of Side)
  if (cosYaw > -0.25) {
    const chestTone = muscleColor(['chest_upper', 'chest_mid'], bodyShadeFill);
    const absTone = muscleColor(['abs', 'obliques', 'hip_flexors'], bodyShadeFill);

    if (absCos >= 0.45) {
      // Bilateral left & right pectoral plates
      const [stTopX, stTopY] = spinePt(0.16, 0);
      const [stBotX, stBotY] = spinePt(0.45, 0);
      const [pecL1X, pecL1Y] = spinePt(0.17, shPos * 0.88);
      const [pecL2X, pecL2Y] = spinePt(0.44, chPos * 0.88);
      const [pecR1X, pecR1Y] = spinePt(0.17, -shNeg * 0.88);
      const [pecR2X, pecR2Y] = spinePt(0.44, -chNeg * 0.88);

      layers.push({
        key: 'pecs-bilateral',
        zOrder: torsoZ + 0.2,
        d: `M ${f1(stTopX)} ${f1(stTopY)} L ${f1(pecL1X)} ${f1(pecL1Y)} Q ${f1(pecL2X)} ${f1(pecL2Y)} ${f1(stBotX)} ${f1(stBotY)} Z M ${f1(stTopX)} ${f1(stTopY)} L ${f1(pecR1X)} ${f1(pecR1Y)} Q ${f1(pecR2X)} ${f1(pecR2Y)} ${f1(stBotX)} ${f1(stBotY)} Z`,
        fill: chestTone.fill,
        fillOpacity: chestTone.fill === bodyShadeFill ? 0.55 : chestTone.opacity,
        stroke: outlineColor,
        strokeWidth: 0.9,
      });

      // Sculpted abdominal core block + 6-pack linea alba intersections
      const [ab1X, ab1Y] = spinePt(0.48, waPos * 0.56);
      const [ab2X, ab2Y] = spinePt(0.92, waPos * 0.48);
      const [ab3X, ab3Y] = spinePt(0.92, -waNeg * 0.48);
      const [ab4X, ab4Y] = spinePt(0.48, -waNeg * 0.56);
      const [laTopX, laTopY] = spinePt(0.48, 0);
      const [laBotX, laBotY] = spinePt(0.92, 0);
      const [r1LX, r1LY] = spinePt(0.62, waPos * 0.52);
      const [r1RX, r1RY] = spinePt(0.62, -waNeg * 0.52);
      const [r2LX, r2LY] = spinePt(0.76, waPos * 0.5);
      const [r2RX, r2RY] = spinePt(0.76, -waNeg * 0.5);

      layers.push({
        key: 'abs-plate',
        zOrder: torsoZ + 0.22,
        d: `M ${f1(ab1X)} ${f1(ab1Y)} L ${f1(ab2X)} ${f1(ab2Y)} L ${f1(ab3X)} ${f1(ab3Y)} L ${f1(ab4X)} ${f1(ab4Y)} Z`,
        fill: absTone.fill,
        fillOpacity: absTone.fill === bodyShadeFill ? 0.48 : absTone.opacity,
        stroke: outlineColor,
        strokeWidth: 0.85,
      });

      layers.push({
        key: 'abs-lines',
        zOrder: torsoZ + 0.24,
        d: `M ${f1(laTopX)} ${f1(laTopY)} L ${f1(laBotX)} ${f1(laBotY)} M ${f1(r1LX)} ${f1(r1LY)} L ${f1(r1RX)} ${f1(r1RY)} M ${f1(r2LX)} ${f1(r2LY)} L ${f1(r2RX)} ${f1(r2RY)}`,
        fill: 'none',
        stroke: outlineColor,
        strokeWidth: 0.75,
      });
    } else {
      // Side profile anterior chest + abs contour
      const sideEdge = antSign > 0 ? 1 : -1;
      const wSh = sideEdge > 0 ? shPos : shNeg;
      const wCh = sideEdge > 0 ? chPos : chNeg;
      const wWa = sideEdge > 0 ? waPos : waNeg;
      const [p1x, p1y] = spinePt(0.15, sideEdge * wSh * 0.35);
      const [p2x, p2y] = spinePt(0.16, sideEdge * wSh * 0.95);
      const [p3x, p3y] = spinePt(0.45, sideEdge * wCh * 0.98);
      const [p4x, p4y] = spinePt(0.45, sideEdge * wCh * 0.3);

      layers.push({
        key: 'pecs-side',
        zOrder: torsoZ + 0.2,
        d: `M ${f1(p1x)} ${f1(p1y)} L ${f1(p2x)} ${f1(p2y)} Q ${f1(p3x)} ${f1(p3y)} ${f1(p4x)} ${f1(p4y)} Z`,
        fill: chestTone.fill,
        fillOpacity: chestTone.fill === bodyShadeFill ? 0.5 : chestTone.opacity,
        stroke: outlineColor,
        strokeWidth: 0.8,
      });

      const [a1x, a1y] = spinePt(0.48, sideEdge * wWa * 0.35);
      const [a2x, a2y] = spinePt(0.5, sideEdge * wWa * 0.95);
      const [a3x, a3y] = spinePt(0.92, sideEdge * wWa * 0.92);
      const [a4x, a4y] = spinePt(0.92, sideEdge * wWa * 0.35);

      layers.push({
        key: 'abs-side',
        zOrder: torsoZ + 0.21,
        d: `M ${f1(a1x)} ${f1(a1y)} L ${f1(a2x)} ${f1(a2y)} L ${f1(a3x)} ${f1(a3y)} L ${f1(a4x)} ${f1(a4y)} Z`,
        fill: absTone.fill,
        fillOpacity: absTone.fill === bodyShadeFill ? 0.45 : absTone.opacity,
        stroke: outlineColor,
        strokeWidth: 0.8,
      });
    }
  }

  // Posterior Lats, Traps, Erectors & Glutes (visible in Back, Rear 3/4, and posterior edge of Side)
  if (cosYaw < 0.45) {
    const backTone = muscleColor(['lats', 'mid_back', 'traps', 'lower_back'], bodyShadeFill);
    const gluteTone = muscleColor(['glutes'], bodyShadeFill);

    if (cosYaw <= -0.35) {
      // Full Posterior V-taper Lats + Traps
      const [bTopX, bTopY] = spinePt(0.1, 0);
      const [bMidX, bMidY] = spinePt(0.72, 0);
      const [bL1X, bL1Y] = spinePt(0.16, shPos * 0.9);
      const [bL2X, bL2Y] = spinePt(0.5, chPos * 0.94);
      const [bR1X, bR1Y] = spinePt(0.16, -shNeg * 0.9);
      const [bR2X, bR2Y] = spinePt(0.5, -chNeg * 0.94);

      layers.push({
        key: 'back-lats-bilateral',
        zOrder: torsoZ + 0.25,
        d: `M ${f1(bTopX)} ${f1(bTopY)} L ${f1(bL1X)} ${f1(bL1Y)} Q ${f1(bL2X)} ${f1(bL2Y)} ${f1(bMidX)} ${f1(bMidY)} Q ${f1(bR2X)} ${f1(bR2Y)} ${f1(bR1X)} ${f1(bR1Y)} Z`,
        fill: backTone.fill,
        fillOpacity: backTone.fill === bodyShadeFill ? 0.58 : backTone.opacity,
        stroke: outlineColor,
        strokeWidth: 0.9,
      });

      // Bilateral Glutes
      const [gTopX, gTopY] = spinePt(0.84, 0);
      const [gBotX, gBotY] = spinePt(1.14, 0);
      const [gLX, gLY] = spinePt(0.98, hiPos * 0.96);
      const [gRX, gRY] = spinePt(0.98, -hiNeg * 0.96);

      layers.push({
        key: 'glutes-bilateral',
        zOrder: torsoZ + 0.26,
        d: `M ${f1(gTopX)} ${f1(gTopY)} Q ${f1(gLX)} ${f1(gLY)} ${f1(gBotX)} ${f1(gBotY)} Q ${f1(gRX)} ${f1(gRY)} ${f1(gTopX)} ${f1(gTopY)} Z`,
        fill: gluteTone.fill,
        fillOpacity: gluteTone.fill === bodyShadeFill ? 0.58 : gluteTone.opacity,
        stroke: outlineColor,
        strokeWidth: 0.9,
      });
    } else {
      // Side profile posterior Back + Glute curve
      const postEdge = antSign > 0 ? -1 : 1;
      const wChP = postEdge > 0 ? chPos : chNeg;
      const wHiP = postEdge > 0 ? hiPos : hiNeg;

      const [bk1x, bk1y] = spinePt(0.14, postEdge * wChP * 0.25);
      const [bk2x, bk2y] = spinePt(0.28, postEdge * wChP * 0.95);
      const [bk3x, bk3y] = spinePt(0.75, postEdge * wChP * 0.78);
      const [bk4x, bk4y] = spinePt(0.75, postEdge * wChP * 0.2);

      layers.push({
        key: 'back-side',
        zOrder: torsoZ + 0.19,
        d: `M ${f1(bk1x)} ${f1(bk1y)} Q ${f1(bk2x)} ${f1(bk2y)} ${f1(bk3x)} ${f1(bk3y)} L ${f1(bk4x)} ${f1(bk4y)} Z`,
        fill: backTone.fill,
        fillOpacity: backTone.fill === bodyShadeFill ? 0.5 : backTone.opacity,
        stroke: outlineColor,
        strokeWidth: 0.8,
      });

      const [gl1x, gl1y] = spinePt(0.82, postEdge * wHiP * 0.2);
      const [gl2x, gl2y] = spinePt(0.98, postEdge * wHiP * 1.05);
      const [gl3x, gl3y] = spinePt(1.14, 0);

      layers.push({
        key: 'glute-side',
        zOrder: torsoZ + 0.2,
        d: `M ${f1(gl1x)} ${f1(gl1y)} Q ${f1(gl2x)} ${f1(gl2y)} ${f1(gl3x)} ${f1(gl3y)} Z`,
        fill: gluteTone.fill,
        fillOpacity: gluteTone.fill === bodyShadeFill ? 0.55 : gluteTone.opacity,
        stroke: outlineColor,
        strokeWidth: 0.85,
      });
    }
  }

  // ---- NECK & SCULPTED HEAD ----
  layers.push({
    key: 'neck',
    zOrder: rig.neck.z + 0.1,
    d: buildFusiformLimbPath(rig.head, rig.neck, {
      startPos: 4.8 * gScale,
      peakPos: 5.4 * gScale,
      endPos: 6.2 * gScale,
      startNeg: 4.8 * gScale,
      peakNeg: 5.4 * gScale,
      endNeg: 6.2 * gScale,
      peakT: 0.5,
    }),
    fill: muscleColor(['traps'], bodyFill).fill,
    fillOpacity: muscleColor(['traps'], bodyFill).opacity,
    stroke: outlineColor,
    strokeWidth: 1.15,
  });

  const headAxisDx = rig.head.x - rig.neck.x;
  const headAxisDy = rig.head.y - rig.neck.y;
  const hLen = Math.max(1, Math.hypot(headAxisDx, headAxisDy));
  const htx = headAxisDx / hLen;
  const hty = headAxisDy / hLen;
  const hnx = -hty;
  const hny = htx;
  const headRx = 9.4 * gScale;
  const headRy = 11.4 * gScale;
  const noseShift = sinYaw * 2.2 * antSign;

  const crownX = rig.head.x + htx * headRy;
  const crownY = rig.head.y + hty * headRy;
  const chinX = rig.head.x - htx * (headRy * 0.92) + hnx * (noseShift * 0.5);
  const chinY = rig.head.y - hty * (headRy * 0.92) + hny * (noseShift * 0.5);
  const sideAX = rig.head.x + hnx * (headRx + Math.max(0, noseShift));
  const sideAY = rig.head.y + hny * (headRx + Math.max(0, noseShift));
  const sideBX = rig.head.x - hnx * (headRx + Math.max(0, -noseShift));
  const sideBY = rig.head.y - hny * (headRx + Math.max(0, -noseShift));

  const headD = [
    `M ${f1(crownX)} ${f1(crownY)}`,
    `Q ${f1(crownX + hnx * headRx)} ${f1(crownY + hny * headRx)} ${f1(sideAX)} ${f1(sideAY)}`,
    `Q ${f1(chinX + hnx * (headRx * 0.62))} ${f1(chinY + hny * (headRx * 0.62))} ${f1(chinX)} ${f1(chinY)}`,
    `Q ${f1(chinX - hnx * (headRx * 0.62))} ${f1(chinY - hny * (headRx * 0.62))} ${f1(sideBX)} ${f1(sideBY)}`,
    `Q ${f1(crownX - hnx * headRx)} ${f1(crownY - hny * headRx)} ${f1(crownX)} ${f1(crownY)}`,
    'Z',
  ].join(' ');

  layers.push({
    key: 'head',
    zOrder: rig.head.z + 0.4,
    d: headD,
    fill: bodyFill,
    stroke: outlineColor,
    strokeWidth: 1.4,
  });

  // Subtle cranial hairline / brow orientation cue on head
  if (cosYaw >= 0) {
    const browX = rig.head.x + htx * (headRy * 0.18) + hnx * (noseShift * 0.9);
    const browY = rig.head.y + hty * (headRy * 0.18) + hny * (noseShift * 0.9);
    const bw = headRx * 0.55 * Math.max(0.35, absCos);
    layers.push({
      key: 'head-brow',
      zOrder: rig.head.z + 0.45,
      d: `M ${f1(browX - hnx * bw)} ${f1(browY - hny * bw)} Q ${f1(browX + htx * 1.5)} ${f1(browY + hty * 1.5)} ${f1(browX + hnx * bw)} ${f1(browY + hny * bw)}`,
      fill: 'none',
      stroke: outlineColor,
      strokeWidth: 1.0,
    });
  } else {
    // Occipital hairline curve when viewed from Posterior Back
    const occX = rig.head.x - htx * (headRy * 0.22);
    const occY = rig.head.y - hty * (headRy * 0.22);
    const ow = headRx * 0.72;
    layers.push({
      key: 'head-occiput',
      zOrder: rig.head.z + 0.45,
      d: `M ${f1(occX - hnx * ow)} ${f1(occY - hny * ow)} Q ${f1(occX + htx * 3)} ${f1(occY + hty * 3)} ${f1(occX + hnx * ow)} ${f1(occY + hny * ow)}`,
      fill: bodyShadeFill,
      stroke: outlineColor,
      strokeWidth: 0.9,
    });
  }

  // ---- ARMS (Deltoid Cap + Upper Arm Biceps/Triceps + Forearm + Hand, depth-sorted by z) ----
  const addArm = (
    sideKey: 'L' | 'R',
    shoulder: Point2D,
    elbow: Point2D,
    wrist: Point2D,
  ): void => {
    const meanZ = (shoulder.z + elbow.z + wrist.z) / 3;
    const baseFill = meanZ < -2 ? bodyShadeFill : bodyFill;

    const deltTone = muscleColor(['front_delts', 'side_delts', 'rear_delts'], baseFill);
    const upperArmTone = muscleColor(['biceps', 'triceps'], baseFill);
    const forearmTone = muscleColor(['forearms'], baseFill);

    // Upper Arm (Biceps & Triceps)
    layers.push({
      key: `upper-arm-${sideKey}`,
      zOrder: meanZ,
      d: buildFusiformLimbPath(shoulder, elbow, {
        startPos: 6.2 * gScale,
        peakPos: 6.8 * gScale,
        endPos: 4.5 * gScale,
        startNeg: 6.0 * gScale,
        peakNeg: 6.4 * gScale,
        endNeg: 4.4 * gScale,
        peakT: 0.46,
      }),
      fill: upperArmTone.fill,
      fillOpacity: upperArmTone.opacity,
      stroke: outlineColor,
      strokeWidth: 1.2,
    });

    // Rounded Deltoid Shoulder Cap
    const deltR = 6.9 * gScale;
    layers.push({
      key: `deltoid-${sideKey}`,
      zOrder: shoulder.z + 0.35,
      d: `M ${f1(shoulder.x - deltR)} ${f1(shoulder.y)} A ${f1(deltR)} ${f1(deltR)} 0 1 0 ${f1(shoulder.x + deltR)} ${f1(shoulder.y)} A ${f1(deltR)} ${f1(deltR)} 0 1 0 ${f1(shoulder.x - deltR)} ${f1(shoulder.y)} Z`,
      fill: deltTone.fill,
      fillOpacity: deltTone.opacity,
      stroke: outlineColor,
      strokeWidth: 1.15,
    });

    // Forearm
    layers.push({
      key: `forearm-${sideKey}`,
      zOrder: (elbow.z + wrist.z) / 2 + 0.15,
      d: buildFusiformLimbPath(elbow, wrist, {
        startPos: 4.8 * gScale,
        peakPos: 5.2 * gScale,
        endPos: 3.1 * gScale,
        startNeg: 4.6 * gScale,
        peakNeg: 4.8 * gScale,
        endNeg: 3.0 * gScale,
        peakT: 0.28,
      }),
      fill: forearmTone.fill,
      fillOpacity: forearmTone.opacity,
      stroke: outlineColor,
      strokeWidth: 1.15,
    });

    // Gripped Hand / Fist
    layers.push({
      key: `hand-${sideKey}`,
      zOrder: wrist.z + 0.3,
      d: buildHandPath(elbow, wrist, 3.9 * gScale),
      fill: baseFill,
      stroke: outlineColor,
      strokeWidth: 1.15,
    });
  };

  addArm('L', rig.shoulderL, rig.elbowL, rig.wristL);
  addArm('R', rig.shoulderR, rig.elbowR, rig.wristR);

  layers.sort((a, b) => a.zOrder - b.zOrder);
  return { layers, rig };
}
