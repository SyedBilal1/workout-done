export type PRType = 'heaviest_weight' | 'best_e1rm' | 'max_reps' | 'max_set_volume';

export interface LoggedSetInput {
  exerciseId: string;
  weightKg: number;
  reps: number;
  completedAt: string;
}

export interface PersonalRecordRow {
  exerciseId: string;
  recordType: PRType;
  value: number;
  weightKg: number;
  reps: number;
  achievedAt: string;
}

// Epley (1985) 1RM estimator; exact when reps === 1, capped at 30 reps to avoid divergence
export function estimateOneRepMax(weightKg: number, reps: number): number {
  if (weightKg <= 0 || reps <= 0) return 0;
  if (reps === 1) return Math.round(weightKg * 10) / 10;
  const cappedReps = Math.min(30, reps);
  return Math.round(weightKg * (1 + cappedReps / 30) * 10) / 10;
}

export function evaluateSetForPRs(
  set: LoggedSetInput,
  existing: PersonalRecordRow[],
): PersonalRecordRow[] {
  if (set.reps <= 0) return [];
  const byType = new Map<PRType, PersonalRecordRow>();
  for (const r of existing) {
    if (r.exerciseId === set.exerciseId) {
      byType.set(r.recordType, r);
    }
  }

  const candidates: { type: PRType; value: number }[] = [];
  if (set.weightKg > 0) {
    candidates.push({ type: 'heaviest_weight', value: Math.round(set.weightKg * 100) / 100 });
    candidates.push({ type: 'best_e1rm', value: estimateOneRepMax(set.weightKg, set.reps) });
    candidates.push({
      type: 'max_set_volume',
      value: Math.round(set.weightKg * set.reps * 10) / 10,
    });
  }
  candidates.push({ type: 'max_reps', value: set.reps });

  const broken: PersonalRecordRow[] = [];
  for (const c of candidates) {
    if (c.value <= 0) continue;
    const prev = byType.get(c.type);
    if (!prev || c.value > prev.value) {
      broken.push({
        exerciseId: set.exerciseId,
        recordType: c.type,
        value: c.value,
        weightKg: set.weightKg,
        reps: set.reps,
        achievedAt: set.completedAt,
      });
    }
  }
  return broken;
}
