import {
  FOODS,
  FOODS_BY_ID,
  dietAllowedSet,
  sumNutrients,
  type DietCompatibility,
  type FoodItem,
  type NutrientsPer100g,
} from '@/data/foods';
import {
  NUTRIENT_DEFINITIONS,
  getDailyRda,
  type MicronutrientKey,
} from '@/data/rda';
import type { Gender } from './biometrics';
import { clamp } from './units';

export interface CustomDietInputItem {
  foodId: string;
  preferredGrams?: number;
}

export interface DietTargets {
  calories: number;
  proteinG: number;
  fiberG: number;
  gender: Gender;
  age: number;
}

export interface AdjustedFoodPortion {
  food: FoodItem;
  originalGrams: number;
  adjustedGrams: number;
  servings: number;
  isComplementaryAddition: boolean;
  reason?: string;
}

export interface MicronutrientGapRecommendation {
  nutrientKey: MicronutrientKey;
  nutrientName: string;
  unit: 'mcg' | 'mg';
  currentAmount: number;
  rdaAmount: number;
  percentOfRda: number;
  recommendedFood: FoodItem;
  recommendedGrams: number;
  note?: string;
}

export interface DietAdjustmentResult {
  inferredDiet: DietCompatibility;
  portions: AdjustedFoodPortion[];
  beforeTotals: NutrientsPer100g;
  afterTotals: NutrientsPer100g;
  calorieErrorPct: number;
  proteinErrorPct: number;
  withinThreePercentMargin: boolean;
  complementaryAdditions: AdjustedFoodPortion[];
  micronutrientGaps: MicronutrientGapRecommendation[];
  summaryNotes: string[];
}

export function inferDietCompatibility(foods: FoodItem[]): DietCompatibility {
  if (foods.length === 0) return 'omnivore';
  let hasOmnivore = false;
  let hasPescatarian = false;
  let hasVegetarian = false;
  for (const f of foods) {
    if (f.diet === 'omnivore') hasOmnivore = true;
    else if (f.diet === 'pescatarian') hasPescatarian = true;
    else if (f.diet === 'vegetarian') hasVegetarian = true;
  }
  if (hasOmnivore) return 'omnivore';
  if (hasPescatarian) return 'pescatarian';
  if (hasVegetarian) return 'vegetarian';
  return 'vegan';
}

function roundTo5g(grams: number, minG: number, maxG: number): number {
  const r = Math.round(grams / 5) * 5;
  return clamp(r, Math.max(5, Math.round(minG / 5) * 5), Math.round(maxG / 5) * 5);
}

interface SolverEntry {
  food: FoodItem;
  prefGrams: number;
  minGrams: number;
  maxGrams: number;
  isAddition: boolean;
  reason?: string;
}

function solvePortions(entries: SolverEntry[], targets: DietTargets): number[] {
  const n = entries.length;
  if (n === 0) return [];

  const targetCal = Math.max(800, targets.calories);
  const targetProt = Math.max(40, targets.proteinG);
  const targetFib = Math.max(15, targets.fiberG);

  const g = entries.map((e) => clamp(e.prefGrams, e.minGrams, e.maxGrams));

  // Projected gradient descent on normalized weighted squared error
  const wCal = 1.0;
  const wProt = 1.65;
  const wFib = 0.22;
  const wReg = 0.015;

  for (let iter = 0; iter < 420; iter++) {
    let cal = 0;
    let prot = 0;
    let fib = 0;
    for (let i = 0; i < n; i++) {
      const p = entries[i]!.food.per100g;
      const factor = g[i]! / 100;
      cal += p.calories * factor;
      prot += p.proteinG * factor;
      fib += p.fiberG * factor;
    }

    const rCal = (cal - targetCal) / targetCal;
    const rProt = (prot - targetProt) / targetProt;
    const rFib = fib < targetFib ? (fib - targetFib) / targetFib : 0;

    const step = 18 / (1 + iter * 0.035);
    for (let i = 0; i < n; i++) {
      const e = entries[i]!;
      const p = e.food.per100g;
      const dCal = p.calories / 100 / targetCal;
      const dProt = p.proteinG / 100 / targetProt;
      const dFib = p.fiberG / 100 / targetFib;
      const reg = (g[i]! - e.prefGrams) / Math.max(50, e.prefGrams);

      const grad =
        2 * wCal * rCal * dCal +
        2 * wProt * rProt * dProt +
        2 * wFib * rFib * dFib +
        2 * wReg * reg * (1 / Math.max(50, e.prefGrams));

      g[i] = clamp(g[i]! - step * 120 * grad, e.minGrams, e.maxGrams);
    }
  }

  const rounded = g.map((val, i) => {
    const e = entries[i]!;
    return roundTo5g(val, e.minGrams, e.maxGrams);
  });

  // Coordinate 5g fine-tune pass to lock calories & protein strictly inside ±3% when feasible
  for (let sweep = 0; sweep < 80; sweep++) {
    const totals = sumNutrients(
      rounded.map((grams, idx) => ({ food: entries[idx]!.food, grams })),
    );
    const calErr = Math.abs(totals.calories - targetCal) / targetCal;
    const protErr = Math.abs(totals.proteinG - targetProt) / targetProt;
    if (calErr <= 0.025 && protErr <= 0.025) break;

    let bestIdx = -1;
    let bestDelta = 0;
    let bestScore = calErr * calErr + 1.5 * protErr * protErr;

    for (let i = 0; i < n; i++) {
      const e = entries[i]!;
      for (const delta of [-5, 5]) {
        const cand = rounded[i]! + delta;
        if (cand < e.minGrams || cand > e.maxGrams) continue;
        const newCal = totals.calories + (e.food.per100g.calories * delta) / 100;
        const newProt = totals.proteinG + (e.food.per100g.proteinG * delta) / 100;
        const ce = Math.abs(newCal - targetCal) / targetCal;
        const pe = Math.abs(newProt - targetProt) / targetProt;
        const score = ce * ce + 1.5 * pe * pe;
        if (score + 1e-7 < bestScore) {
          bestScore = score;
          bestIdx = i;
          bestDelta = delta;
        }
      }
    }
    if (bestIdx === -1) break;
    rounded[bestIdx] = rounded[bestIdx]! + bestDelta;
  }

  return rounded;
}

