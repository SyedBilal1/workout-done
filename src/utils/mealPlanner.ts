import {
  FOODS_BY_ID,
  sumNutrients,
  type CuisineRegion,
  type FoodItem,
  type NutrientsPer100g,
} from '@/data/foods';
import {
  MEAL_SLOT_SHARES,
  MEAL_TEMPLATES,
  type MealSlot,
} from '@/data/mealTemplates';
import { adjustCustomDiet } from './dietAdjuster';
import type { Gender } from './biometrics';

export interface PlannedMealFood {
  food: FoodItem;
  grams: number;
  calories: number;
  proteinG: number;
}

export interface PlannedMeal {
  slot: MealSlot;
  slotLabel: string;
  templateId: string;
  title: string;
  cuisine: CuisineRegion;
  items: PlannedMealFood[];
  totals: NutrientsPer100g;
}

export interface DailyMealPlan {
  isoDate: string;
  cuisine: CuisineRegion;
  meals: PlannedMeal[];
  dayTotals: NutrientsPer100g;
}

function hashDateSeed(isoDate: string, salt: string): number {
  const s = `${isoDate}:${salt}`;
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

const ORDERED_SLOTS: MealSlot[] = ['breakfast', 'lunch', 'pre_workout', 'post_workout', 'dinner'];

export function generateDailyMealPlan(params: {
  isoDate: string;
  calories: number;
  proteinG: number;
  fiberG: number;
  gender: Gender;
  age: number;
  cuisine?: CuisineRegion;
}): DailyMealPlan {
  const cuisine = params.cuisine ?? 'global';

  // Pick one template per slot deterministically by date + cuisine
  const chosen = ORDERED_SLOTS.map((slot) => {
    const regional = MEAL_TEMPLATES.filter((t) => t.slot === slot && t.cuisine === cuisine);
    const pool = regional.length > 0 ? regional : MEAL_TEMPLATES.filter((t) => t.slot === slot);
    const idx = hashDateSeed(params.isoDate, `${cuisine}:${slot}`) % pool.length;
    return pool[idx]!;
  });

  // Collect all unique foods across the day's 5 meals, weighting preferred grams by slot share
  const foodOccurrences = new Map<string, number>();
  for (const tpl of chosen) {
    for (const fid of tpl.foodIds) {
      foodOccurrences.set(fid, (foodOccurrences.get(fid) ?? 0) + 1);
    }
  }

  const uniqueInputs = Array.from(foodOccurrences.entries()).map(([foodId, count]) => {
    const f = FOODS_BY_ID[foodId];
    return {
      foodId,
      preferredGrams: (f?.servingGrams ?? 100) * count,
    };
  });

  const solved = adjustCustomDiet(uniqueInputs, {
    calories: params.calories,
    proteinG: params.proteinG,
    fiberG: params.fiberG,
    gender: params.gender,
    age: params.age,
  });

  const gramsByFoodId = new Map<string, number>();
  for (const p of solved.portions) {
    gramsByFoodId.set(p.food.id, p.adjustedGrams);
  }

  const meals: PlannedMeal[] = chosen.map((tpl) => {
    const items: PlannedMealFood[] = [];
    for (const fid of tpl.foodIds) {
      const food = FOODS_BY_ID[fid];
      if (!food) continue;
      const count = foodOccurrences.get(fid) ?? 1;
      const totalGrams = gramsByFoodId.get(fid) ?? food.servingGrams;
      const grams = Math.max(10, Math.round(totalGrams / count / 5) * 5);
      items.push({
        food,
        grams,
        calories: Math.round((food.per100g.calories * grams) / 100),
        proteinG: Math.round(((food.per100g.proteinG * grams) / 100) * 10) / 10,
      });
    }

    // Attach any solver complementary additions to Dinner or Post-Workout so daily totals stay exact
    if (tpl.slot === 'post_workout') {
      for (const add of solved.complementaryAdditions) {
        if (!foodOccurrences.has(add.food.id)) {
          items.push({
            food: add.food,
            grams: add.adjustedGrams,
            calories: Math.round((add.food.per100g.calories * add.adjustedGrams) / 100),
            proteinG: Math.round(((add.food.per100g.proteinG * add.adjustedGrams) / 100) * 10) / 10,
          });
        }
      }
    }

    const totals = sumNutrients(items.map((it) => ({ food: it.food, grams: it.grams })));
    return {
      slot: tpl.slot,
      slotLabel: MEAL_SLOT_SHARES[tpl.slot].label,
      templateId: tpl.id,
      title: tpl.title,
      cuisine: tpl.cuisine,
      items,
      totals,
    };
  });

  const allMealItems = meals.flatMap((m) => m.items.map((i) => ({ food: i.food, grams: i.grams })));
  const dayTotals = sumNutrients(allMealItems);

  return {
    isoDate: params.isoDate,
    cuisine,
    meals,
    dayTotals,
  };
}
