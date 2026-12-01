import React, { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { useFrame, type ThreeEvent } from './FiberCanvas';
import type {
  AnatomicalMuscleId,
  JointId,
  Vec3Tuple,
} from '@/types/biomechanics3D';
import type { Gender } from '@/utils/biometrics';
import { useAppDataStore } from '@/state/appDataStore';
import {
  MUSCLE_TO_REGION_ID,
  createMuscleFiberNormalMap,
  createSynchronousRiggedHumanoid,
  getMuscleUvMaskTexture,
  loadHumanoidFromBundledGLB,
  resolveMuscleFromUv,
  type RiggedHumanoidInstance,
} from './organicHumanoidRig';

export interface AnatomicalBody3DProps {
  gender: Gender;
  rootPosition: Vec3Tuple;
  rootRotationRad: Vec3Tuple;
  jointAnglesRad: Record<JointId, Vec3Tuple>;
  primaryMuscles: AnatomicalMuscleId[];
  secondaryMuscles: AnatomicalMuscleId[];
  contractionIntensity: number; // 0..1
  selectedMuscle?: AnatomicalMuscleId | null;
  onSelectMuscle?: (muscleId: AnatomicalMuscleId) => void;
  /** Optional explicit BMI override (defaults to logged-in athlete BMI for blendshape scaling) */
  bmiOverride?: number;
  /** Optional muscle definition blendshape override in [0..1] */
  muscleDefinitionOverride?: number;
  /** Optional per-muscle RGB hex colors used by RecoveryHeatmap3D */
  heatmapMuscleColors?: Partial<Record<AnatomicalMuscleId, string>>;
}

interface MuscleShaderUniforms {
  uMuscleMask: { value: THREE.Texture };
  uPrimaryMuscles: { value: Float32Array };
  uSecondaryMuscles: { value: Float32Array };
  uHeatmapColors: { value: Float32Array };
  uUseHeatmap: { value: number };
  uSelectedRegion: { value: number };
  uContraction: { value: number };
  uPulsePhase: { value: number };
}

/**
 * Builds a custom MeshStandardMaterial using `onBeforeCompile` to evaluate the
 * 1024x1024 Anatomical Muscle UV Mask (`assets/textures/muscle_uv_mask.png`)
 * seamlessly across the continuous organic SkinnedMesh without any split-mesh seams.
 */
function createOrganicMuscleShaderMaterial(uniforms: MuscleShaderUniforms): THREE.MeshStandardMaterial {
  const normalMap = createMuscleFiberNormalMap();
  const mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#CBD5E1'),
    roughness: 0.44,
    metalness: 0.14,
    normalMap,
    normalScale: new THREE.Vector2(0.18, 0.18),
  });

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uMuscleMask = uniforms.uMuscleMask;
    shader.uniforms.uPrimaryMuscles = uniforms.uPrimaryMuscles;
    shader.uniforms.uSecondaryMuscles = uniforms.uSecondaryMuscles;
    shader.uniforms.uHeatmapColors = uniforms.uHeatmapColors;
    shader.uniforms.uUseHeatmap = uniforms.uUseHeatmap;
    shader.uniforms.uSelectedRegion = uniforms.uSelectedRegion;
    shader.uniforms.uContraction = uniforms.uContraction;
    shader.uniforms.uPulsePhase = uniforms.uPulsePhase;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec2 vAnatUv;`,
      )
      .replace(
        '#include <uv_vertex>',
        `#include <uv_vertex>
