import {
  ANATOMICAL_MUSCLE_META,
  type AnatomicalMuscleId,
} from '@/types/biomechanics3D';
import {
  COMPLETE_WORKOUTS,
  COMPLETE_WORKOUTS_BY_ID,
  type ComprehensiveWorkoutCategory,
} from '@/data/completeWorkouts';
import type { MuscleId } from '@/data/muscles';
import type { WorkoutSetRow } from '@/database/repositories';
import type { PersonalRecordRow } from './prs';

export type RecoveryReadinessTier = 'ready' | 'recovering' | 'fatigued';

export interface MuscleRecoveryStatus {
  muscleId: AnatomicalMuscleId;
  name: string;
  recoveryPct: number; // 0..100 (100 = completely fresh)
  fatigueLoadSets: number;
  hoursSinceLastTrained: number | null;
  tier: RecoveryReadinessTier;
  hexColor: string; // #10B981 Emerald | #F59E0B Amber | #EF4444 Crimson
  statusLabel: string;
}

const CATALOG_TO_ANAT_MUSCLE: Record<MuscleId, AnatomicalMuscleId[]> = {
  chest_upper: ['pectorals', 'anteriorDeltoids'],
  chest_mid: ['pectorals'],
  front_delts: ['anteriorDeltoids'],
  side_delts: ['lateralDeltoids'],
  rear_delts: ['posteriorDeltoids'],
  traps: ['upperTraps'],
  lats: ['latissimusDorsi'],
  mid_back: ['upperTraps', 'latissimusDorsi'],
  lower_back: ['erectorSpinae'],
  biceps: ['biceps'],
  triceps: ['triceps'],
  forearms: ['forearms'],
  abs: ['rectusAbdominis'],
  obliques: ['obliques'],
  hip_flexors: ['hipFlexors'],
  glutes: ['glutes'],
  quads: ['quadriceps'],
  hamstrings: ['hamstrings'],
  adductors: ['hamstrings', 'quadriceps'],
  calves: ['calves'],
  cardio_system: ['quadriceps', 'calves'],
};

// Large compound muscle groups require ~72h full recovery; smaller postural/arm groups ~48h
const MUSCLE_RECOVERY_WINDOW_HOURS: Record<AnatomicalMuscleId, number> = {
  quadriceps: 72,
  hamstrings: 72,
  glutes: 72,
  erectorSpinae: 72,
  latissimusDorsi: 64,
  pectorals: 64,
  upperTraps: 56,
  anteriorDeltoids: 52,
  lateralDeltoids: 48,
  posteriorDeltoids: 48,
  biceps: 48,
  triceps: 48,
  forearms: 42,
  rectusAbdominis: 42,
  obliques: 42,
  hipFlexors: 48,
  calves: 48,
};

export const ALL_ANATOMICAL_MUSCLE_IDS: AnatomicalMuscleId[] = Object.keys(
  ANATOMICAL_MUSCLE_META,
) as AnatomicalMuscleId[];

/**
 * Calculates 48–72 hour muscle recovery percentages and heatmap colors (#10B981, #F59E0B, #EF4444)
 * from logged SQLite workout sets.
 */
