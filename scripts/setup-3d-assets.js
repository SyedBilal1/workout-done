/**
 * scripts/setup-3d-assets.js
 *
 * Offline 3D Asset Provisioning & Rigged GLB Builder for WorkOut Done.
 * Produces:
 *   1. assets/textures/muscle_uv_mask.png  (1024x1024 RGBA anatomical UV mask + contour map)
 *   2. assets/models/male_humanoid.glb     (Binary glTF 2.0 rigged 20-bone organic SkinnedMesh + 2 BMI/Muscle blendshapes)
 *   3. assets/models/female_humanoid.glb   (Binary glTF 2.0 rigged 20-bone organic SkinnedMesh + 2 BMI/Muscle blendshapes)
 *
 * Optional flag `--verify-khronos` checks public Khronos glTF-Sample-Assets reachability,
 * while always ensuring local Mixamo/Khronos-compatible 20-bone anatomical rigs are bundled
 * for 100% offline execution across Android, iOS, and Web.
 */

const fs = require('fs');
const path = require('path');
const https = require('https');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '..');
const MODELS_DIR = path.join(ROOT, 'assets', 'models');
const TEXTURES_DIR = path.join(ROOT, 'assets', 'textures');

// Standard 20-bone Mixamo/Khronos humanoid skeleton order
const BONE_NAMES = [
  'hips',           // 0
  'spine',          // 1
  'spine1',         // 2
  'spine2',         // 3
  'neck',           // 4
  'head',           // 5
  'leftShoulder',   // 6
  'leftArm',        // 7
  'leftForeArm',    // 8
  'leftHand',       // 9
  'rightShoulder',  // 10
  'rightArm',       // 11
  'rightForeArm',   // 12
  'rightHand',      // 13
  'leftUpLeg',      // 14
  'leftLeg',        // 15
  'leftFoot',       // 16
  'rightUpLeg',     // 17
  'rightLeg',       // 18
  'rightFoot',      // 19
];

const BONE_PARENTS = [
  -1, // hips
  0,  // spine -> hips
  1,  // spine1 -> spine
  2,  // spine2 -> spine1
  3,  // neck -> spine2
  4,  // head -> neck
  3,  // leftShoulder -> spine2
  6,  // leftArm -> leftShoulder
  7,  // leftForeArm -> leftArm
  8,  // leftHand -> leftForeArm
  3,  // rightShoulder -> spine2
  10, // rightArm -> rightShoulder
  11, // rightForeArm -> rightArm
  12, // rightHand -> rightForeArm
  0,  // leftUpLeg -> hips
  14, // leftLeg -> leftUpLeg
  15, // leftFoot -> leftLeg
  0,  // rightUpLeg -> hips
  17, // rightLeg -> rightUpLeg
  18, // rightFoot -> rightLeg
];

/**
 * Muscle region integer IDs encoded into R channel (id * 12):
 *  0 = Neutral Skin / Face / Hands / Knees
 *  1 = rectusAbdominis
 *  2 = obliques
 *  3 = hipFlexors
 *  4 = pectorals
 *  5 = anteriorDeltoids
 *  6 = lateralDeltoids
 *  7 = posteriorDeltoids
 *  8 = biceps
 *  9 = triceps
 * 10 = forearms
 * 11 = upperTraps
 * 12 = latissimusDorsi
 * 13 = erectorSpinae
 * 14 = glutes
 * 15 = quadriceps
 * 16 = hamstrings
 * 17 = calves
 * 18 = Compression Shorts (#0F172A)
 * 19 = Hair / Athletic Footwear (#1E293B)
 */

function clamp(v, lo, hi) {
  return Math.min(hi, Math.max(lo, v));
}