vAnatUv = uv;`,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec2 vAnatUv;
uniform sampler2D uMuscleMask;
uniform float uPrimaryMuscles[18];
uniform float uSecondaryMuscles[18];
uniform float uHeatmapColors[54];
uniform float uUseHeatmap;
uniform float uSelectedRegion;
uniform float uContraction;
uniform float uPulsePhase;

float getPrimaryFlag(int rid) {
  if (rid == 1) return uPrimaryMuscles[1];
  if (rid == 2) return uPrimaryMuscles[2];
  if (rid == 3) return uPrimaryMuscles[3];
  if (rid == 4) return uPrimaryMuscles[4];
  if (rid == 5) return uPrimaryMuscles[5];
  if (rid == 6) return uPrimaryMuscles[6];
  if (rid == 7) return uPrimaryMuscles[7];
  if (rid == 8) return uPrimaryMuscles[8];
  if (rid == 9) return uPrimaryMuscles[9];
  if (rid == 10) return uPrimaryMuscles[10];
  if (rid == 11) return uPrimaryMuscles[11];
  if (rid == 12) return uPrimaryMuscles[12];
  if (rid == 13) return uPrimaryMuscles[13];
  if (rid == 14) return uPrimaryMuscles[14];
  if (rid == 15) return uPrimaryMuscles[15];
  if (rid == 16) return uPrimaryMuscles[16];
  if (rid == 17) return uPrimaryMuscles[17];
  return 0.0;
}

float getSecondaryFlag(int rid) {
  if (rid == 1) return uSecondaryMuscles[1];
  if (rid == 2) return uSecondaryMuscles[2];
  if (rid == 3) return uSecondaryMuscles[3];
  if (rid == 4) return uSecondaryMuscles[4];
  if (rid == 5) return uSecondaryMuscles[5];
  if (rid == 6) return uSecondaryMuscles[6];
  if (rid == 7) return uSecondaryMuscles[7];
  if (rid == 8) return uSecondaryMuscles[8];
  if (rid == 9) return uSecondaryMuscles[9];
  if (rid == 10) return uSecondaryMuscles[10];
  if (rid == 11) return uSecondaryMuscles[11];
  if (rid == 12) return uSecondaryMuscles[12];
  if (rid == 13) return uSecondaryMuscles[13];
  if (rid == 14) return uSecondaryMuscles[14];
  if (rid == 15) return uSecondaryMuscles[15];
  if (rid == 16) return uSecondaryMuscles[16];
  if (rid == 17) return uSecondaryMuscles[17];
  return 0.0;
}

vec3 getHeatmapColor(int rid) {
  for (int i = 1; i <= 17; i++) {
    if (rid == i) {
      int base = i * 3;
      return vec3(uHeatmapColors[base], uHeatmapColors[base + 1], uHeatmapColors[base + 2]);
    }
  }
  return vec3(0.62, 0.68, 0.76);
}`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
vec4 anatMask = texture2D(uMuscleMask, vAnatUv);
int anatRegionId = int(floor(anatMask.r * 255.0 / 12.0 + 0.5));
float anatBelly = anatMask.g;
float anatContour = anatMask.b;

// Monochrome silver-slate anatomical shading (#334155 contours -> #CBD5E1 highlights)
vec3 slateDark = vec3(0.200, 0.255, 0.333);
vec3 slateLight = vec3(0.796, 0.835, 0.882);
vec3 anatAlbedo = mix(slateDark, slateLight, clamp((anatContour - 0.32) / 0.62, 0.0, 1.0));
float anatEmissiveStrength = 0.0;
vec3 anatEmissiveColor = vec3(0.0);

if (anatRegionId == 18) {
  // Athletic matte compression shorts (#0F172A)
  anatAlbedo = mix(vec3(0.035, 0.055, 0.105), vec3(0.075, 0.110, 0.195), anatContour);
} else if (anatRegionId == 19) {
  // Sculpted hair cap & athletic trainer outsole (#1E293B)
  anatAlbedo = mix(vec3(0.085, 0.115, 0.170), vec3(0.160, 0.210, 0.290), anatContour);
} else if (anatRegionId >= 1 && anatRegionId <= 17) {
  float pulse = 0.92 + 0.08 * sin(uPulsePhase);
  float bellyBlend = smoothstep(0.08, 0.88, anatBelly);

  if (uUseHeatmap > 0.5) {
    vec3 hCol = getHeatmapColor(anatRegionId);
    anatAlbedo = mix(anatAlbedo, hCol * (0.68 + 0.42 * anatContour), 0.72 * bellyBlend + 0.18);
    anatEmissiveColor = hCol;
    anatEmissiveStrength = 0.22 * bellyBlend * pulse;
  } else {
    float pFlag = getPrimaryFlag(anatRegionId);
    float sFlag = getSecondaryFlag(anatRegionId);

    if (pFlag > 0.5) {
      // Electric Cobalt Blue (#3B82F6) primary target muscle illumination
      vec3 cobalt = vec3(0.231, 0.510, 0.965);
      vec3 deepCobalt = vec3(0.180, 0.280, 0.880);
      vec3 activeTint = mix(cobalt, deepCobalt, uContraction * 0.38);
      float strength = clamp(0.45 + 0.55 * bellyBlend, 0.0, 1.0);
      anatAlbedo = mix(anatAlbedo, activeTint * (0.72 + 0.38 * anatContour), strength);
      anatEmissiveColor = cobalt;
      anatEmissiveStrength = (0.24 + 0.52 * uContraction) * bellyBlend * pulse;
    } else if (sFlag > 0.5) {
      // Soft Periwinkle (#818CF8) secondary stabilizer illumination
      vec3 periwinkle = vec3(0.506, 0.549, 0.973);
      float strength = clamp(0.36 + 0.48 * bellyBlend, 0.0, 1.0);
      anatAlbedo = mix(anatAlbedo, periwinkle * (0.74 + 0.32 * anatContour), strength);
      anatEmissiveColor = periwinkle;
      anatEmissiveStrength = (0.12 + 0.22 * uContraction) * bellyBlend * pulse;
    }
  }

  if (abs(float(anatRegionId) - uSelectedRegion) < 0.4) {
    anatEmissiveColor = mix(anatEmissiveColor, vec3(0.376, 0.647, 0.980), 0.6);
    anatEmissiveStrength += 0.34;
  }
}

