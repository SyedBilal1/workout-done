import { clamp } from './units';

export type Gender = 'male' | 'female';

export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'athlete';

export type FitnessGoal = 'recomp' | 'fat_loss' | 'lean_gain' | 'endurance';

export type BmiZone = 'underweight' | 'healthy' | 'overweight' | 'obese';

export interface BiometricProfileInput {
  gender: Gender;
  age: number;
  heightCm: number;
  weightKg: number;
  targetWeightKg: number;
  activityLevel: ActivityLevel;
  goal: FitnessGoal;
}

export interface ActionMilestone {
  order: number;
  title: string;
  targetWeightKg: number;
  estimatedWeek: number;
  detail: string;
}

export interface BiometricReport {
  bmi: number;
  bmiZone: BmiZone;
  bmiZoneLabel: string;
  bmr: number;
  tdee: number;
  healthyWeightRangeKg: { min: number; max: number };
  leanBodyMassKg: number;
  estimatedBodyFatPct: number;
  dailyCalorieTarget: number;
  calorieDeltaFromTdee: number;
  proteinGrams: number;
  proteinPerKgRef: number;
  proteinRefWeightKg: number;
  carbsGrams: number;
  fatGrams: number;
  fiberGrams: number;
  waterTargetMl: number;
  weeklyWeightChangeKg: number;
  estimatedWeeksToTarget: number;
  aggressiveRateWarning: boolean;
  calorieFloorApplied: boolean;
  headline: string;
  calorieExplanation: string;
  proteinExplanation: string;
  projectionExplanation: string;
  milestones: ActionMilestone[];
}

export const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  athlete: 1.9,
};

export const ACTIVITY_LABELS: Record<ActivityLevel, { title: string; subtitle: string }> = {
  sedentary: { title: 'Sedentary', subtitle: 'Desk job, <4,000 steps/day' },
  light: { title: 'Lightly Active', subtitle: '1–2 workouts or 6,000 steps/day' },
  moderate: { title: 'Moderately Active', subtitle: '3–4 structured workouts/week' },
  active: { title: 'Very Active', subtitle: '5–6 intense sessions/week' },
  athlete: { title: 'Athlete', subtitle: 'Daily training or physical labor' },
};

export const GOAL_LABELS: Record<FitnessGoal, { title: string; subtitle: string }> = {
  recomp: {
    title: 'Lose Fat + Gain Muscle',
    subtitle: 'Controlled deficit + high protein for simultaneous recomposition',
  },
  fat_loss: {
    title: 'Fat Loss',
    subtitle: 'Sustainable 20% energy deficit preserving lean tissue',
  },
  lean_gain: {
    title: 'Lean Muscle Gain',
    subtitle: 'Clean +250 kcal surplus maximizing hypertrophy with minimal fat',
  },
  endurance: {
    title: 'Endurance & Conditioning',
    subtitle: 'Glycogen-supported fueling for aerobic & HIIT output',
  },
};

export function classifyBmi(bmi: number): { zone: BmiZone; label: string } {
  if (bmi < 18.5) return { zone: 'underweight', label: 'Underweight' };
  if (bmi < 25) return { zone: 'healthy', label: 'Healthy' };
  if (bmi < 30) return { zone: 'overweight', label: 'Overweight' };
  return { zone: 'obese', label: 'Obese' };
}

export function calculateBmi(weightKg: number, heightCm: number): number {
  const heightM = clamp(heightCm, 100, 250) / 100;
  const w = clamp(weightKg, 30, 300);
  return Math.round((w / (heightM * heightM)) * 10) / 10;
}

// Mifflin-St Jeor (1990) resting energy expenditure
export function calculateBmr(gender: Gender, weightKg: number, heightCm: number, age: number): number {
  const w = clamp(weightKg, 30, 300);
  const h = clamp(heightCm, 100, 250);
  const a = clamp(age, 16, 95);
  const s = gender === 'male' ? 5 : -161;
  return Math.round(10 * w + 6.25 * h - 5 * a + s);
}

// Boer (1984) lean body mass formula — accurate across normal and elevated BMI
export function calculateBoerLeanBodyMass(gender: Gender, weightKg: number, heightCm: number): number {
  const raw =
    gender === 'male'
      ? 0.407 * weightKg + 0.267 * heightCm - 19.2
      : 0.252 * weightKg + 0.473 * heightCm - 48.3;
  const bounded = clamp(raw, weightKg * 0.42, weightKg * 0.94);
  return Math.round(bounded * 10) / 10;
}

