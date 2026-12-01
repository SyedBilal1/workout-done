import { adjustCustomDiet, inferDietCompatibility } from '@/utils/dietAdjuster';
import { generateDailyMealPlan } from '@/utils/mealPlanner';
import { FOODS_BY_ID } from '@/data/foods';

describe('Custom Diet Auto-Adjustment Solver & Meal Planner', () => {
  test('scales balanced whole-food selection within ±3% calories and protein', () => {
    const result = adjustCustomDiet(
      [
        { foodId: 'chicken-breast' },
        { foodId: 'rolled-oats' },
        { foodId: 'brown-rice-cooked' },
        { foodId: 'whole-eggs' },
        { foodId: 'broccoli-steamed' },
        { foodId: 'olive-oil-evoo' },
      ],
      {
        calories: 2150,
        proteinG: 165,
        fiberG: 30,
        gender: 'male',
        age: 30,
      },
    );

    expect(Math.abs(result.calorieErrorPct)).toBeLessThanOrEqual(3.0);
    expect(Math.abs(result.proteinErrorPct)).toBeLessThanOrEqual(3.0);
    expect(result.withinThreePercentMargin).toBe(true);
  });

  test('automatically adds a vegan-compatible protein food when user picks low-protein plant foods', () => {
    const result = adjustCustomDiet(
      [
        { foodId: 'brown-rice-cooked' },
        { foodId: 'sweet-potato-baked' },
        { foodId: 'banana' },
        { foodId: 'avocado' },
      ],
      {
        calories: 1950,
        proteinG: 135,
        fiberG: 28,
        gender: 'female',
        age: 27,
      },
    );

    expect(result.inferredDiet).toBe('vegan');
    expect(result.complementaryAdditions.length).toBeGreaterThanOrEqual(1);
    for (const add of result.complementaryAdditions) {
      expect(add.food.diet).toBe('vegan');
    }
    expect(result.afterTotals.proteinG).toBeGreaterThan(result.beforeTotals.proteinG * 2);
    expect(result.micronutrientGaps.some((g) => g.nutrientKey === 'vitaminDMcg')).toBe(true);
  });

  test('infers diet compatibility hierarchy accurately', () => {
    expect(
      inferDietCompatibility([FOODS_BY_ID['tofu-extra-firm']!, FOODS_BY_ID['lentils-cooked']!]),
    ).toBe('vegan');
    expect(
      inferDietCompatibility([FOODS_BY_ID['tofu-extra-firm']!, FOODS_BY_ID['whole-eggs']!]),
    ).toBe('vegetarian');
    expect(
      inferDietCompatibility([FOODS_BY_ID['salmon-atlantic']!, FOODS_BY_ID['whole-eggs']!]),
    ).toBe('pescatarian');
  });

  test('generates deterministic 5-slot daily meal plans across cuisines', () => {
    const planA = generateDailyMealPlan({
      isoDate: '2026-11-30',
      calories: 2100,
      proteinG: 160,
      fiberG: 30,
      gender: 'male',
      age: 31,
      cuisine: 'south_asian',
    });
    const planB = generateDailyMealPlan({
      isoDate: '2026-11-30',
      calories: 2100,
      proteinG: 160,
      fiberG: 30,
      gender: 'male',
      age: 31,
      cuisine: 'south_asian',
    });
    expect(planA.meals).toHaveLength(5);
    expect(planA.dayTotals.calories).toBe(planB.dayTotals.calories);
    expect(Math.abs(planA.dayTotals.calories - 2100) / 2100).toBeLessThanOrEqual(0.06);
  });
});