diffuseColor.rgb = anatAlbedo;`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
// Subsurface anatomical Fresnel rim lighting + active muscle contraction radiance
float fresnelRim = pow(1.0 - clamp(abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0), 2.6);
vec3 rimTint = vec3(0.58, 0.68, 0.82) * fresnelRim * (anatRegionId == 18 ? 0.06 : 0.22);
totalEmissiveRadiance += anatEmissiveColor * anatEmissiveStrength + rimTint;`,
      );
  };

  mat.customProgramCacheKey = () => 'workout-done-organic-muscle-uv-v2';
  return mat;
}

function applyPoseToHumanoidBones(
  rig: RiggedHumanoidInstance,
  jointAnglesRad: Record<JointId, Vec3Tuple>,
): void {
  const b = rig.bonesByName;
  const setEuler = (bone: THREE.Bone, rad: Vec3Tuple, scale = 1): void => {
    bone.rotation.set(rad[0] * scale, rad[1] * scale, rad[2] * scale, 'XYZ');
  };

  setEuler(b.hips, jointAnglesRad.pelvis);
  setEuler(b.spine, jointAnglesRad.lumbarSpine);
  // Distribute thoracic curvature smoothly across spine1 (45%) & spine2 (55%) for organic spinal bend
  setEuler(b.spine1, jointAnglesRad.thoracicSpine, 0.45);
  setEuler(b.spine2, jointAnglesRad.thoracicSpine, 0.55);
  setEuler(b.neck, jointAnglesRad.neck);
  setEuler(b.head, jointAnglesRad.head);

  setEuler(b.leftShoulder, jointAnglesRad.clavicleL);
  setEuler(b.leftArm, jointAnglesRad.shoulderL);
  setEuler(b.leftForeArm, jointAnglesRad.elbowL);
  setEuler(b.leftHand, jointAnglesRad.wristL);

  setEuler(b.rightShoulder, jointAnglesRad.clavicleR);
  setEuler(b.rightArm, jointAnglesRad.shoulderR);
  setEuler(b.rightForeArm, jointAnglesRad.elbowR);
  setEuler(b.rightHand, jointAnglesRad.wristR);

  setEuler(b.leftUpLeg, jointAnglesRad.hipL);
  setEuler(b.leftLeg, jointAnglesRad.kneeL);
  setEuler(b.leftFoot, jointAnglesRad.ankleL);

  setEuler(b.rightUpLeg, jointAnglesRad.hipR);
  setEuler(b.rightLeg, jointAnglesRad.kneeR);
  setEuler(b.rightFoot, jointAnglesRad.ankleR);
}

function applyMorphAndUniformState(
  rig: RiggedHumanoidInstance,
  uniforms: MuscleShaderUniforms,
  computedDef: number,
  computedMass: number,
  contractionIntensity: number,
): void {
  const influences = rig.skinnedMesh.morphTargetInfluences;
  const dict = rig.skinnedMesh.morphTargetDictionary;
  if (influences && dict) {
    const defIdx = dict.muscleDefinition ?? 0;
    const massIdx = dict.bodyMassScale ?? 1;
    if (defIdx < influences.length) influences[defIdx] = computedDef;
    if (massIdx < influences.length) influences[massIdx] = computedMass;
  }
  uniforms.uContraction.value = Math.max(0, Math.min(1, contractionIntensity));
}

function updateShaderMuscleUniforms(
  u: MuscleShaderUniforms,
  primaryMuscles: AnatomicalMuscleId[],
  secondaryMuscles: AnatomicalMuscleId[],
  selectedMuscle: AnatomicalMuscleId | null | undefined,
  heatmapMuscleColors: Partial<Record<AnatomicalMuscleId, string>> | undefined,
): void {
  u.uPrimaryMuscles.value.fill(0);
  u.uSecondaryMuscles.value.fill(0);

  for (const m of primaryMuscles) {
    const rid = MUSCLE_TO_REGION_ID[m];
    if (rid) u.uPrimaryMuscles.value[rid] = 1.0;
  }
  for (const m of secondaryMuscles) {
    const rid = MUSCLE_TO_REGION_ID[m];
    if (rid && u.uPrimaryMuscles.value[rid] === 0) {
      u.uSecondaryMuscles.value[rid] = 1.0;
    }
  }

  u.uSelectedRegion.value = selectedMuscle ? MUSCLE_TO_REGION_ID[selectedMuscle] : -1;

  if (heatmapMuscleColors) {
    u.uUseHeatmap.value = 1.0;
    const tmpColor = new THREE.Color();
    for (const [mKey, rid] of Object.entries(MUSCLE_TO_REGION_ID)) {
      const hex = heatmapMuscleColors[mKey as AnatomicalMuscleId] ?? '#10B981';
      tmpColor.set(hex);
      const base = rid * 3;
      u.uHeatmapColors.value[base] = tmpColor.r;
      u.uHeatmapColors.value[base + 1] = tmpColor.g;
      u.uHeatmapColors.value[base + 2] = tmpColor.b;
    }
  } else {
    u.uUseHeatmap.value = 0.0;
  }
}