export function calculateHealthyWeightRange(heightCm: number): { min: number; max: number } {
  const h2 = Math.pow(clamp(heightCm, 100, 250) / 100, 2);
  return {
    min: Math.round(18.5 * h2 * 10) / 10,
    max: Math.round(24.9 * h2 * 10) / 10,
  };
}

export function computeBiometrics(input: BiometricProfileInput): BiometricReport {
  const age = clamp(Math.round(input.age), 16, 95);
  const heightCm = clamp(input.heightCm, 120, 235);
  const weightKg = clamp(input.weightKg, 35, 260);
  const healthyRange = calculateHealthyWeightRange(heightCm);
  const targetWeightKg = clamp(input.targetWeightKg, 35, 240);

  const bmi = calculateBmi(weightKg, heightCm);
  const { zone: bmiZone, label: bmiZoneLabel } = classifyBmi(bmi);
  const bmr = calculateBmr(input.gender, weightKg, heightCm, age);
  const tdee = Math.round(bmr * ACTIVITY_MULTIPLIERS[input.activityLevel]);
  const leanBodyMassKg = calculateBoerLeanBodyMass(input.gender, weightKg, heightCm);

  // Deurenberg (1991) adult body fat estimate, cross-clamped for physiological plausibility
  const sexFactor = input.gender === 'male' ? 1 : 0;
  const rawBf = 1.2 * bmi + 0.23 * age - 10.8 * sexFactor - 5.4;
  const estimatedBodyFatPct = Math.round(clamp(rawBf, input.gender === 'male' ? 5 : 12, 55) * 10) / 10;

  let desiredDelta = 0;
  let headline = '';

  if (input.goal === 'recomp') {
    if (bmi >= 25) {
      // Scale controlled deficit 350 -> 500 kcal across BMI 25..32
      const t = clamp((bmi - 25) / 7, 0, 1);
      desiredDelta = -Math.round(350 + t * 150);
      headline = 'Body Recomposition: Controlled Fat-Loss Deficit + High Protein';
    } else if (bmi < 18.5) {
      desiredDelta = 275;
      headline = 'Body Recomposition: Lean Mass Restoration Surplus';
    } else {
      desiredDelta = targetWeightKg < weightKg - 1.5 ? -250 : 0;
      headline = 'Body Recomposition: Maintenance / Micro-Cut Partitioning';
    }
  } else if (input.goal === 'fat_loss') {
    if (bmi < 18.5) {
      desiredDelta = 200;
      headline = 'Safety Override: Underweight BMI — Gentle Surplus Recommended';
    } else {
      desiredDelta = -Math.min(750, Math.max(350, Math.round(tdee * 0.2)));
      headline = 'Structured Fat Loss: 20% Energy Deficit with Lean Mass Protection';
    }
  } else if (input.goal === 'lean_gain') {
    if (bmi >= 30) {
      desiredDelta = -450;
      headline = 'Recomposition Phase First: Improve Insulin Sensitivity Before Surplus';
    } else if (bmi >= 26.5) {
      desiredDelta = 0;
      headline = 'Maintenance Recomposition: Build Muscle Without Adding Adipose Tissue';
    } else {
      desiredDelta = 250;
      headline = 'Lean Hypertrophy: Controlled +250 kcal Anabolic Surplus';
    }
  } else {
    desiredDelta = bmi >= 25 ? -300 : 0;
    headline =
      bmi >= 25
        ? 'Endurance Recomposition: Light Deficit with High Glycogen Support'
        : 'Endurance Fueling: Energy-Matched Performance Intake';
  }

  const sexCalorieFloor = input.gender === 'male' ? 1500 : 1200;
  const safetyFloor = Math.max(bmr, sexCalorieFloor);
  const rawCalories = tdee + desiredDelta;
  const calorieFloorApplied = desiredDelta < 0 && rawCalories < safetyFloor;
  const dailyCalorieTarget = desiredDelta < 0 ? Math.max(safetyFloor, rawCalories) : rawCalories;
  const calorieDeltaFromTdee = dailyCalorieTarget - tdee;

  // Protein reference weight: prevents over-prescribing on high adiposity while honoring target/lean mass
  const proteinRefWeightKg =
    bmi >= 25
      ? Math.max(leanBodyMassKg, Math.min(targetWeightKg, healthyRange.max))
      : Math.max(leanBodyMassKg, weightKg);

  const proteinPerKgRef = calorieDeltaFromTdee < -100 ? 2.2 : calorieDeltaFromTdee <= 100 ? 2.0 : 1.85;
  const proteinGrams = Math.round(proteinRefWeightKg * proteinPerKgRef);

  const fatShare = input.goal === 'endurance' ? 0.25 : 0.27;
  const minFatGrams = Math.round(weightKg * 0.65);
  const fatGrams = Math.max(minFatGrams, Math.round((dailyCalorieTarget * fatShare) / 9));

  const remainingKcal = Math.max(200, dailyCalorieTarget - proteinGrams * 4 - fatGrams * 9);
  const carbsGrams = Math.round(remainingKcal / 4);
  const fiberGrams = clamp(Math.round((dailyCalorieTarget / 1000) * 14), 22, 45);
  const waterTargetMl = Math.round((weightKg * 35 + (input.activityLevel === 'active' || input.activityLevel === 'athlete' ? 500 : 250)) / 50) * 50;

  // 7,700 kcal per kg adipose tissue equivalent
  const weeklyWeightChangeKg = Math.round(((calorieDeltaFromTdee * 7) / 7700) * 100) / 100;
  const aggressiveRateWarning = weeklyWeightChangeKg < 0 && Math.abs(weeklyWeightChangeKg) > weightKg * 0.01;

  const weightDiff = targetWeightKg - weightKg;
  let estimatedWeeksToTarget = 0;
  if (Math.abs(weightDiff) >= 0.4 && Math.abs(weeklyWeightChangeKg) >= 0.08 && Math.sign(weightDiff) === Math.sign(weeklyWeightChangeKg)) {
    estimatedWeeksToTarget = Math.max(1, Math.ceil(Math.abs(weightDiff) / Math.abs(weeklyWeightChangeKg)));
  } else if (Math.abs(weightDiff) >= 0.4) {
    estimatedWeeksToTarget = Math.ceil(Math.abs(weightDiff) / 0.4);
  }

  const deficitAbs = Math.abs(calorieDeltaFromTdee);
  const calorieExplanation =
    calorieDeltaFromTdee < 0
      ? `Your TDEE is ${tdee} kcal/day. Eating ${dailyCalorieTarget} kcal creates a controlled ${deficitAbs} kcal/day deficit${calorieFloorApplied ? ' (clamped at your BMR safety floor)' : ''} so stored body fat supplies energy while progressive resistance training drives muscle hypertrophy.`
      : calorieDeltaFromTdee > 0
        ? `Your TDEE is ${tdee} kcal/day. Eating ${dailyCalorieTarget} kcal (+${calorieDeltaFromTdee} kcal/day) supplies the exact energy required to synthesize new contractile muscle tissue without excess fat spillover.`
        : `Your TDEE is ${tdee} kcal/day. Eating at ${dailyCalorieTarget} kcal maintenance fuels high training volume while gradually trading fat mass for lean muscle.`;

  const proteinExplanation = `Target ${proteinGrams}g protein/day (${proteinPerKgRef.toFixed(1)}g/kg across ${proteinRefWeightKg.toFixed(1)}kg reference lean/target mass), split into 4 feedings of ~${Math.round(proteinGrams / 4)}g to maximally stimulate muscle protein synthesis (MPS) and prevent lean tissue catabolism.`;

  const projectionExplanation =
    weeklyWeightChangeKg < 0
      ? `Projected net change: ${Math.abs(weeklyWeightChangeKg).toFixed(2)} kg/week fat loss (~${(Math.abs(weeklyWeightChangeKg) * 4).toFixed(1)} kg/month) while adding beginner/intermediate lean mass.${estimatedWeeksToTarget > 0 ? ` Estimated ${estimatedWeeksToTarget} weeks to reach ${targetWeightKg.toFixed(1)} kg.` : ''}`
      : weeklyWeightChangeKg > 0
        ? `Projected lean gain rate: +${weeklyWeightChangeKg.toFixed(2)} kg/week (~+${(weeklyWeightChangeKg * 4).toFixed(1)} kg/month).${estimatedWeeksToTarget > 0 ? ` Estimated ${estimatedWeeksToTarget} weeks to reach ${targetWeightKg.toFixed(1)} kg.` : ''}`
        : `Body weight stays stable near ${weightKg.toFixed(1)} kg while waist circumference drops and strength lifts climb week over week.`;

  const milestones = buildMilestones({
    weightKg,
    targetWeightKg,
    healthyMaxKg: healthyRange.max,
    weeklyRateKg: weeklyWeightChangeKg,
    proteinGrams,
  });

  return {
    bmi,
    bmiZone,
    bmiZoneLabel,
    bmr,
    tdee,
    healthyWeightRangeKg: healthyRange,
    leanBodyMassKg,
    estimatedBodyFatPct,
    dailyCalorieTarget,
    calorieDeltaFromTdee,
    proteinGrams,
    proteinPerKgRef,
    proteinRefWeightKg: Math.round(proteinRefWeightKg * 10) / 10,
    carbsGrams,
    fatGrams,
    fiberGrams,
    waterTargetMl,
    weeklyWeightChangeKg,
    estimatedWeeksToTarget,
    aggressiveRateWarning,
    calorieFloorApplied,
    headline,
    calorieExplanation,
    proteinExplanation,
    projectionExplanation,
    milestones,
  };
}

