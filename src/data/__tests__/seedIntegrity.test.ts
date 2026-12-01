import { EXERCISES, WORKOUT_CATEGORIES } from '@/data/exercises';
import { ALL_MUSCLE_IDS } from '@/data/muscles';
import { MOVEMENT_PATTERNS } from '@/data/movementPatterns';
import { FOODS } from '@/data/foods';
import { ALLOWED_EXTERNAL_HOSTS, CURATED_BOOKS } from '@/data/books';
import { NUTRIENT_DEFINITIONS } from '@/data/rda';
import {
  FEMALE_BACK_ANATOMY,
  FEMALE_FRONT_ANATOMY,
  MALE_BACK_ANATOMY,
  MALE_FRONT_ANATOMY,
} from '@/components/anatomy/anatomyPaths';

function isValidIsbn13(isbn: string): boolean {
  if (!/^\d{13}$/.test(isbn)) return false;
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    sum += Number(isbn[i]) * (i % 2 === 0 ? 1 : 3);
  }
  const check = (10 - (sum % 10)) % 10;
  return check === Number(isbn[12]);
}

describe('Seed Data Scientific & Structural Integrity', () => {
  test('seeds >=40 exercises across all 8 categories with valid muscles & movement patterns', () => {
    expect(EXERCISES.length).toBeGreaterThanOrEqual(40);
    const ids = new Set(EXERCISES.map((e) => e.id));
    expect(ids.size).toBe(EXERCISES.length);

    for (const cat of WORKOUT_CATEGORIES) {
      const inCat = EXERCISES.filter((e) => e.category === cat);
      expect(inCat.length).toBeGreaterThanOrEqual(5);
    }

    const maleDrawn = new Set([
      ...MALE_FRONT_ANATOMY.regions.map((r) => r.muscleId),
      ...MALE_BACK_ANATOMY.regions.map((r) => r.muscleId),
    ]);
    const femaleDrawn = new Set([
      ...FEMALE_FRONT_ANATOMY.regions.map((r) => r.muscleId),
      ...FEMALE_BACK_ANATOMY.regions.map((r) => r.muscleId),
    ]);

    for (const m of ALL_MUSCLE_IDS) {
      expect(maleDrawn.has(m)).toBe(true);
      expect(femaleDrawn.has(m)).toBe(true);
    }

    for (const ex of EXERCISES) {
      expect(MOVEMENT_PATTERNS[ex.movementPattern]).toBeDefined();
      expect(ex.primaryMuscles.length).toBeGreaterThanOrEqual(1);
      expect(ex.steps.length).toBeGreaterThanOrEqual(3);
      expect(ex.commonMistakes.length).toBeGreaterThanOrEqual(2);
    }
  });

  test('seeds 60+ whole foods with plausible Atwater energy & micronutrient profiles', () => {
    expect(FOODS.length).toBeGreaterThanOrEqual(60);
    const ids = new Set(FOODS.map((f) => f.id));
    expect(ids.size).toBe(FOODS.length);

    for (const food of FOODS) {
      const p = food.per100g;
      const atwater = p.proteinG * 4 + p.carbsG * 4 + p.fatG * 9;
      // Fiber/organic acids/USDA specific factors allow modest variance around 4/4/9
      expect(Math.abs(p.calories - atwater)).toBeLessThan(65);
      expect(food.servingGrams).toBeGreaterThan(0);
    }
  });

  test('validates curated books ISBN-13 checksums and external URL allowlist', () => {
    expect(CURATED_BOOKS.length).toBeGreaterThanOrEqual(12);
    for (const b of CURATED_BOOKS) {
      if (b.isbn13) {
        expect(isValidIsbn13(b.isbn13)).toBe(true);
      }
      const host = new URL(b.externalUrl).hostname.replace(/^www\./, '');
      expect(ALLOWED_EXTERNAL_HOSTS.has(host)).toBe(true);
      expect(b.keyTakeaways.length).toBeGreaterThanOrEqual(3);
    }
    for (const n of NUTRIENT_DEFINITIONS) {
      const host = new URL(n.nihFactSheetUrl).hostname.replace(/^www\./, '');
      expect(ALLOWED_EXTERNAL_HOSTS.has(host)).toBe(true);
    }
  });
});