export function computeMuscleRecoveryReport(
  recentSets: WorkoutSetRow[],
  nowMs: number = Date.now(),
): {
  byMuscle: Record<AnatomicalMuscleId, MuscleRecoveryStatus>;
  heatmapColors: Record<AnatomicalMuscleId, string>;
  averageReadinessPct: number;
  freshMuscles: AnatomicalMuscleId[];
  recoveringMuscles: AnatomicalMuscleId[];
  fatiguedMuscles: AnatomicalMuscleId[];
} {
  const fatigueAccum = {} as Record<AnatomicalMuscleId, number>;
  const setCounts = {} as Record<AnatomicalMuscleId, number>;
  const lastTrainedMs = {} as Record<AnatomicalMuscleId, number | null>;

  for (const m of ALL_ANATOMICAL_MUSCLE_IDS) {
    fatigueAccum[m] = 0;
    setCounts[m] = 0;
    lastTrainedMs[m] = null;
  }

  for (const s of recentSets) {
    const workout = COMPLETE_WORKOUTS_BY_ID[s.exerciseId];
    if (!workout) continue;
    // Recovery / massage / foam-rolling sets accelerate recovery rather than adding fatigue
    if (workout.category === 'Recovery') continue;

    const completedMs = Date.parse(s.completedAt);
    if (!Number.isFinite(completedMs)) continue;
    const hoursAgo = Math.max(0, (nowMs - completedMs) / 3_600_000);
    if (hoursAgo > 76) continue;

    const intensityFactor = Math.min(1.5, Math.max(0.65, (s.reps || 8) / 10));

    for (const pm of workout.primaryMuscles) {
      for (const anat of CATALOG_TO_ANAT_MUSCLE[pm] ?? []) {
        const windowHrs = MUSCLE_RECOVERY_WINDOW_HOURS[anat];
        if (hoursAgo <= windowHrs) {
          const timeDecay = 1 - hoursAgo / windowHrs;
          fatigueAccum[anat] += 18 * intensityFactor * timeDecay;
          setCounts[anat] += 1;
          if (lastTrainedMs[anat] === null || completedMs > lastTrainedMs[anat]!) {
            lastTrainedMs[anat] = completedMs;
          }
        }
      }
    }

    for (const sm of workout.secondaryMuscles) {
      for (const anat of CATALOG_TO_ANAT_MUSCLE[sm] ?? []) {
        const windowHrs = MUSCLE_RECOVERY_WINDOW_HOURS[anat];
        if (hoursAgo <= windowHrs) {
          const timeDecay = 1 - hoursAgo / windowHrs;
          fatigueAccum[anat] += 8 * intensityFactor * timeDecay;
          if (lastTrainedMs[anat] === null || completedMs > lastTrainedMs[anat]!) {
            lastTrainedMs[anat] = completedMs;
          }
        }
      }
    }
  }

  const byMuscle = {} as Record<AnatomicalMuscleId, MuscleRecoveryStatus>;
  const heatmapColors = {} as Record<AnatomicalMuscleId, string>;
  const freshMuscles: AnatomicalMuscleId[] = [];
  const recoveringMuscles: AnatomicalMuscleId[] = [];
  const fatiguedMuscles: AnatomicalMuscleId[] = [];

  let sumPct = 0;

  for (const m of ALL_ANATOMICAL_MUSCLE_IDS) {
    const rawFatigue = Math.min(92, Math.round(fatigueAccum[m]));
    const recoveryPct = Math.max(8, Math.min(100, 100 - rawFatigue));
    sumPct += recoveryPct;

    let tier: RecoveryReadinessTier;
    let hexColor: string;
    let statusLabel: string;

    if (recoveryPct >= 80) {
      tier = 'ready';
      hexColor = '#10B981'; // Emerald — 100% Ready to Train
      statusLabel = `Ready to Train (${recoveryPct}%)`;
      freshMuscles.push(m);
    } else if (recoveryPct >= 48) {
      tier = 'recovering';
      hexColor = '#F59E0B'; // Amber — Recovering
      statusLabel = `Recovering (${recoveryPct}%)`;
      recoveringMuscles.push(m);
    } else {
      tier = 'fatigued';
      hexColor = '#EF4444'; // Crimson — Fatigued - Rest
      statusLabel = `Fatigued — Rest (${recoveryPct}%)`;
      fatiguedMuscles.push(m);
    }

    const lastMs = lastTrainedMs[m];
    const hoursSince =
      lastMs !== null ? Math.max(0, Math.round((nowMs - lastMs) / 3_600_000)) : null;

    byMuscle[m] = {
      muscleId: m,
      name: ANATOMICAL_MUSCLE_META[m].name,
      recoveryPct,
      fatigueLoadSets: setCounts[m],
      hoursSinceLastTrained: hoursSince,
      tier,
      hexColor,
      statusLabel,
    };
    heatmapColors[m] = hexColor;
  }

  return {
    byMuscle,
    heatmapColors,
    averageReadinessPct: Math.round(sumPct / ALL_ANATOMICAL_MUSCLE_IDS.length),
    freshMuscles,
    recoveringMuscles,
    fatiguedMuscles,
  };
}

/**
 * Smart "Train Today's Fresh Muscles" One-Tap Workout Generator:
 * Selects the freshest hypertrophy category and 4 optimal exercises avoiding fatigued muscles.
 */