function pickHighProteinAddition(
  diet: DietCompatibility,
  excludeIds: Set<string>,
): FoodItem | undefined {
  const allowed = dietAllowedSet(diet);
  const candidates = FOODS.filter(
    (f) =>
      allowed.has(f.diet) &&
      !excludeIds.has(f.id) &&
      f.id !== 'nutritional-yeast' &&
      f.per100g.proteinG >= 10,
  );
  // Rank by protein per 100 kcal, slightly favoring whole foods before powders unless needed
  candidates.sort((a, b) => {
    const ratioA = (a.per100g.proteinG / Math.max(30, a.per100g.calories)) * (a.id.includes('isolate') ? 0.92 : 1);
    const ratioB = (b.per100g.proteinG / Math.max(30, b.per100g.calories)) * (b.id.includes('isolate') ? 0.92 : 1);
    return ratioB - ratioA;
  });
  return candidates[0];
}

export function adjustCustomDiet(
  selected: CustomDietInputItem[],
  targets: DietTargets,
  explicitDiet?: DietCompatibility,
): DietAdjustmentResult {
  const validInitial: { food: FoodItem; prefGrams: number }[] = [];
  const seen = new Set<string>();

  for (const item of selected) {
    const food = FOODS_BY_ID[item.foodId];
    if (!food || seen.has(food.id)) continue;
    seen.add(food.id);
    const pref = item.preferredGrams && item.preferredGrams > 0 ? item.preferredGrams : food.servingGrams;
    validInitial.push({ food, prefGrams: pref });
  }

  const inferredDiet = explicitDiet ?? inferDietCompatibility(validInitial.map((v) => v.food));
  const beforeTotals = sumNutrients(
    validInitial.map((v) => ({ food: v.food, grams: v.prefGrams })),
  );

  const entries: SolverEntry[] = validInitial.map((v) => {
    const isDenseFat = v.food.group === 'healthy_fats';
    return {
      food: v.food,
      prefGrams: v.prefGrams,
      minGrams: Math.max(10, v.food.servingGrams * 0.25),
      maxGrams: v.food.servingGrams * (isDenseFat ? 2.2 : 3.5),
      isAddition: false,
    };
  });

  let solvedGrams = solvePortions(entries, targets);
  let afterTotals = sumNutrients(
    solvedGrams.map((grams, i) => ({ food: entries[i]!.food, grams })),
  );

  // Up to 2 complementary additions if protein or calories cannot reach within ±3%
  for (let attempt = 0; attempt < 2; attempt++) {
    const protShortfall = (targets.proteinG - afterTotals.proteinG) / Math.max(1, targets.proteinG);
    const calShortfall = (targets.calories - afterTotals.calories) / Math.max(1, targets.calories);

    if (protShortfall > 0.03) {
      const addition = pickHighProteinAddition(inferredDiet, seen);
      if (!addition) break;
      seen.add(addition.id);
      const missingProtG = Math.max(12, targets.proteinG - afterTotals.proteinG);
      const estGrams = clamp(
        (missingProtG / addition.per100g.proteinG) * 100,
        addition.servingGrams * 0.5,
        addition.servingGrams * 2.5,
      );
      entries.push({
        food: addition,
        prefGrams: estGrams,
        minGrams: Math.max(15, addition.servingGrams * 0.35),
        maxGrams: addition.servingGrams * 3.0,
        isAddition: true,
        reason: `Added to close a ${Math.round(missingProtG)}g protein gap for muscle protein synthesis.`,
      });
      solvedGrams = solvePortions(entries, targets);
      afterTotals = sumNutrients(
        solvedGrams.map((grams, i) => ({ food: entries[i]!.food, grams })),
      );
    } else if (calShortfall > 0.03) {
      // Selected foods maxed out on bounds without enough energy -> add clean carb/whole grain
      const carbFallback = FOODS.find(
        (f) => f.group === 'whole_grains' && !seen.has(f.id),
      );
      if (!carbFallback) break;
      seen.add(carbFallback.id);
      entries.push({
        food: carbFallback,
        prefGrams: carbFallback.servingGrams * 1.5,
        minGrams: carbFallback.servingGrams * 0.4,
        maxGrams: carbFallback.servingGrams * 3.5,
        isAddition: true,
        reason: 'Added clean complex carbohydrates to reach your safe daily energy floor.',
      });
      solvedGrams = solvePortions(entries, targets);
      afterTotals = sumNutrients(
        solvedGrams.map((grams, i) => ({ food: entries[i]!.food, grams })),
      );
    } else {
      break;
    }
  }

  const portions: AdjustedFoodPortion[] = entries.map((e, idx) => {
    const grams = solvedGrams[idx] ?? e.prefGrams;
    return {
      food: e.food,
      originalGrams: e.isAddition ? 0 : Math.round(e.prefGrams),
      adjustedGrams: grams,
      servings: Math.round((grams / e.food.servingGrams) * 100) / 100,
      isComplementaryAddition: e.isAddition,
      reason: e.reason,
    };
  });

  const complementaryAdditions = portions.filter((p) => p.isComplementaryAddition);

  const calorieErrorPct =
    targets.calories > 0
      ? Math.round(((afterTotals.calories - targets.calories) / targets.calories) * 1000) / 10
      : 0;
  const proteinErrorPct =
    targets.proteinG > 0
      ? Math.round(((afterTotals.proteinG - targets.proteinG) / targets.proteinG) * 1000) / 10
      : 0;

  const withinThreePercentMargin =
    Math.abs(calorieErrorPct) <= 3.0 && Math.abs(proteinErrorPct) <= 3.0;

  // Evaluate micronutrient sufficiency (<70% RDA triggers a specific food gram recommendation)
  const rda = getDailyRda(targets.gender, targets.age);
  const allowed = dietAllowedSet(inferredDiet);
  const micronutrientGaps: MicronutrientGapRecommendation[] = [];

  for (const def of NUTRIENT_DEFINITIONS) {
    const rdaVal = rda[def.key];
    const current = afterTotals[def.key];
    const pct = rdaVal > 0 ? Math.round((current / rdaVal) * 100) : 100;
    if (pct < 70) {
      const deficit = Math.max(0.1, rdaVal * 0.85 - current);
      const bestFood = [...FOODS]
        .filter((f) => allowed.has(f.diet) && f.per100g[def.key] > 0)
        .sort((a, b) => {
          const scoreA = a.per100g[def.key] / Math.max(25, a.per100g.calories);
          const scoreB = b.per100g[def.key] / Math.max(25, b.per100g.calories);
          return scoreB - scoreA;
        })[0];

      if (bestFood) {
        const neededGrams = clamp(
          Math.round(((deficit / bestFood.per100g[def.key]) * 100) / 5) * 5,
          15,
          Math.round(bestFood.servingGrams * 2),
        );
        micronutrientGaps.push({
          nutrientKey: def.key,
          nutrientName: def.name,
          unit: def.unit,
          currentAmount: current,
          rdaAmount: rdaVal,
          percentOfRda: pct,
          recommendedFood: bestFood,
          recommendedGrams: neededGrams,
          note: def.supplementNote,
        });
      }
    }
  }

  const summaryNotes: string[] = [];
  if (withinThreePercentMargin) {
    summaryNotes.push(
      `Portions auto-scaled to ${afterTotals.calories} kcal (${calorieErrorPct >= 0 ? '+' : ''}${calorieErrorPct}%) and ${afterTotals.proteinG}g protein (${proteinErrorPct >= 0 ? '+' : ''}${proteinErrorPct}%) — within your ±3% target precision band.`,
    );
  } else {
    summaryNotes.push(
      `Portions scaled as closely as serving bounds allow (${afterTotals.calories} kcal, ${afterTotals.proteinG}g protein). Add one lean protein or complex carb to tighten precision further.`,
    );
  }
  if (complementaryAdditions.length > 0) {
    summaryNotes.push(
      `Added ${complementaryAdditions.map((c) => `${c.adjustedGrams}g ${c.food.name}`).join(' + ')} to meet your muscle-preserving protein/energy requirement.`,
    );
  }
  if (micronutrientGaps.length > 0) {
    summaryNotes.push(
      `${micronutrientGaps.length} micronutrient(s) sit below 70% RDA — review the targeted whole-food boosters below.`,
    );
  }

  return {
    inferredDiet,
    portions,
    beforeTotals,
    afterTotals,
    calorieErrorPct,
    proteinErrorPct,
    withinThreePercentMargin,
    complementaryAdditions,
    micronutrientGaps,
    summaryNotes,
  };
}