function buildMilestones(params: {
  weightKg: number;
  targetWeightKg: number;
  healthyMaxKg: number;
  weeklyRateKg: number;
  proteinGrams: number;
}): ActionMilestone[] {
  const { weightKg, targetWeightKg, healthyMaxKg, weeklyRateKg, proteinGrams } = params;
  const speed = Math.max(0.25, Math.abs(weeklyRateKg) || 0.4);
  const items: ActionMilestone[] = [];

  items.push({
    order: 1,
    title: 'Metabolic & Protein Lock-In',
    targetWeightKg: Math.round((weightKg + (targetWeightKg < weightKg ? -0.8 : 0.4)) * 10) / 10,
    estimatedWeek: 2,
    detail: `Hit ${proteinGrams}g protein + 3 resistance sessions/week for 14 consecutive days.`,
  });

  if (targetWeightKg < weightKg - 1.5) {
    const fivePctWeight = Math.round(weightKg * 0.95 * 10) / 10;
    const checkpoint1 = Math.max(targetWeightKg, fivePctWeight);
    items.push({
      order: 2,
      title: '5% Body-Weight Recomp Checkpoint',
      targetWeightKg: checkpoint1,
      estimatedWeek: Math.max(3, Math.ceil((weightKg - checkpoint1) / speed)),
      detail: 'Clinically meaningful visceral fat reduction; re-test 5RM compound lifts.',
    });

    if (weightKg > healthyMaxKg && healthyMaxKg >= targetWeightKg) {
      items.push({
        order: 3,
        title: 'Enter Healthy BMI (<25.0) Zone',
        targetWeightKg: healthyMaxKg,
        estimatedWeek: Math.max(4, Math.ceil((weightKg - healthyMaxKg) / speed)),
        detail: 'Cross into the WHO Healthy BMI zone; recalculate TDEE for updated body mass.',
      });
    }

    items.push({
      order: items.length + 1,
      title: 'Target Weight & Reverse-to-Maintenance',
      targetWeightKg,
      estimatedWeek: Math.max(5, Math.ceil((weightKg - targetWeightKg) / speed)),
      detail: 'Add +150 kcal/week back toward new TDEE while keeping protein anchored.',
    });
  } else if (targetWeightKg > weightKg + 1.5) {
    const mid = Math.round(((weightKg + targetWeightKg) / 2) * 10) / 10;
    items.push({
      order: 2,
      title: 'Mid-Cycle Hypertrophy Audit',
      targetWeightKg: mid,
      estimatedWeek: Math.max(4, Math.ceil((mid - weightKg) / speed)),
      detail: 'Verify progressive overload (+5–10% volume) across compound pushes, pulls, and squats.',
    });
    items.push({
      order: 3,
      title: 'Goal Lean Mass Reached',
      targetWeightKg,
      estimatedWeek: Math.max(6, Math.ceil((targetWeightKg - weightKg) / speed)),
      detail: 'Hold maintenance for 4 weeks to consolidate newly built contractile tissue.',
    });
  } else {
    items.push({
      order: 2,
      title: '6-Week Strength-to-Weight Upgrade',
      targetWeightKg,
      estimatedWeek: 6,
      detail: 'Increase estimated 1RM by 8–12% at stable body weight.',
    });
    items.push({
      order: 3,
      title: '12-Week Body Recomposition Cycle',
      targetWeightKg,
      estimatedWeek: 12,
      detail: 'Compare waist measurement and training volume chart to lock in recomposition gains.',
    });
  }

  return items;
}