function stepShaderPulseUniform(u: MuscleShaderUniforms, delta: number): void {
  u.uPulsePhase.value = (u.uPulsePhase.value + delta * 4.2) % (Math.PI * 2);
}

export function AnatomicalBody3D({
  gender,
  rootPosition,
  rootRotationRad,
  jointAnglesRad,
  primaryMuscles,
  secondaryMuscles,
  contractionIntensity,
  selectedMuscle,
  onSelectMuscle,
  bmiOverride,
  muscleDefinitionOverride,
  heatmapMuscleColors,
}: AnatomicalBody3DProps): React.JSX.Element {
  const athleteBmi = useAppDataStore((s) => s.biometrics?.bmi);
  const effectiveBmi = bmiOverride ?? athleteBmi ?? 22.5;

  const shaderBundle = useMemo(() => {
    const uniforms: MuscleShaderUniforms = {
      uMuscleMask: { value: getMuscleUvMaskTexture() },
      uPrimaryMuscles: { value: new Float32Array(18) },
      uSecondaryMuscles: { value: new Float32Array(18) },
      uHeatmapColors: { value: new Float32Array(54) },
      uUseHeatmap: { value: 0 },
      uSelectedRegion: { value: -1 },
      uContraction: { value: 0.2 },
      uPulsePhase: { value: 0 },
    };
    const material = createOrganicMuscleShaderMaterial(uniforms);
    return { uniforms, material };
  }, []);

  const syncFallbackRig = useMemo(
    () => createSynchronousRiggedHumanoid(gender, shaderBundle.material),
    [gender, shaderBundle.material],
  );

  const [loadedGlbState, setLoadedGlbState] = useState<{
    gender: Gender;
    rig: RiggedHumanoidInstance;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    void loadHumanoidFromBundledGLB(gender, shaderBundle.material).then((glbRig) => {
      if (!cancelled && glbRig) {
        setLoadedGlbState({ gender, rig: glbRig });
      }
    });
    return () => {
      cancelled = true;
    };
  }, [gender, shaderBundle.material]);

  const rigInstance =
    loadedGlbState && loadedGlbState.gender === gender ? loadedGlbState.rig : syncFallbackRig;

  // Update shader muscle-mask uniforms whenever active muscles, selection, or heatmap change
  useEffect(() => {
    updateShaderMuscleUniforms(
      shaderBundle.uniforms,
      primaryMuscles,
      secondaryMuscles,
      selectedMuscle,
      heatmapMuscleColors,
    );
  }, [
    shaderBundle.uniforms,
    primaryMuscles,
    secondaryMuscles,
    selectedMuscle,
    heatmapMuscleColors,
  ]);

  // Apply skeletal joint angles + BMI-linked morph targets (muscleDefinition & bodyMassScale)
  useEffect(() => {
    applyPoseToHumanoidBones(rigInstance, jointAnglesRad);

    const computedDef =
      muscleDefinitionOverride ??
      Math.max(
        0.18,
        Math.min(1.0, 0.72 - (effectiveBmi - 21.0) * 0.045 + contractionIntensity * 0.28),
      );
    const computedMass = Math.max(-0.22, Math.min(0.85, (effectiveBmi - 22.0) / 11.0));

    applyMorphAndUniformState(
      rigInstance,
      shaderBundle.uniforms,
      computedDef,
      computedMass,
      contractionIntensity,
    );
  }, [
    rigInstance,
    shaderBundle.uniforms,
    jointAnglesRad,
    contractionIntensity,
    effectiveBmi,
    muscleDefinitionOverride,
  ]);

  // Advance subtle physiological contraction pulse at 60fps
  useFrame((_, delta) => {
    stepShaderPulseUniform(shaderBundle.uniforms, delta);
  });

  const handleSkinnedMeshClick = (e: ThreeEvent<MouseEvent>): void => {
    if (!onSelectMuscle || !e.uv) return;
    const hitMuscle = resolveMuscleFromUv(e.uv.x, e.uv.y);
    if (hitMuscle) {
      e.stopPropagation();
      onSelectMuscle(hitMuscle);
    }
  };

  return (
    <group position={rootPosition} rotation={rootRotationRad}>
      <primitive object={rigInstance.rootGroup} onClick={handleSkinnedMeshClick} />
    </group>
  );
}
