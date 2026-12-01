import {
  calculateBmi,
  calculateBmr,
  computeBiometrics,
} from '@/utils/biometrics';
import {
  cmToFeetInches,
  feetInchesToCm,
  kgToLbs,
  lbsToKg,
} from '@/utils/units';
import {
  computeGoalProgressPct,
  computeLast7DaysVolume,
  computeNutritionAdherenceStreak,
  computeWeightMovingAverage,
} from '@/utils/analytics';
import { estimateOneRepMax, evaluateSetForPRs } from '@/utils/prs';
import { buildNotificationPlan, DEFAULT_REMINDERS } from '@/utils/reminderPlanner';

describe('Biometrics & Recomposition Engine', () => {
  test('calculates Mifflin-St Jeor BMR and BMI zones accurately', () => {
    // 30yo male, 180cm, 90kg => BMI 27.8 (Overweight), BMR = 900 + 1125 - 150 + 5 = 1880
    expect(calculateBmi(90, 180)).toBe(27.8);
    expect(calculateBmr('male', 90, 180, 30)).toBe(1880);
    // 28yo female, 165cm, 62kg => BMR = 620 + 1031.25 - 140 - 161 = 1350
    expect(calculateBmr('female', 62, 165, 28)).toBe(1350);
  });

  test('prescribes 350-500 kcal deficit + 2.2g/kg protein for overweight recomposition', () => {
    const report = computeBiometrics({
      gender: 'male',
      age: 30,
      heightCm: 180,
      weightKg: 92,
      targetWeightKg: 78,
      activityLevel: 'moderate',
      goal: 'recomp',
    });
    expect(report.bmiZone).toBe('overweight');
    expect(report.calorieDeltaFromTdee).toBeLessThanOrEqual(-350);
    expect(report.calorieDeltaFromTdee).toBeGreaterThanOrEqual(-500);
    expect(report.proteinPerKgRef).toBe(2.2);
    expect(report.proteinGrams).toBe(Math.round(78 * 2.2));
    expect(report.weeklyWeightChangeKg).toBeLessThan(0);
    expect(report.milestones.length).toBeGreaterThanOrEqual(3);
  });

  test('enforces BMR / sex safety floor when deficit would dip too low', () => {
    const report = computeBiometrics({
      gender: 'female',
      age: 42,
      heightCm: 155,
      weightKg: 54,
      targetWeightKg: 49,
      activityLevel: 'sedentary',
      goal: 'fat_loss',
    });
    expect(report.dailyCalorieTarget).toBeGreaterThanOrEqual(Math.max(report.bmr, 1200));
  });

  test('redirects obese lean_gain safely into recomposition deficit first', () => {
    const report = computeBiometrics({
      gender: 'male',
      age: 34,
      heightCm: 175,
      weightKg: 102,
      targetWeightKg: 106,
      activityLevel: 'light',
      goal: 'lean_gain',
    });
    expect(report.bmiZone).toBe('obese');
    expect(report.calorieDeltaFromTdee).toBeLessThan(0);
  });

  test('round-trips unit conversions cleanly', () => {
    expect(lbsToKg(kgToLbs(82.5))).toBeCloseTo(82.5, 5);
    const { feet, inches } = cmToFeetInches(180.34);
    expect(feet).toBe(5);
    expect(inches).toBe(11);
    expect(feetInchesToCm(5, 11)).toBeCloseTo(180.34, 1);
  });
});

describe('PRs, Analytics & Reminder Planner', () => {
  test('evaluates Epley 1RM and detects broken PRs', () => {
    expect(estimateOneRepMax(100, 1)).toBe(100);
    expect(estimateOneRepMax(100, 10)).toBeCloseTo(133.3, 1);

    const broken = evaluateSetForPRs(
      { exerciseId: 'barbell-bench-press', weightKg: 90, reps: 8, completedAt: '2026-11-30T10:00:00Z' },
      [
        {
          exerciseId: 'barbell-bench-press',
          recordType: 'heaviest_weight',
          value: 85,
          weightKg: 85,
          reps: 6,
          achievedAt: '2026-11-20T10:00:00Z',
        },
      ],
    );
    expect(broken.map((b) => b.recordType)).toContain('heaviest_weight');
    expect(broken.map((b) => b.recordType)).toContain('best_e1rm');
  });

  test('computes moving average, 7-day volume, and adherence streaks', () => {
    const ma = computeWeightMovingAverage([
      { loggedOn: '2026-11-28', weightKg: 84 },
      { loggedOn: '2026-11-29', weightKg: 83.4 },
      { loggedOn: '2026-11-30', weightKg: 83.1 },
    ]);
    expect(ma).toHaveLength(3);
    expect(ma[2]!.movingAvgKg).toBeCloseTo(83.5, 2);

    const vol = computeLast7DaysVolume(
      [{ completedAt: '2026-11-30T09:00:00Z', weightKg: 80, reps: 10, durationSec: 0 }],
      '2026-11-30',
    );
    expect(vol).toHaveLength(7);
    expect(vol[6]!.volumeKg).toBe(800);

    const streak = computeNutritionAdherenceStreak(
      [
        { loggedOn: '2026-11-28', calories: 2150, proteinG: 168 },
        { loggedOn: '2026-11-29', calories: 2210, proteinG: 175 },
        { loggedOn: '2026-11-30', calories: 2190, proteinG: 172 },
      ],
      2200,
      170,
      '2026-11-30',
    );
    expect(streak).toBe(3);
    expect(computeGoalProgressPct(90, 84, 78)).toBe(50);
  });

  test('builds bounded iOS-safe notification schedule', () => {
    const plan = buildNotificationPlan(DEFAULT_REMINDERS);
    expect(plan.length).toBeGreaterThan(5);
    expect(plan.length).toBeLessThanOrEqual(60);
  });
});