function smoothstep(e0, e1, x) {
  const t = clamp((x - e0) / (e1 - e0 || 1e-6), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Evaluates the anatomical UV mask at normalized coordinates (u, v) in [0..1].
 * Note: PNG row y=0 is top (v=1 in OpenGL flipY=true or v=0 in flipY=false).
 * We use flipY=false convention (v = y / height) consistently in GLTF & DataTexture.
 */
function evaluateMuscleUvPixel(u, v) {
  let regionId = 0;
  let belly = 0.0;
  let contour = 0.72;

  // Subtle longitudinal muscle-fiber striation
  const striation = 0.5 + 0.5 * Math.sin(u * Math.PI * 64);

  // ---------------- ISLAND 0: TORSO + PELVIS + NECK + HEAD (v in [0.00, 0.50]) ----------------
  if (v < 0.50) {
    const tv = v / 0.50; // 0 = pelvic base, 1 = crown of head
    // Azimuth around torso: u=0.5 is anterior midline (+Z), u=0 or 1 is posterior spine (-Z)
    const distFront = Math.abs(u - 0.5) * 2.0; // 0 at front center, 1 at back spine
    const distBack = 1.0 - distFront;         // 1 at back spine, 0 at front center

    if (tv < 0.19) {
      // Compression shorts waistband & pelvic wrap
      regionId = 18;
      belly = 0.0;
      contour = tv > 0.165 ? 0.35 : 0.55; // Waistband seam highlight
    } else if (tv < 0.70) {
      // Abdominal, Oblique, Pectoral, Lat, Erector, Upper Trap region
      const torsoFrac = (tv - 0.19) / 0.51; // 0 = waist above shorts, 1 = clavicles/traps

      if (torsoFrac < 0.56 && distFront < 0.23) {
        // Rectus Abdominis (Six-Pack 4 rows x 2 columns sculpted pads)
        const lineaAlba = smoothstep(0.014, 0.038, distFront);
        const rowPhase = Math.abs(Math.sin((torsoFrac / 0.56) * Math.PI * 3.2));
        const lateralFade = 1.0 - smoothstep(0.16, 0.23, distFront);
        const b = lineaAlba * (0.35 + 0.65 * rowPhase) * lateralFade;
        regionId = 1;
        belly = clamp(b, 0.15, 1.0);
        contour = 0.44 + 0.48 * b + 0.06 * striation;
      } else if (torsoFrac < 0.58 && distFront >= 0.23 && distFront < 0.52) {
        // External & Internal Obliques + Serratus digitations
        const obCenter = 1.0 - Math.abs(distFront - 0.37) / 0.15;
        const diag = 0.5 + 0.5 * Math.sin((torsoFrac * 18 + distFront * 14) * Math.PI);
        regionId = 2;
        belly = clamp(obCenter * (0.65 + 0.35 * diag), 0.15, 0.95);
        contour = 0.48 + 0.40 * belly;
      } else if (torsoFrac >= 0.56 && torsoFrac < 0.90 && distFront < 0.40) {
        // Pectoralis Major (Clavicular & Sternal heads)
        const sternalGap = smoothstep(0.016, 0.05, distFront);
        const pecV = 1.0 - Math.abs((torsoFrac - 0.73) / 0.17);
        const pecU = 1.0 - smoothstep(0.26, 0.40, distFront);
        const b = sternalGap * clamp(pecV, 0, 1) * pecU;
        regionId = 4;
        belly = clamp(b, 0.18, 1.0);
        contour = 0.50 + 0.44 * b + 0.04 * striation;
      } else if (torsoFrac >= 0.80 && distBack > 0.25) {
        // Upper & Middle Trapezius
        const trapB = smoothstep(0.25, 0.65, distBack) * (1.0 - smoothstep(0.92, 1.0, torsoFrac) * 0.3);
        regionId = 11;
        belly = clamp(trapB, 0.2, 0.96);
        contour = 0.52 + 0.38 * trapB;
      } else if (torsoFrac < 0.68 && distBack > 0.76) {
        // Erector Spinae paraspinal columns flanking vertebral sulcus
        const spineGroove = smoothstep(0.95, 0.89, distBack);
        const b = spineGroove * smoothstep(0.76, 0.84, distBack);
        regionId = 13;
        belly = clamp(b, 0.2, 0.95);
        contour = 0.42 + 0.46 * b;
      } else if (torsoFrac >= 0.22 && torsoFrac < 0.82 && distBack >= 0.44) {
        // Latissimus Dorsi V-Taper wings
        const latV = 1.0 - Math.abs((torsoFrac - 0.54) / 0.30);
        const latU = 1.0 - Math.abs((distBack - 0.66) / 0.24);
        const b = clamp(latV, 0, 1) * clamp(latU, 0, 1);
        regionId = 12;
        belly = clamp(0.25 + 0.75 * b, 0.2, 1.0);
        contour = 0.48 + 0.42 * b + 0.05 * striation;
      } else {
        regionId = 0;
        contour = 0.68;
      }
    } else if (tv < 0.80) {
      // Neck (Sternocleidomastoid subtle contour)
      regionId = 0;
      contour = 0.66 + 0.12 * Math.cos(distFront * Math.PI * 2);
    } else {
      // Head & Sculpted Hair Cap
      const headFrac = (tv - 0.80) / 0.20;
      if (headFrac > 0.56 || (headFrac > 0.26 && distBack > 0.46)) {
        regionId = 19; // Athletic sculpted hair cap
        contour = 0.40 + 0.15 * striation;
      } else {
        regionId = 0;
        contour = 0.74 - 0.08 * Math.abs(headFrac - 0.35);
      }
    }
  }
  // ---------------- ISLAND 1: UPPER LIMB (v in [0.50, 0.75]) ----------------
  else if (v < 0.75) {
    const av = (v - 0.50) / 0.25; // 0 = shoulder cap, 1 = fingertips
    const distFront = Math.abs(u - 0.5) * 2.0; // 0 = anterior (+Z), 0.5 = lateral, 1 = posterior (-Z)

    if (av < 0.24) {
      // 3-Head Deltoid Cap
      const capFade = 1.0 - smoothstep(0.18, 0.24, av);
      if (distFront < 0.34) {
        regionId = 5; // anteriorDeltoids
        belly = clamp((1.0 - distFront / 0.34) * 0.75 + 0.25, 0.2, 1.0) * (0.4 + 0.6 * capFade);
      } else if (distFront < 0.68) {
        regionId = 6; // lateralDeltoids
        belly = clamp(1.0 - Math.abs(distFront - 0.51) / 0.18, 0.25, 1.0) * (0.4 + 0.6 * capFade);
      } else {
        regionId = 7; // posteriorDeltoids
        belly = clamp((distFront - 0.66) / 0.34 * 0.75 + 0.25, 0.2, 1.0) * (0.4 + 0.6 * capFade);
      }
      contour = 0.50 + 0.42 * belly + 0.05 * striation;
    } else if (av < 0.54) {
      // Upper Arm: Biceps (anterior) & Triceps (posterior horseshoe)
      const armMid = Math.sin(((av - 0.24) / 0.30) * Math.PI);
      if (distFront < 0.46) {
        regionId = 8; // biceps
        const b = (1.0 - smoothstep(0.28, 0.46, distFront)) * (0.3 + 0.7 * armMid);
        belly = clamp(b, 0.2, 1.0);
        contour = 0.48 + 0.46 * belly + 0.04 * striation;
      } else {
        regionId = 9; // triceps
        const b = smoothstep(0.46, 0.64, distFront) * (0.3 + 0.7 * armMid);
        belly = clamp(b, 0.2, 1.0);
        contour = 0.46 + 0.46 * belly + 0.05 * striation;
      }
    } else if (av < 0.84) {
      // Forearm Flexors / Extensors / Brachioradialis
      const foreFade = 1.0 - smoothstep(0.54, 0.84, av) * 0.55;
      regionId = 10; // forearms
      belly = clamp(foreFade * (0.65 + 0.35 * Math.sin(distFront * Math.PI * 2)), 0.2, 0.95);
      contour = 0.52 + 0.38 * belly + 0.05 * striation;
    } else {
      // Wrist & Sculpted Hand
      regionId = 0;
      contour = 0.72;
    }
  }
  // ---------------- ISLAND 2: LOWER LIMB (v in [0.75, 1.00]) ----------------
  else {
    const lv = (v - 0.75) / 0.25; // 0 = gluteal/hip root, 1 = athletic shoe/toes
    const distFront = Math.abs(u - 0.5) * 2.0; // 0 = anterior (+Z), 1 = posterior (-Z)

    if (lv < 0.17) {
      // Upper Pelvic/Hip Zone: Glutes (posterior), Hip Flexors (anterior crease), Shorts hem
      if (distFront > 0.52) {
        regionId = 14; // glutes
        belly = clamp(smoothstep(0.52, 0.78, distFront) * Math.sin((lv / 0.17) * Math.PI * 0.85 + 0.2), 0.25, 1.0);
        contour = 0.48 + 0.44 * belly;
      } else if (lv < 0.10 && distFront < 0.34) {
        regionId = 3; // hipFlexors (iliopsoas/tensor fasciae latae upper tie-in)
        belly = clamp((1.0 - distFront / 0.34) * 0.85, 0.25, 0.95);
        contour = 0.52 + 0.38 * belly;
      } else {
        regionId = 18; // Compression short upper thigh hem
        contour = lv > 0.15 ? 0.36 : 0.54;
      }
    } else if (lv < 0.24) {
      // Compression short lower thigh hem
      regionId = 18;
      contour = lv > 0.22 ? 0.35 : 0.54;
    } else if (lv < 0.54) {
      // Mid & Distal Thigh: Quadriceps (anterior/lateral) & Hamstrings (posterior)
      const thighMid = Math.sin(((lv - 0.24) / 0.30) * Math.PI);
      if (distFront < 0.56) {
        regionId = 15; // quadriceps (rectus femoris + vastus lateralis + VMO)
        const sweep = 0.65 + 0.35 * Math.cos(distFront * Math.PI * 2.5);
        belly = clamp((1.0 - smoothstep(0.42, 0.56, distFront)) * (0.32 + 0.68 * thighMid) * sweep, 0.22, 1.0);
        contour = 0.48 + 0.46 * belly + 0.05 * striation;
      } else {
        regionId = 16; // hamstrings
        belly = clamp(smoothstep(0.56, 0.72, distFront) * (0.3 + 0.7 * thighMid), 0.22, 1.0);
        contour = 0.46 + 0.44 * belly + 0.05 * striation;
      }
    } else if (lv < 0.61) {
      // Patella & Popliteal Knee Transition
      regionId = 0;
      contour = 0.64 + 0.12 * (1.0 - distFront);
    } else if (lv < 0.88) {
      // Lower Leg: Gastrocnemius & Soleus (Calves)
      const calfFrac = (lv - 0.61) / 0.27;
      if (distFront > 0.30) {
        regionId = 17; // calves
        const gastrocPeak = calfFrac < 0.58 ? Math.sin((calfFrac / 0.58) * Math.PI) : 0.35 * (1.0 - (calfFrac - 0.58) / 0.42);
        const twoHeads = 0.78 + 0.22 * Math.sin(distFront * Math.PI * 3);
        belly = clamp(smoothstep(0.30, 0.48, distFront) * (0.28 + 0.72 * gastrocPeak) * twoHeads, 0.2, 1.0);
        contour = 0.46 + 0.46 * belly + 0.05 * striation;
      } else {
        // Anterior shin / tibialis
        regionId = 17;
        belly = 0.28 * (1.0 - calfFrac * 0.5);
        contour = 0.62 + 0.15 * striation;
      }
    } else {
      // Ankle & Sculpted Athletic Shoe / Foot
      regionId = lv > 0.91 ? 19 : 0;
      contour = lv > 0.91 ? 0.38 : 0.68;
    }
  }

  return [
    Math.round(clamp(regionId * 12, 0, 255)),
    Math.round(clamp(belly * 255, 0, 255)),
    Math.round(clamp(contour * 255, 0, 255)),
    255,
  ];
}

async function generateMuscleUvMaskPng(outPath) {
  const width = 1024;
  const height = 1024;
  const rgba = Buffer.alloc(width * height * 4);

  for (let y = 0; y < height; y++) {
    const v = (y + 0.5) / height;
    for (let x = 0; x < width; x++) {
      const u = (x + 0.5) / width;
      const [r, g, b, a] = evaluateMuscleUvPixel(u, v);
      const idx = (y * width + x) * 4;
      rgba[idx] = r;
      rgba[idx + 1] = g;
      rgba[idx + 2] = b;
      rgba[idx + 3] = a;
    }
  }

  await sharp(rgba, { raw: { width, height, channels: 4 } })
    .png({ compressionLevel: 9 })
    .toFile(outPath);
}

/**
 * Computes exact rest-pose bone local translations & world bind positions
 * matching getSkeletonDimensions(gender) in src/utils/biomechanicsEngine.ts.
 */
function getRigBoneSpec(gender) {
  const isFemale = gender === 'female';
  const d = {
    shoulderHalfSpan: isFemale ? 0.182 : 0.215,
    hipHalfSpan: isFemale ? 0.112 : 0.104,
    pelvisToLumbar: 0.10,
    lumbarToThoracic: 0.17,
    thoracicToNeck: 0.24,
    thoracicToClavicleY: 0.20,
    clavicleOffsetX: 0.04,
    neckToHead: 0.09,
    upperArmLen: 0.30,
    forearmLen: 0.26,
    thighLen: 0.43,
    shinLen: 0.41,
    ankleHeight: 0.08,
  };

  const localTranslations = [
    [0, 0, 0],                                          // 0 hips
    [0, d.pelvisToLumbar, 0],                           // 1 spine
    [0, d.lumbarToThoracic * 0.53, 0],                  // 2 spine1 (0.09)
    [0, d.lumbarToThoracic * 0.47, 0],                  // 3 spine2 (0.08 -> total 0.17)
    [0, d.thoracicToNeck, 0],                           // 4 neck
    [0, d.neckToHead, 0],                               // 5 head
    [d.clavicleOffsetX, d.thoracicToClavicleY, 0.01],   // 6 leftShoulder
    [d.shoulderHalfSpan - d.clavicleOffsetX, 0, -0.01], // 7 leftArm
    [0, -d.upperArmLen, 0],                             // 8 leftForeArm
    [0, -d.forearmLen, 0],                              // 9 leftHand
    [-d.clavicleOffsetX, d.thoracicToClavicleY, 0.01],  // 10 rightShoulder
    [-(d.shoulderHalfSpan - d.clavicleOffsetX), 0, -0.01], // 11 rightArm
    [0, -d.upperArmLen, 0],                             // 12 rightForeArm
    [0, -d.forearmLen, 0],                              // 13 rightHand
    [d.hipHalfSpan, -0.02, 0],                          // 14 leftUpLeg
    [0, -d.thighLen, 0],                                // 15 leftLeg
    [0, -d.shinLen, 0],                                 // 16 leftFoot
    [-d.hipHalfSpan, -0.02, 0],                         // 17 rightUpLeg
    [0, -d.thighLen, 0],                                // 18 rightLeg
    [0, -d.shinLen, 0],                                 // 19 rightFoot
  ];

  const worldPos = [];
  for (let i = 0; i < localTranslations.length; i++) {
    const p = BONE_PARENTS[i];
    const lt = localTranslations[i];
    if (p < 0) {
      worldPos.push([lt[0], lt[1], lt[2]]);
    } else {
      const pw = worldPos[p];
      worldPos.push([pw[0] + lt[0], pw[1] + lt[1], pw[2] + lt[2]]);
    }
  }

  return { d, localTranslations, worldPos };
}

function normalizeWeights(j0, w0, j1, w1, j2, w2, j3, w3) {
  const sum = w0 + w1 + w2 + w3 || 1;
  return {
    joints: [j0, j1, j2, j3],
    weights: [w0 / sum, w1 / sum, w2 / sum, w3 / sum],
  };
}

/**
 * Builds a continuous, welded, organic SkinnedMesh geometry for Male or Female
 * with smooth linear-blend bone weights + 2 blendshapes (muscleDefinition, bodyMassScale).
 */
function buildOrganicHumanoidGeometryData(gender) {
  const isFemale = gender === 'female';
  const { d, localTranslations, worldPos } = getRigBoneSpec(gender);

  const positions = [];
  const uvs = [];
  const joints = [];
  const weights = [];
  const morphMuscleDef = [];
  const morphBodyMass = [];
  const indices = [];

  function pushVertex(pos, uv, jw, mDefDelta, mMassDelta) {
    positions.push(pos[0], pos[1], pos[2]);
    uvs.push(uv[0], uv[1]);
    joints.push(jw.joints[0], jw.joints[1], jw.joints[2], jw.joints[3]);
    weights.push(jw.weights[0], jw.weights[1], jw.weights[2], jw.weights[3]);
    morphMuscleDef.push(mDefDelta[0], mDefDelta[1], mDefDelta[2]);
    morphBodyMass.push(mMassDelta[0], mMassDelta[1], mMassDelta[2]);
  }

  function stitchLoftGrid(baseVertexIndex, ringsCount, radialSegs) {
    const stride = radialSegs + 1;
    for (let r = 0; r < ringsCount - 1; r++) {
      for (let s = 0; s < radialSegs; s++) {
        const a = baseVertexIndex + r * stride + s;
        const b = a + 1;
        const c = a + stride;
        const e = c + 1;
        indices.push(a, c, b);
        indices.push(b, c, e);
      }
    }
  }

  // =========================================================================
  // 1. UNIFIED CONTINUOUS TORSO -> NECK -> SCULPTED HEAD LOFT
  // =========================================================================
  const torsoSegs = 40;
  const torsoYMin = -0.095;
  const torsoYMax = 0.805; // Crown of head above neck (0.51 + 0.09 + 0.205)
  const torsoRings = 54;
  const torsoBase = positions.length / 3;

  for (let r = 0; r < torsoRings; r++) {
    const frac = r / (torsoRings - 1);
    const y = torsoYMin + frac * (torsoYMax - torsoYMin);
    const vUv = clamp(frac * 0.49, 0.005, 0.495);

    // Smooth spinal bone weights along Y
    let jw;
    if (y < 0.05) {
      const t = smoothstep(-0.04, 0.05, y);
      jw = normalizeWeights(0, 1 - t * 0.4, 1, t * 0.4, 14, (1 - t) * 0.08, 17, (1 - t) * 0.08);
    } else if (y < 0.18) {
      const t = smoothstep(0.05, 0.18, y);
      jw = normalizeWeights(0, (1 - t) * 0.55, 1, 0.45 + 0.35 * (1 - Math.abs(t - 0.5)), 2, t * 0.55, 0, 0);
    } else if (y < 0.30) {
      const t = smoothstep(0.18, 0.30, y);
      jw = normalizeWeights(1, (1 - t) * 0.45, 2, 0.55, 3, t * 0.55, 0, 0);
    } else if (y < 0.49) {
      const t = smoothstep(0.30, 0.49, y);
      jw = normalizeWeights(2, (1 - t) * 0.35, 3, 0.65 + 0.25 * t, 4, t * 0.12, 0, 0);
    } else if (y < 0.59) {
      const t = smoothstep(0.49, 0.59, y);
      jw = normalizeWeights(3, (1 - t) * 0.45, 4, 0.55, 5, t * 0.45, 0, 0);
    } else {
      const t = smoothstep(0.59, 0.64, y);
      jw = normalizeWeights(4, 1 - t, 5, t, 0, 0, 0, 0);
    }

    for (let s = 0; s <= torsoSegs; s++) {
      const uFrac = s / torsoSegs;
      // theta = 0 at posterior (-Z), theta = PI at anterior (+Z) so u=0.5 is anterior center (+Z)
      const theta = (uFrac - 0.5) * Math.PI * 2.0;
      const sinT = Math.sin(theta); // +X left, -X right
      const cosT = Math.cos(theta); // +1 at anterior (+Z), -1 at posterior (-Z)

      let rx = 0.14;
      let rz = 0.10;
      let zCenter = 0.0;
      let muscleRelief = 0.0;
      let massFactor = 0.0;

      if (y < 0.505) {
        // Pelvis -> Waist -> Ribcage -> Chest -> Clavicular Slope
        const t = (y - torsoYMin) / (0.505 - torsoYMin); // 0..1
        const pelvisClose = smoothstep(0.0, 0.07, t);

        if (isFemale) {
          // Hourglass female athletic silhouette
          const hipCurve = Math.exp(-Math.pow((t - 0.16) / 0.14, 2)) * 0.030;
          const waistNip = Math.exp(-Math.pow((t - 0.38) / 0.13, 2)) * -0.022;
          const ribChest = Math.exp(-Math.pow((t - 0.72) / 0.18, 2)) * 0.024;
          const neckSlope = smoothstep(0.86, 1.0, t);
          rx = (0.142 + hipCurve + waistNip + ribChest) * (1 - neckSlope * 0.64) * pelvisClose;
          rz = (0.102 + hipCurve * 0.65 + waistNip * 0.45 + ribChest * 0.55) * (1 - neckSlope * 0.52) * pelvisClose;
        } else {
          // Athletic V-taper male silhouette
          const hipBase = Math.exp(-Math.pow((t - 0.15) / 0.14, 2)) * 0.014;
          const waistTaper = Math.exp(-Math.pow((t - 0.36) / 0.14, 2)) * -0.014;
          const latChestFlare = smoothstep(0.42, 0.78, t) * 0.044;
          const neckSlope = smoothstep(0.86, 1.0, t);
          rx = (0.148 + hipBase + waistTaper + latChestFlare) * (1 - neckSlope * 0.67) * pelvisClose;
          rz = (0.106 + waistTaper * 0.4 + latChestFlare * 0.38) * (1 - neckSlope * 0.54) * pelvisClose;
        }

        // Sculpted Gluteal Projection (posterior lower pelvis)
        if (t > 0.05 && t < 0.28 && cosT < -0.15) {
          const gluteBell = Math.sin(((t - 0.05) / 0.23) * Math.PI);
          const cleft = smoothstep(0.0, 0.28, Math.abs(sinT));
          const gluteProj = (isFemale ? 0.036 : 0.028) * gluteBell * cleft * Math.pow(-cosT, 1.3);
          rz += gluteProj;
          muscleRelief += gluteProj * 0.35;
        }

        // Sculpted Six-Pack Rectus Abdominis & Linea Alba (anterior mid-torso)
        if (t > 0.25 && t < 0.62 && cosT > 0.55) {
          const absRows = Math.max(0, Math.sin(((t - 0.25) / 0.37) * Math.PI * 3.0));
          const lineaAlba = smoothstep(0.03, 0.18, Math.abs(sinT)) * (1.0 - smoothstep(0.42, 0.62, Math.abs(sinT)));
          const absBump = (isFemale ? 0.005 : 0.009) * (0.35 + 0.65 * absRows) * lineaAlba * cosT;
          rz += absBump;
          muscleRelief += absBump * 0.95;
        }

        // Sculpted Pectorals / Female Bust Contour
        if (t > 0.60 && t < 0.86 && cosT > 0.25) {
          const pecBell = Math.sin(((t - 0.60) / 0.26) * Math.PI);
          const sternalCleft = smoothstep(0.04, 0.26, Math.abs(sinT)) * (1.0 - smoothstep(0.68, 0.92, Math.abs(sinT)));
          const pecProj = (isFemale ? 0.034 : 0.020) * pecBell * sternalCleft * Math.pow(cosT, 1.2);
          rz += pecProj;
          muscleRelief += pecProj * (isFemale ? 0.25 : 0.55);
        }

        // Sculpted Latissimus Dorsi & Paraspinal Groove
        if (t > 0.38 && t < 0.84 && cosT < 0.1) {
          const latWing = Math.sin(((t - 0.38) / 0.46) * Math.PI) * Math.pow(Math.abs(sinT), 1.4);
          rx += (isFemale ? 0.010 : 0.022) * latWing;
          if (cosT < -0.75) {
            const spineSulcus = (1.0 - smoothstep(0.0, 0.20, Math.abs(sinT))) * -0.009;
            rz += spineSulcus;
          }
          muscleRelief += 0.007 * latWing;
        }

        massFactor = Math.sin(clamp(t, 0.05, 0.92) * Math.PI) * 0.026;
      } else if (y < 0.595) {
        // Organic Cylindrical-Oval Neck
        const nt = (y - 0.505) / 0.09;
        const baseW = isFemale ? 0.052 : 0.060;
        rx = baseW * (1.0 - 0.08 * Math.sin(nt * Math.PI));
        rz = baseW * 1.04;
        zCenter = 0.008 * nt;
        massFactor = 0.004;
      } else {
        // Continuous Sculpted Cranium, Jawline, Cheekbones, Nose & Brow
        const ht = (y - 0.595) / (torsoYMax - 0.595); // 0 = chin/jaw base, 1 = crown
        const dome = Math.sin(clamp(ht, 0.02, 0.995) * Math.PI);
        const craniumScale = Math.pow(dome, 0.58);
        const headW = isFemale ? 0.074 : 0.078;
        const headD = isFemale ? 0.090 : 0.094;

        // Jaw taper at bottom + cranial vault above
        const jawTaper = ht < 0.35 ? 0.72 + 0.28 * (ht / 0.35) : 1.0;
        rx = headW * craniumScale * jawTaper;
        rz = headD * craniumScale * (ht < 0.30 ? 0.84 + 0.16 * (ht / 0.30) : 1.0);
        zCenter = 0.014 * Math.sin(ht * Math.PI * 0.85);

        // Nose bridge & chin anatomical facial profile on anterior midline (+Z)
        if (cosT > 0.72) {
          const midFace = Math.pow((cosT - 0.72) / 0.28, 1.6);
          const noseBridge = Math.exp(-Math.pow((ht - 0.44) / 0.09, 2)) * 0.015 * midFace;
          const browRidge = Math.exp(-Math.pow((ht - 0.58) / 0.05, 2)) * (isFemale ? 0.003 : 0.006) * midFace;
          const chinPoint = Math.exp(-Math.pow((ht - 0.12) / 0.07, 2)) * 0.008 * midFace;
          rz += noseBridge + browRidge + chinPoint;
        }
        // Subtle sculpted hair volume on upper/posterior cranium
        if (ht > 0.55 || (ht > 0.28 && cosT < -0.35)) {
          const hairLift = isFemale ? 0.009 : 0.005;
          rx += hairLift * dome;
          rz += hairLift * dome * (isFemale && cosT < -0.6 && ht < 0.55 ? 1.8 : 1.0);
        }
      }

      const px = sinT * rx;
      const pz = zCenter + cosT * rz;

      // Blend shoulder/clavicle weights near upper lateral torso so arms deform seamlessly
      let vertJw = jw;
      if (y > 0.38 && y < 0.51 && Math.abs(sinT) > 0.55) {
        const shBlend = smoothstep(0.55, 0.98, Math.abs(sinT)) * smoothstep(0.38, 0.47, y) * 0.38;
        const shBone = sinT >= 0 ? 6 : 10;
        vertJw = normalizeWeights(3, 1 - shBlend, shBone, shBlend, 2, 0.1, 0, 0);
      }

      const nxApprox = Math.abs(sinT) > 1e-4 ? sinT : 0;
      const nzApprox = Math.abs(cosT) > 1e-4 ? cosT : 0;

      pushVertex(
        [px, y, pz],
        [uFrac, vUv],
        vertJw,
        [nxApprox * muscleRelief, 0, nzApprox * muscleRelief],
        [nxApprox * massFactor, 0, nzApprox * massFactor],
      );
    }
  }
  stitchLoftGrid(torsoBase, torsoRings, torsoSegs);

  // =========================================================================
  // 2. CONTINUOUS SEAMLESS LEFT & RIGHT UPPER LIMBS (Shoulder -> Arm -> Hand)
  // =========================================================================
  const armSegs = 24;
  const armRings = 34;
  const totalArmLen = d.upperArmLen + d.forearmLen + 0.145; // 0.705m from shoulder root to fingertips

  for (const side of ['left', 'right']) {
    const isLeft = side === 'left';
    const signX = isLeft ? 1 : -1;
    const bClav = isLeft ? 6 : 10;
    const bArm = isLeft ? 7 : 11;
    const bFore = isLeft ? 8 : 12;
    const bHand = isLeft ? 9 : 13;

    const shoulderRoot = worldPos[bArm]; // [±shoulderHalfSpan, 0.47, 0.0]
    const armBase = positions.length / 3;

    for (let r = 0; r < armRings; r++) {
      const frac = r / (armRings - 1); // 0 = axillary/deltoid root inside torso, 1 = fingertips
      // Start 4.5cm medial/superior into shoulder cap so shoulder socket never gaps during overhead press!
      const distDown = -0.045 + frac * (totalArmLen + 0.045);
      const wy = shoulderRoot[1] - distDown;
      const medialTuck = distDown < 0 ? (-distDown / 0.045) * -0.032 * signX : 0;
      const wxCenter = shoulderRoot[0] + medialTuck;
      const wzCenter = shoulderRoot[2] + (frac > 0.82 ? 0.008 : 0);

      // Smooth linear-blend skinning across clavicle -> humerus -> forearm -> hand
      let jw;
      if (distDown < 0.03) {
        const t = smoothstep(-0.045, 0.03, distDown);
        jw = normalizeWeights(bClav, (1 - t) * 0.55, bArm, 0.45 + t * 0.55, 3, (1 - t) * 0.20, 0, 0);
      } else if (distDown < d.upperArmLen - 0.04) {
        jw = normalizeWeights(bArm, 1.0, 0, 0, 0, 0, 0, 0);
      } else if (distDown < d.upperArmLen + 0.04) {
        const t = smoothstep(d.upperArmLen - 0.04, d.upperArmLen + 0.04, distDown);
        jw = normalizeWeights(bArm, 1 - t, bFore, t, 0, 0, 0, 0);
      } else if (distDown < d.upperArmLen + d.forearmLen - 0.03) {
        jw = normalizeWeights(bFore, 1.0, 0, 0, 0, 0, 0, 0);
      } else if (distDown < d.upperArmLen + d.forearmLen + 0.03) {
        const t = smoothstep(
          d.upperArmLen + d.forearmLen - 0.03,
          d.upperArmLen + d.forearmLen + 0.03,
          distDown,
        );
        jw = normalizeWeights(bFore, 1 - t, bHand, t, 0, 0, 0, 0);
      } else {
        jw = normalizeWeights(bHand, 1.0, 0, 0, 0, 0, 0, 0);
      }

      const vUv = clamp(0.505 + frac * 0.24, 0.505, 0.745);
      const tipClose = 1.0 - smoothstep(0.93, 1.0, frac) * 0.88;
      const rootCapClose = smoothstep(0.0, 0.035, frac);

      for (let s = 0; s <= armSegs; s++) {
        const uFrac = s / armSegs;
        const theta = (uFrac - 0.5) * Math.PI * 2.0;
        const sinT = Math.sin(theta); // lateral/medial X
        const cosT = Math.cos(theta); // +1 anterior (+Z), -1 posterior (-Z)

        const scaleG = isFemale ? 0.84 : 1.0;
        let rx = 0.045 * scaleG;
        let rz = 0.045 * scaleG;
        let mRelief = 0.0;
        let mMass = 0.008;

        if (distDown < 0.11) {
          // Sculpted 3-Head Deltoid Cap
          const deltBell = Math.sin(clamp((distDown + 0.045) / 0.155, 0.08, 0.98) * Math.PI);
          rx = (0.046 + 0.024 * deltBell) * scaleG;
          rz = (0.048 + 0.022 * deltBell) * scaleG;
          mRelief = 0.009 * deltBell;
          mMass = 0.012 * deltBell;
        } else if (distDown < d.upperArmLen) {
          // Biceps Brachii (anterior) + Triceps Horseshoe (posterior)
          const uFracArm = (distDown - 0.11) / (d.upperArmLen - 0.11);
          const belly = Math.sin(uFracArm * Math.PI);
          const bicepPeak = cosT > 0 ? Math.pow(cosT, 1.5) * 0.014 * belly : 0;
          const tricepSweep = cosT < 0 ? Math.pow(-cosT, 1.3) * 0.013 * Math.sin(uFracArm * Math.PI * 0.9 + 0.2) : 0;
          rx = (0.044 + 0.008 * belly) * scaleG;
          rz = (0.045 + bicepPeak + tricepSweep) * scaleG;
          mRelief = (0.008 * belly + bicepPeak * 0.5) * scaleG;
          mMass = 0.011;
        } else if (distDown < d.upperArmLen + d.forearmLen) {
          // Proximal Brachioradialis/Flexor Belly tapering cleanly to oval Wrist
          const fFrac = (distDown - d.upperArmLen) / d.forearmLen;
          const taper = 1.0 - 0.36 * fFrac;
          const brachio = Math.sin(Math.min(1, fFrac * 1.6) * Math.PI) * 0.010;
          rx = (0.041 * taper + brachio * 0.75) * scaleG;
          rz = (0.039 * taper + brachio * 0.55) * scaleG;
          mRelief = 0.006 * brachio * 60 * scaleG;
          mMass = 0.006 * taper;
        } else {
          // Sculpted Anatomical Palm, Thumb Swell & Tapered Fingers
          const hFrac = (distDown - d.upperArmLen - d.forearmLen) / 0.145;
          const palmSwell = Math.sin(clamp(hFrac * 1.15, 0.1, 0.95) * Math.PI);
          rx = (0.038 * (0.75 + 0.30 * palmSwell)) * scaleG;
          rz = (0.017 * (1.0 - 0.35 * hFrac)) * scaleG;
          mMass = 0.002;
        }

        const scaleEnds = tipClose * (0.45 + 0.55 * rootCapClose);
        const px = wxCenter + sinT * rx * scaleEnds;
        const pz = wzCenter + cosT * rz * scaleEnds;

        pushVertex(
          [px, wy, pz],
          [uFrac, vUv],
          jw,
          [sinT * mRelief, 0, cosT * mRelief],
          [sinT * mMass, 0, cosT * mMass],
        );
      }
    }
    stitchLoftGrid(armBase, armRings, armSegs);
  }

  // =========================================================================
  // 3. CONTINUOUS SEAMLESS LEFT & RIGHT LOWER LIMBS (Hip -> Thigh -> Calf -> Foot)
  // =========================================================================
  const legSegs = 28;
  const legRings = 40;
  const legVerticalLen = d.thighLen + d.shinLen + d.ankleHeight; // 0.92m down to y=0 sole

  for (const side of ['left', 'right']) {
    const isLeft = side === 'left';
    const bHip = isLeft ? 14 : 17;
    const bKnee = isLeft ? 15 : 18;
    const bFoot = isLeft ? 16 : 19;

    const hipRoot = worldPos[bHip]; // [±hipHalfSpan, -0.02, 0]
    const legBase = positions.length / 3;

    for (let r = 0; r < legRings; r++) {
      const frac = r / (legRings - 1);
      // Start 5cm inside pelvic/gluteal fold so squats & leg raises deform without any hip gap!
      const distDown = -0.05 + frac * (legVerticalLen + 0.05);
      const wy = Math.max(-0.94, hipRoot[1] - distDown);

      // Smooth skinning weights across hips -> femur -> tibia -> foot
      let jw;
      if (distDown < 0.04) {
        const t = smoothstep(-0.05, 0.04, distDown);
        jw = normalizeWeights(0, (1 - t) * 0.52, bHip, 0.48 + t * 0.52, 0, 0, 0, 0);
      } else if (distDown < d.thighLen - 0.045) {
        jw = normalizeWeights(bHip, 1.0, 0, 0, 0, 0, 0, 0);
      } else if (distDown < d.thighLen + 0.045) {
        const t = smoothstep(d.thighLen - 0.045, d.thighLen + 0.045, distDown);
        jw = normalizeWeights(bHip, 1 - t, bKnee, t, 0, 0, 0, 0);
      } else if (distDown < d.thighLen + d.shinLen - 0.03) {
        jw = normalizeWeights(bKnee, 1.0, 0, 0, 0, 0, 0, 0);
      } else if (distDown < d.thighLen + d.shinLen + 0.025) {
        const t = smoothstep(
          d.thighLen + d.shinLen - 0.03,
          d.thighLen + d.shinLen + 0.025,
          distDown,
        );
        jw = normalizeWeights(bKnee, 1 - t, bFoot, t, 0, 0, 0, 0);
      } else {
        jw = normalizeWeights(bFoot, 1.0, 0, 0, 0, 0, 0, 0);
      }

      const vUv = clamp(0.755 + frac * 0.24, 0.755, 0.995);
      const soleClose = 1.0 - smoothstep(0.975, 1.0, frac) * 0.85;

      for (let s = 0; s <= legSegs; s++) {
        const uFrac = s / legSegs;
        const theta = (uFrac - 0.5) * Math.PI * 2.0;
        const sinT = Math.sin(theta);
        const cosT = Math.cos(theta); // +1 anterior (+Z), -1 posterior (-Z)

        let rx = 0.075;
        let rz = 0.078;
        let zShift = 0.0;
        let mRelief = 0.0;
        let mMass = 0.012;

        if (distDown < d.thighLen) {
          // Sculpted Gluteal-Femoral Tie-In, Quadriceps Sweep/VMO & Hamstrings
          const tFrac = clamp((distDown + 0.05) / (d.thighLen + 0.05), 0, 1);
          const taper = 1.0 - 0.34 * tFrac;
          const quadSweep = Math.sin(tFrac * Math.PI) * (isFemale ? 0.015 : 0.019);
          const gluteTie = tFrac < 0.24 && cosT < 0 ? Math.sin((1 - tFrac / 0.24) * Math.PI * 0.5) * -cosT * 0.020 : 0;
          const rectusFem = cosT > 0 ? Math.pow(cosT, 1.4) * quadSweep * 0.65 : 0;
          const hamBelly = cosT < 0 ? Math.pow(-cosT, 1.3) * Math.sin(tFrac * Math.PI) * 0.014 : 0;

          rx = (isFemale ? 0.084 : 0.082) * taper + quadSweep * 0.45;
          rz = (isFemale ? 0.086 : 0.084) * taper + rectusFem + hamBelly + gluteTie;
          mRelief = 0.010 * Math.sin(tFrac * Math.PI);
          mMass = 0.018 * taper;
        } else if (distDown < d.thighLen + 0.05) {
          // Anatomical Knee Joint & Patella
          rx = 0.054;
          rz = 0.056 + (cosT > 0.5 ? 0.005 * cosT : 0);
          mMass = 0.006;
        } else if (distDown < d.thighLen + d.shinLen) {
          // Gastrocnemius Medial/Lateral Diamond Heads & Soleus -> Achilles Tendon
          const sFrac = (distDown - d.thighLen - 0.05) / (d.shinLen - 0.05);
          const taper = 1.0 - 0.42 * sFrac;
          const gastrocBulb = sFrac < 0.58 ? Math.sin((sFrac / 0.58) * Math.PI) : 0.0;
          const calfBack = cosT < 0 ? Math.pow(-cosT, 1.25) * (isFemale ? 0.016 : 0.021) * gastrocBulb : 0;

          rx = 0.053 * taper + gastrocBulb * 0.008;
          rz = 0.054 * taper + calfBack;
          zShift = -0.005 * gastrocBulb;
          mRelief = calfBack * 0.45 + 0.004 * gastrocBulb;
          mMass = 0.009 * taper;
        } else {
          // Sculpted Athletic Foot & Forefoot Platform Resting Flush on Floor (y = -0.94 -> world y = 0.00)
          const fFrac = clamp((distDown - d.thighLen - d.shinLen) / d.ankleHeight, 0, 1);
          const archForward = smoothstep(0.15, 0.92, fFrac);
          rx = 0.044 + 0.008 * archForward;
          rz = 0.052 + 0.068 * archForward;
          zShift = 0.052 * archForward;
          mMass = 0.002;
        }

        const px = hipRoot[0] + sinT * rx * soleClose;
        const pz = hipRoot[2] + zShift + cosT * rz * soleClose;

        pushVertex(
          [px, wy, pz],
          [uFrac, vUv],
          jw,
          [sinT * mRelief, 0, cosT * mRelief],
          [sinT * mMass, 0, cosT * mMass],
        );
      }
    }
    stitchLoftGrid(legBase, legRings, legSegs);
  }

  // Compute smooth vertex normals across all welded rings
  const vertexCount = positions.length / 3;
  const normals = new Float32Array(positions.length);

  for (let i = 0; i < indices.length; i += 3) {
    const i0 = indices[i] * 3;
    const i1 = indices[i + 1] * 3;
    const i2 = indices[i + 2] * 3;

    const ax = positions[i1] - positions[i0];
    const ay = positions[i1 + 1] - positions[i0 + 1];
    const az = positions[i1 + 2] - positions[i0 + 2];

    const bx = positions[i2] - positions[i0];
    const by = positions[i2 + 1] - positions[i0 + 1];
    const bz = positions[i2 + 2] - positions[i0 + 2];

    const nx = ay * bz - az * by;
    const ny = az * bx - ax * bz;
    const nz = ax * by - ay * bx;

    normals[i0] += nx;
    normals[i0 + 1] += ny;
    normals[i0 + 2] += nz;
    normals[i1] += nx;
    normals[i1 + 1] += ny;
    normals[i1 + 2] += nz;
    normals[i2] += nx;
    normals[i2 + 1] += ny;
    normals[i2 + 2] += nz;
  }

  for (let v = 0; v < vertexCount; v++) {
    const k = v * 3;
    const len = Math.hypot(normals[k], normals[k + 1], normals[k + 2]) || 1;
    normals[k] /= len;
    normals[k + 1] /= len;
    normals[k + 2] /= len;
  }

  // Inverse Bind Matrices (20 x 4x4 column-major Float32)
  const ibm = new Float32Array(BONE_NAMES.length * 16);
  for (let b = 0; b < BONE_NAMES.length; b++) {
    const o = b * 16;
    const wp = worldPos[b];
    ibm[o + 0] = 1;
    ibm[o + 5] = 1;
    ibm[o + 10] = 1;
    ibm[o + 12] = -wp[0];
    ibm[o + 13] = -wp[1];
    ibm[o + 14] = -wp[2];
    ibm[o + 15] = 1;
  }

  return {
    vertexCount,
    positions: new Float32Array(positions),
    normals,
    uvs: new Float32Array(uvs),
    joints: new Uint16Array(joints),
    weights: new Float32Array(weights),
    morphMuscleDef: new Float32Array(morphMuscleDef),
    morphBodyMass: new Float32Array(morphBodyMass),
    indices: new Uint32Array(indices),
    localTranslations,
    ibm,
  };
}

function computeMinMaxVec3(arr) {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < arr.length; i += 3) {
    for (let c = 0; c < 3; c++) {
      if (arr[i + c] < min[c]) min[c] = arr[i + c];
      if (arr[i + c] > max[c]) max[c] = arr[i + c];
    }
  }
  return { min, max };
}

function pad4(buf) {
  const rem = buf.length % 4;
  if (rem === 0) return buf;
  return Buffer.concat([buf, Buffer.alloc(4 - rem)]);
}

/**
 * Serializes the rigged organic humanoid SkinnedMesh + 20-bone Skeleton + 2 Blendshapes
 * into a compliant Binary glTF 2.0 (.glb) file.
 */
function serializeHumanoidGLB(gender) {
  const data = buildOrganicHumanoidGeometryData(gender);
  const chunks = [];
  const bufferViews = [];
  const accessors = [];
  let byteOffset = 0;

  function addAccessor(typedArray, componentType, type, count, withMinMaxVec3 = false) {
    const raw = Buffer.from(typedArray.buffer, typedArray.byteOffset, typedArray.byteLength);
    const padded = pad4(raw);
    const viewIndex = bufferViews.length;
    bufferViews.push({
      buffer: 0,
      byteOffset,
      byteLength: raw.byteLength,
    });
    chunks.push(padded);
    byteOffset += padded.length;

    const acc = {
      bufferView: viewIndex,
      componentType,
      count,
      type,
    };
    if (withMinMaxVec3) {
      const { min, max } = computeMinMaxVec3(typedArray);
      acc.min = min;
      acc.max = max;
    }
    const accIndex = accessors.length;
    accessors.push(acc);
    return accIndex;
  }

  // Component types: 5126 = FLOAT, 5123 = UNSIGNED_SHORT, 5125 = UNSIGNED_INT
  const posAcc = addAccessor(data.positions, 5126, 'VEC3', data.vertexCount, true);
  const normAcc = addAccessor(data.normals, 5126, 'VEC3', data.vertexCount, false);
  const uvAcc = addAccessor(data.uvs, 5126, 'VEC2', data.vertexCount, false);
  const jointsAcc = addAccessor(data.joints, 5123, 'VEC4', data.vertexCount, false);
  const weightsAcc = addAccessor(data.weights, 5126, 'VEC4', data.vertexCount, false);
  const morphDefAcc = addAccessor(data.morphMuscleDef, 5126, 'VEC3', data.vertexCount, true);
  const morphMassAcc = addAccessor(data.morphBodyMass, 5126, 'VEC3', data.vertexCount, true);
  const idxAcc = addAccessor(data.indices, 5125, 'SCALAR', data.indices.length, false);
  const ibmAcc = addAccessor(data.ibm, 5126, 'MAT4', BONE_NAMES.length, false);

  // Build glTF nodes: Node 0 = Armature Root, Nodes 1..20 = 20 Skeleton Bones, Node 21 = SkinnedMesh
  const nodes = [];
  const boneChildrenMap = BONE_NAMES.map(() => []);
  for (let i = 0; i < BONE_NAMES.length; i++) {
    const p = BONE_PARENTS[i];
    if (p >= 0) {
      boneChildrenMap[p].push(i + 1); // +1 because Node 0 is Armature container
    }
  }

  // Node 0: Armature container holding hips (Node 1) and SkinnedMesh (Node 21)
  nodes.push({
    name: `${gender}_Armature`,
    children: [1, BONE_NAMES.length + 1],
  });

  // Nodes 1..20: 20 Mixamo/Khronos standard bones
  for (let i = 0; i < BONE_NAMES.length; i++) {
    const node = {
      name: BONE_NAMES[i],
      translation: data.localTranslations[i],
    };
    if (boneChildrenMap[i].length > 0) {
      node.children = boneChildrenMap[i];
    }
    nodes.push(node);
  }

  // Node 21: SkinnedMesh referencing Mesh 0 and Skin 0
  nodes.push({
    name: `${gender}_AnatomicalHumanoidMesh`,
    mesh: 0,
    skin: 0,
  });

  const jointNodeIndices = BONE_NAMES.map((_, i) => i + 1);

  const gltfJson = {
    asset: {
      version: '2.0',
      generator: 'WorkOut-Done-AnatomicalRigBuilder/2.0 (CC0)',
      copyright: 'CC0 1.0 Public Domain — WorkOut Done Anatomical Humanoid Rig',
    },
    scene: 0,
    scenes: [{ name: `${gender}_Scene`, nodes: [0] }],
    nodes,
    skins: [
      {
        name: `${gender}_HumanoidSkeleton`,
        inverseBindMatrices: ibmAcc,
        skeleton: 1, // hips
        joints: jointNodeIndices,
      },
    ],
    materials: [
      {
        name: 'AnatomicalEcorcheMaterial',
        pbrMetallicRoughness: {
          baseColorFactor: [0.796, 0.835, 0.882, 1.0], // #CBD5E1
          metallicFactor: 0.14,
          roughnessFactor: 0.44,
        },
      },
    ],
    meshes: [
      {
        name: `${gender}_OrganicBody`,
        weights: [0.35, 0.0],
        extras: {
          targetNames: ['muscleDefinition', 'bodyMassScale'],
        },
        primitives: [
          {
            attributes: {
              POSITION: posAcc,
              NORMAL: normAcc,
              TEXCOORD_0: uvAcc,
              JOINTS_0: jointsAcc,
              WEIGHTS_0: weightsAcc,
            },
            indices: idxAcc,
            material: 0,
            mode: 4, // TRIANGLES
            targets: [
              { POSITION: morphDefAcc },
              { POSITION: morphMassAcc },
            ],
          },
        ],
      },
    ],
    buffers: [{ byteLength: byteOffset }],
    bufferViews,
    accessors,
  };

  let jsonBuf = Buffer.from(JSON.stringify(gltfJson), 'utf8');
  const jsonRem = jsonBuf.length % 4;
  if (jsonRem !== 0) {
    jsonBuf = Buffer.concat([jsonBuf, Buffer.alloc(4 - jsonRem, 0x20)]); // space-pad JSON chunk
  }

  const binBuf = Buffer.concat(chunks);

  const totalLength = 12 + 8 + jsonBuf.length + 8 + binBuf.length;
  const header = Buffer.alloc(12);
  header.writeUInt32LE(0x46546c67, 0); // 'glTF'
  header.writeUInt32LE(2, 4);          // version 2
  header.writeUInt32LE(totalLength, 8);

  const jsonChunkHeader = Buffer.alloc(8);
  jsonChunkHeader.writeUInt32LE(jsonBuf.length, 0);
  jsonChunkHeader.writeUInt32LE(0x4e4f534a, 4); // 'JSON'

  const binChunkHeader = Buffer.alloc(8);
  binChunkHeader.writeUInt32LE(binBuf.length, 0);
  binChunkHeader.writeUInt32LE(0x004e4942, 4); // 'BIN\0'

  return {
    glb: Buffer.concat([header, jsonChunkHeader, jsonBuf, binChunkHeader, binBuf]),
    vertexCount: data.vertexCount,
    triangleCount: data.indices.length / 3,
  };
}

function checkRemoteCatalogReachability() {
  return new Promise((resolve) => {
    const req = https.request(
      'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/model-index.json',
      { method: 'HEAD', timeout: 3500 },
      (res) => resolve(res.statusCode === 200),
    );
    req.on('error', () => resolve(false));
    req.on('timeout', () => {
      req.destroy();
      resolve(false);
    });
    req.end();
  });
}

async function main() {
  fs.mkdirSync(MODELS_DIR, { recursive: true });
  fs.mkdirSync(TEXTURES_DIR, { recursive: true });

  if (process.argv.includes('--verify-khronos')) {
    const online = await checkRemoteCatalogReachability();
    console.log(`[setup-3d-assets] Khronos glTF catalog reachable: ${online}`);
  }

  const maskPath = path.join(TEXTURES_DIR, 'muscle_uv_mask.png');
  await generateMuscleUvMaskPng(maskPath);
  const maskStat = fs.statSync(maskPath);
  console.log(
    `[setup-3d-assets] Generated assets/textures/muscle_uv_mask.png (1024x1024 RGBA, ${(maskStat.size / 1024).toFixed(1)} KB)`,
  );

  for (const gender of ['male', 'female']) {
    const { glb, vertexCount, triangleCount } = serializeHumanoidGLB(gender);
    const outFile = path.join(MODELS_DIR, `${gender}_humanoid.glb`);
    fs.writeFileSync(outFile, glb);
    console.log(
      `[setup-3d-assets] Generated assets/models/${gender}_humanoid.glb (${vertexCount} vertices, ${triangleCount} triangles, 20 bones, 2 morph targets, ${(glb.length / 1024).toFixed(1)} KB)`,
    );
  }
}

main().catch((err) => {
  console.error('[setup-3d-assets] Failed:', err);
  process.exit(1);
});
