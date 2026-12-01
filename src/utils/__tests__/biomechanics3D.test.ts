import * as THREE from 'three';
import {
  COMPLETE_WORKOUTS,
  COMPREHENSIVE_WORKOUT_CATEGORIES,
} from '@/data/completeWorkouts';
import {
  ANATOMICAL_EXERCISES_3D,
  resolve3DExercise,
} from '@/data/anatomicalExercises3D';
import { ANATOMICAL_MUSCLE_META } from '@/types/biomechanics3D';
import {
  computeOrbitCameraPosition,
  evaluateExerciseFrame,
  resolveCameraPreset,
} from '@/utils/biomechanicsEngine';
import {
  HUMANOID_BONE_NAMES,
  createSynchronousRiggedHumanoid,
  resolveMuscleFromUv,
} from '@/components/three/organicHumanoidRig';
import {
  buildPRCelebrationCard,
  computeGamificationSummary,
  computeMuscleRecoveryReport,
  generateSmartFreshWorkout,
} from '@/utils/gamification';

describe('3D Anatomical Exercise & Biomechanics Engine', () => {
  test('contains 120+ comprehensive workouts across all 11 categories with complete equipmentSetup & 3D rigs', () => {
    expect(COMPLETE_WORKOUTS.length).toBeGreaterThanOrEqual(120);
    expect(COMPREHENSIVE_WORKOUT_CATEGORIES.length).toBe(11);

    for (const cat of COMPREHENSIVE_WORKOUT_CATEGORIES) {
      const items = COMPLETE_WORKOUTS.filter((w) => w.category === cat);
      expect(items.length).toBeGreaterThanOrEqual(5);
    }

    for (const item of COMPLETE_WORKOUTS) {
      expect(item.equipmentSetup.seatAndPadAdjustment.length).toBeGreaterThan(5);
      expect(item.equipmentSetup.consoleOrResistanceConfig.length).toBeGreaterThan(5);
      expect(item.equipmentSetup.gripAndStanceCue.length).toBeGreaterThan(5);
      expect(item.equipmentSetup.safetyWarnings.length).toBeGreaterThanOrEqual(1);

      const resolved = resolve3DExercise(item.id, item.movementPattern);
      expect(resolved.id).toBe(item.id);
    }
  });

  test('builds organic Male & Female SkinnedMesh humanoids with 20 bones, 2 BMI blendshapes, and UV muscle mask', () => {
    const mat = new THREE.MeshStandardMaterial();
    for (const gender of ['male', 'female'] as const) {
      const rig = createSynchronousRiggedHumanoid(gender, mat);
      expect(rig.skinnedMesh.isSkinnedMesh).toBe(true);
      expect(Object.keys(rig.bonesByName).length).toBe(HUMANOID_BONE_NAMES.length);
      for (const boneName of HUMANOID_BONE_NAMES) {
        expect(rig.bonesByName[boneName]).toBeDefined();
      }
      expect(rig.skinnedMesh.morphTargetDictionary?.muscleDefinition).toBe(0);
      expect(rig.skinnedMesh.morphTargetDictionary?.bodyMassScale).toBe(1);
    }

    // Verify UV muscle-map region resolution across torso, arms, and legs
    expect(resolveMuscleFromUv(0.46, 0.22)).toBe('rectusAbdominis');
    expect(resolveMuscleFromUv(0.42, 0.28)).toBe('pectorals');
    expect(resolveMuscleFromUv(0.5, 0.6)).toBe('biceps');
    expect(resolveMuscleFromUv(0.5, 0.85)).toBe('quadriceps');
  });

  test('evaluates 4-phase skeletal kinematics, FK world positions, and protractor angles cleanly for Male & Female', () => {
    const sampleProgress = [0, 0.25, 0.58, 0.85];

    for (const exercise of ANATOMICAL_EXERCISES_3D.slice(0, 35)) {
      expect(exercise.primaryMuscles.length).toBeGreaterThan(0);
      for (const m of [...exercise.primaryMuscles, ...exercise.secondaryMuscles]) {
        expect(ANATOMICAL_MUSCLE_META[m]).toBeDefined();
      }

      for (const gender of ['male', 'female'] as const) {
        for (const p of sampleProgress) {
          const frame = evaluateExerciseFrame(exercise, p, gender);
          expect(frame.contractionIntensity).toBeGreaterThanOrEqual(0);
          expect(frame.contractionIntensity).toBeLessThanOrEqual(1);

          const world = frame.worldPositions;
          expect(Number.isFinite(world.joints.pelvis[1])).toBe(true);
          expect(Number.isFinite(world.handGripL[1])).toBe(true);
          expect(Number.isFinite(world.soleL[1])).toBe(true);

          const protractor = frame.protractor;
          expect(Number.isFinite(protractor.angleDeg)).toBe(true);
          expect(protractor.angleDeg).toBeGreaterThanOrEqual(0);
          expect(protractor.angleDeg).toBeLessThanOrEqual(180);
        }
      }
    }
  });

  test('anchors hanging exercises accurately to the 2.18m overhead pull-up bar', () => {
    const hanging = ANATOMICAL_EXERCISES_3D.find((e) => e.id === 'hanging-leg-raise-3d')!;
    const frame = evaluateExerciseFrame(hanging, 0, 'male');
    const world = frame.worldPositions;

    expect(Math.abs(world.handGripL[1] - 2.18)).toBeLessThan(0.18);
    expect(Math.abs(world.handGripR[1] - 2.18)).toBeLessThan(0.18);
  });

  test('clamps orbit camera above studio floor plane and computes recovery heatmap + gamification XP', () => {
    const ex = ANATOMICAL_EXERCISES_3D[0]!;
    for (const preset of ['optimal', 'front', 'three_quarter', 'side', 'rear'] as const) {
      const cfg = resolveCameraPreset(preset, ex.optimalCamera);
      const pos = computeOrbitCameraPosition({ ...cfg, polarDeg: -65 }, 0.12);
      expect(pos[1]).toBeGreaterThanOrEqual(0.12);
    }

    const nowIso = new Date().toISOString();
    const sets = [
      {
        id: 1,
        sessionId: 1,
        exerciseId: 'barbell-bench-press',
        setNumber: 1,
        weightKg: 100,
        reps: 8,
        durationSec: 0,
        isPr: true,
        completedAt: nowIso,
      },
      {
        id: 2,
        sessionId: 1,
        exerciseId: 'treadmill-12-3-30-incline-walk',
        setNumber: 1,
        weightKg: 0,
        reps: 1,
        durationSec: 1800,
        isPr: false,
        completedAt: nowIso,
      },
    ];

    const recovery = computeMuscleRecoveryReport(sets);
    expect(recovery.byMuscle.pectorals.recoveryPct).toBeLessThan(100);
    expect(recovery.byMuscle.biceps.recoveryPct).toBe(100);

    const freshPlan = generateSmartFreshWorkout(sets);
    expect(freshPlan.exerciseIds.length).toBeGreaterThanOrEqual(3);

    const gamified = computeGamificationSummary({
      recentSets: sets,
      allPRs: [
        {
          exerciseId: 'barbell-bench-press',
          recordType: 'heaviest_weight',
          value: 100,
          weightKg: 100,
          reps: 8,
          achievedAt: nowIso,
        },
      ],
      nutritionStreakDays: 4,
      aiFormPerfectSessions: 1,
      todayIso: nowIso.slice(0, 10),
    });
    expect(gamified.totalXp).toBeGreaterThan(300);
    expect(gamified.badges.some((b) => b.id === 'form-master-100' && b.unlocked)).toBe(true);

    const prCard = buildPRCelebrationCard('barbell-bench-press', [
      {
        exerciseId: 'barbell-bench-press',
        recordType: 'heaviest_weight',
        value: 100,
        weightKg: 100,
        reps: 8,
        achievedAt: nowIso,
      },
    ]);
    expect(prCard?.xpAwarded).toBe(120);
  });
});