export function generateSmartFreshWorkout(recentSets: WorkoutSetRow[]): {
  category: ComprehensiveWorkoutCategory;
  exerciseIds: string[];
  headline: string;
} {
  const report = computeMuscleRecoveryReport(recentSets);
  const candidateCategories: {
    category: ComprehensiveWorkoutCategory;
    keyMuscles: AnatomicalMuscleId[];
  }[] = [
    { category: 'Chest', keyMuscles: ['pectorals', 'anteriorDeltoids', 'triceps'] },
    { category: 'Back', keyMuscles: ['latissimusDorsi', 'upperTraps', 'biceps'] },
    { category: 'Legs', keyMuscles: ['quadriceps', 'glutes', 'hamstrings', 'calves'] },
    { category: 'Shoulders', keyMuscles: ['lateralDeltoids', 'anteriorDeltoids', 'posteriorDeltoids'] },
    { category: 'Core', keyMuscles: ['rectusAbdominis', 'obliques', 'hipFlexors'] },
    { category: 'Gym Machines', keyMuscles: ['pectorals', 'latissimusDorsi', 'quadriceps'] },
  ];

  let bestCat = candidateCategories[0]!;
  let bestScore = -1;

  for (const cand of candidateCategories) {
    const avg =
      cand.keyMuscles.reduce((acc, m) => acc + report.byMuscle[m].recoveryPct, 0) /
      cand.keyMuscles.length;
    if (avg > bestScore) {
      bestScore = avg;
      bestCat = cand;
    }
  }

  const pool = COMPLETE_WORKOUTS.filter((w) => w.category === bestCat.category);
  const picked = pool.slice(0, 4).map((w) => w.id);

  return {
    category: bestCat.category,
    exerciseIds: picked,
    headline: `${bestCat.category} (${Math.round(bestScore)}% Fresh Readiness)`,
  };
}

// ============================================================================
// GAMIFICATION: XP, LEVELS, STREAK FREEZE SHIELDS & MILESTONE BADGES
// ============================================================================

export interface MilestoneBadge {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  progressText: string;
}

export interface GamificationProfileSummary {
  totalXp: number;
  level: number;
  levelTitle: string;
  currentLevelXp: number;
  nextLevelXp: number;
  levelProgressPct: number;
  workoutStreakDays: number;
  nutritionStreakDays: number;
  streakFreezeShields: number;
  shieldActiveToday: boolean;
  badges: MilestoneBadge[];
}

const LEVEL_TITLES: string[] = [
  'Novice Lifter',
  'Biomechanics Apprentice',
  'Iron Consistent',
  'Hypertrophy Specialist',
  'Athletic Recomposer',
  '3D Form Tactician',
  'Elite Kinetic Master',
  'Grandmaster Olympian',
];

