export interface WeightEntry {
  loggedOn: string; // YYYY-MM-DD
  weightKg: number;
}

export interface WeightTrendPoint {
  loggedOn: string;
  weightKg: number;
  movingAvgKg: number;
}

export interface CompletedSetSummary {
  completedAt: string; // ISO timestamp
  weightKg: number;
  reps: number;
  durationSec: number;
}

export interface DailyVolumeBar {
  isoDate: string;
  dayLabel: string;
  volumeKg: number;
  setsCount: number;
}

export interface DailyMacroSummary {
  loggedOn: string; // YYYY-MM-DD
  calories: number;
  proteinG: number;
}

const SHORT_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

export function computeWeightMovingAverage(
  entries: WeightEntry[],
  windowDays = 7,
): WeightTrendPoint[] {
  const sorted = [...entries].sort((a, b) => a.loggedOn.localeCompare(b.loggedOn));
  return sorted.map((entry, idx) => {
    const start = Math.max(0, idx - (windowDays - 1));
    const slice = sorted.slice(start, idx + 1);
    const sum = slice.reduce((acc, p) => acc + p.weightKg, 0);
    return {
      loggedOn: entry.loggedOn,
      weightKg: entry.weightKg,
      movingAvgKg: Math.round((sum / slice.length) * 100) / 100,
    };
  });
}

export function computeLast7DaysVolume(
  sets: CompletedSetSummary[],
  referenceDateIso: string,
): DailyVolumeBar[] {
  const [y = 2026, m = 1, d = 1] = referenceDateIso.split('-').map(Number);
  const anchor = new Date(y, m - 1, d);
  const buckets = new Map<string, { volumeKg: number; setsCount: number; label: string }>();
  const orderedDates: string[] = [];

  for (let offset = 6; offset >= 0; offset--) {
    const dt = new Date(anchor);
    dt.setDate(anchor.getDate() - offset);
    const iso = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
    orderedDates.push(iso);
    buckets.set(iso, {
      volumeKg: 0,
      setsCount: 0,
      label: SHORT_DAYS[dt.getDay()] ?? 'Day',
    });
  }

  for (const s of sets) {
    const iso = s.completedAt.slice(0, 10);
    const bucket = buckets.get(iso);
    if (!bucket) continue;
    bucket.setsCount += 1;
    // Bodyweight/timed sets contribute baseline 1x rep equivalent if weight is 0 so cardio/calisthenics still show activity
    const load = s.weightKg > 0 ? s.weightKg * Math.max(1, s.reps) : Math.max(10, s.reps * 5 + s.durationSec * 0.5);
    bucket.volumeKg = Math.round((bucket.volumeKg + load) * 10) / 10;
  }

  return orderedDates.map((iso) => {
    const b = buckets.get(iso)!;
    return {
      isoDate: iso,
      dayLabel: b.label,
      volumeKg: b.volumeKg,
      setsCount: b.setsCount,
    };
  });
}

// Counts consecutive days ending on referenceDateIso (or yesterday if today isn't logged yet) where
// calories are within ±10% of target AND protein >= 90% of target.
export function computeNutritionAdherenceStreak(
  days: DailyMacroSummary[],
  targetCalories: number,
  targetProteinG: number,
  referenceDateIso: string,
): number {
  if (targetCalories <= 0 || targetProteinG <= 0 || days.length === 0) return 0;
  const map = new Map<string, DailyMacroSummary>();
  for (const d of days) map.set(d.loggedOn, d);

  const isAdherent = (summary: DailyMacroSummary | undefined): boolean => {
    if (!summary || summary.calories <= 0) return false;
    const calRatio = Math.abs(summary.calories - targetCalories) / targetCalories;
    const protRatio = summary.proteinG / targetProteinG;
    return calRatio <= 0.1 && protRatio >= 0.9;
  };

  const [y = 2026, m = 1, d = 1] = referenceDateIso.split('-').map(Number);
  const cursor = new Date(y, m - 1, d);
  const toIso = (dt: Date): string =>
    `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;

  if (!isAdherent(map.get(toIso(cursor)))) {
    cursor.setDate(cursor.getDate() - 1);
  }

  let streak = 0;
  for (let i = 0; i < 366; i++) {
    const iso = toIso(cursor);
    if (isAdherent(map.get(iso))) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

export function computeGoalProgressPct(
  startWeightKg: number,
  currentWeightKg: number,
  targetWeightKg: number,
): number {
  const totalSpan = targetWeightKg - startWeightKg;
  if (Math.abs(totalSpan) < 0.2) return 100;
  const achieved = currentWeightKg - startWeightKg;
  const raw = (achieved / totalSpan) * 100;
  return Math.round(Math.min(100, Math.max(0, raw)));
}