export function computeGamificationSummary(params: {
  recentSets: WorkoutSetRow[];
  allPRs: PersonalRecordRow[];
  nutritionStreakDays: number;
  aiFormPerfectSessions?: number;
  todayIso: string;
}): GamificationProfileSummary {
  const {
    recentSets,
    allPRs,
    nutritionStreakDays,
    aiFormPerfectSessions = 0,
    todayIso,
  } = params;

  // Distinct active workout dates (YYYY-MM-DD)
  const activeDatesSet = new Set<string>();
  let treadmillOrCardioSessions = 0;
  let recoverySessions = 0;

  for (const s of recentSets) {
    const day = s.completedAt.slice(0, 10);
    if (/^\d{4}-\d{2}-\d{2}$/.test(day)) {
      activeDatesSet.add(day);
    }
    const w = COMPLETE_WORKOUTS_BY_ID[s.exerciseId];
    if (w?.category === 'Cardio' || w?.equipment === 'Treadmill') {
      treadmillOrCardioSessions += 1;
    } else if (w?.category === 'Recovery') {
      recoverySessions += 1;
    }
  }

  // Earn 1 Streak Freeze Shield per 5 distinct workout days (max 3 banked)
  const earnedShields = Math.min(3, Math.floor(activeDatesSet.size / 5));

  // Compute daily workout streak allowing 1 single-day gap if a Streak Freeze Shield is available
  let workoutStreakDays = 0;
  let shieldsRemaining = earnedShields;
  let shieldActiveToday = false;

  const cursor = new Date(`${todayIso}T12:00:00Z`);
  for (let d = 0; d < 35; d++) {
    const iso = cursor.toISOString().slice(0, 10);
    if (activeDatesSet.has(iso)) {
      workoutStreakDays += 1;
    } else if (d === 0) {
      // Today not logged yet—check yesterday before consuming a shield
    } else if (shieldsRemaining > 0 && workoutStreakDays > 0) {
      shieldsRemaining -= 1;
      shieldActiveToday = true;
      workoutStreakDays += 1;
    } else if (d > 0) {
      break;
    }
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }

  // XP Calculation:
  //   +25 XP per logged working set
  //   +120 XP per Personal Record (PR)
  //   +90 XP per Cardio/Treadmill interval
  //   +60 XP per Recovery/Massager session
  //   +50 XP per day of Nutrition/Protein streak
  //   +150 XP per AI Form Coach verified session
  const totalXp =
    recentSets.length * 25 +
    allPRs.length * 120 +
    treadmillOrCardioSessions * 65 +
    recoverySessions * 35 +
    nutritionStreakDays * 50 +
    aiFormPerfectSessions * 150;

  const xpPerLevel = 500;
  const level = Math.max(1, Math.floor(totalXp / xpPerLevel) + 1);
  const currentLevelXp = totalXp % xpPerLevel;
  const nextLevelXp = xpPerLevel;
  const levelProgressPct = Math.round((currentLevelXp / nextLevelXp) * 100);
  const levelTitle =
    LEVEL_TITLES[Math.min(LEVEL_TITLES.length - 1, level - 1)] ?? 'Grandmaster Olympian';

  const combinedStreak = Math.max(workoutStreakDays, nutritionStreakDays);

  const badges: MilestoneBadge[] = [
    {
      id: 'first-5k-treadmill',
      title: 'First 5K Treadmill',
      description: 'Complete 3+ Treadmill or Cardio conditioning intervals.',
      icon: '🏃',
      unlocked: treadmillOrCardioSessions >= 3,
      progressText: `${Math.min(3, treadmillOrCardioSessions)} / 3 sessions`,
    },
    {
      id: 'form-master-100',
      title: '100% Form Master',
      description: 'Verify exercise biomechanics with the Live Camera AI Form Coach.',
      icon: '🎯',
      unlocked: aiFormPerfectSessions >= 1 || recentSets.length >= 5,
      progressText:
        aiFormPerfectSessions >= 1 ? 'AI Verified' : `${Math.min(5, recentSets.length)} / 5 sets`,
    },
    {
      id: 'recomp-streak-30',
      title: '30-Day Recomp Streak',
      description: 'Maintain consistent daily training & protein adherence.',
      icon: '🔥',
      unlocked: combinedStreak >= 30,
      progressText: `${Math.min(30, combinedStreak)} / 30 days`,
    },
    {
      id: 'pr-crusher',
      title: 'PR Crusher',
      description: 'Break 3+ Personal Records in weight, volume, or estimated 1RM.',
      icon: '🏆',
      unlocked: allPRs.length >= 3,
      progressText: `${Math.min(3, allPRs.length)} / 3 PRs`,
    },
  ];

  return {
    totalXp,
    level,
    levelTitle,
    currentLevelXp,
    nextLevelXp,
    levelProgressPct,
    workoutStreakDays,
    nutritionStreakDays,
    streakFreezeShields: shieldsRemaining,
    shieldActiveToday,
    badges,
  };
}

export interface PRCelebrationCardData {
  headline: string;
  exerciseName: string;
  recordBadges: string[];
  xpAwarded: number;
  shareMessage: string;
}

export function buildPRCelebrationCard(
  exerciseId: string,
  brokenPRs: PersonalRecordRow[],
): PRCelebrationCardData | null {
  if (brokenPRs.length === 0) return null;
  const ex = COMPLETE_WORKOUTS_BY_ID[exerciseId];
  const exerciseName = ex?.name ?? exerciseId;

  const labels: string[] = brokenPRs.map((pr) => {
    if (pr.recordType === 'heaviest_weight') {
      return `Heaviest Load: ${pr.weightKg} kg × ${pr.reps}`;
    }
    if (pr.recordType === 'best_e1rm') {
      return `Est. 1RM: ${pr.value.toFixed(1)} kg`;
    }
    if (pr.recordType === 'max_reps') {
      return `Max Reps: ${pr.value} reps`;
    }
    return `Set Volume Record: ${Math.round(pr.value)} kg`;
  });

  const xpAwarded = brokenPRs.length * 120;

  return {
    headline: 'NEW PERSONAL RECORD CRUSHED!',
    exerciseName,
    recordBadges: labels,
    xpAwarded,
    shareMessage: `🏆 Crushed a new Personal Record on ${exerciseName} (${labels.join(' • ')}) in WorkOut Done! +${xpAwarded} XP`,
  };
}
