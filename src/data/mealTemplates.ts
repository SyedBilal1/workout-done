import type { CuisineRegion } from './foods';

export type MealSlot = 'breakfast' | 'lunch' | 'dinner' | 'pre_workout' | 'post_workout';

export interface MealTemplate {
  id: string;
  slot: MealSlot;
  title: string;
  cuisine: CuisineRegion;
  foodIds: string[];
}

export const MEAL_SLOT_SHARES: Record<MealSlot, { label: string; calorieShare: number }> = {
  breakfast: { label: 'Breakfast', calorieShare: 0.25 },
  lunch: { label: 'Lunch', calorieShare: 0.30 },
  pre_workout: { label: 'Pre-Workout Fuel', calorieShare: 0.08 },
  post_workout: { label: 'Post-Workout MPS', calorieShare: 0.10 },
  dinner: { label: 'Dinner', calorieShare: 0.27 },
};

export const MEAL_TEMPLATES: MealTemplate[] = [
  // Global
  {
    id: 'glb-bf-1',
    slot: 'breakfast',
    title: 'Power Oats, Greek Yogurt & Wild Berries',
    cuisine: 'global',
    foodIds: ['rolled-oats', 'greek-yogurt-nonfat', 'blueberries', 'chia-seeds'],
  },
  {
    id: 'glb-bf-2',
    slot: 'breakfast',
    title: 'Whole Eggs + Whites Scramble on Sprouted Toast',
    cuisine: 'global',
    foodIds: ['whole-eggs', 'egg-whites', 'whole-grain-bread', 'spinach-cooked'],
  },
  {
    id: 'glb-lu-1',
    slot: 'lunch',
    title: 'Roasted Chicken Breast, Quinoa & Steamed Broccoli',
    cuisine: 'global',
    foodIds: ['chicken-breast', 'quinoa-cooked', 'broccoli-steamed', 'olive-oil-evoo'],
  },
  {
    id: 'glb-lu-2',
    slot: 'lunch',
    title: 'Lean Sirloin Bowl with Baked Sweet Potato & Peppers',
    cuisine: 'global',
    foodIds: ['lean-beef-sirloin', 'sweet-potato-baked', 'red-bell-pepper', 'avocado'],
  },
  {
    id: 'glb-dn-1',
    slot: 'dinner',
    title: 'Baked Atlantic Salmon, Russet Potato & Asparagus',
    cuisine: 'global',
    foodIds: ['salmon-atlantic', 'potato-baked-skin', 'asparagus-cooked'],
  },
  {
    id: 'glb-dn-2',
    slot: 'dinner',
    title: 'Roasted Turkey Breast, Brown Rice & Brussels Sprouts',
    cuisine: 'global',
    foodIds: ['turkey-breast', 'brown-rice-cooked', 'brussels-sprouts', 'pumpkin-seeds'],
  },
  // Mediterranean
  {
    id: 'med-bf-1',
    slot: 'breakfast',
    title: 'Mediterranean Greek Yogurt, Walnuts & Kiwi Bowl',
    cuisine: 'mediterranean',
    foodIds: ['greek-yogurt-nonfat', 'rolled-oats', 'walnuts', 'kiwi-green'],
  },
  {
    id: 'med-lu-1',
    slot: 'lunch',
    title: 'Lemon Herb Cod, Chickpea Salad & Olive Oil',
    cuisine: 'mediterranean',
    foodIds: ['cod-baked', 'chickpeas-cooked', 'red-bell-pepper', 'tomatoes-fresh', 'olive-oil-evoo'],
  },
  {
    id: 'med-dn-1',
    slot: 'dinner',
    title: 'Grilled Chicken, Quinoa Tabbouleh & Steamed Spinach',
    cuisine: 'mediterranean',
    foodIds: ['chicken-breast', 'quinoa-cooked', 'spinach-cooked', 'tahini-sesame'],
  },
  // South Asian
  {
    id: 'sa-bf-1',
    slot: 'breakfast',
    title: 'Spiced Masala Eggs, Whole-Wheat Roti & Guava',
    cuisine: 'south_asian',
    foodIds: ['whole-eggs', 'egg-whites', 'whole-wheat-roti', 'guava-fresh'],
  },
  {
    id: 'sa-lu-1',
    slot: 'lunch',
    title: 'Tandoori Chicken Breast, Dal Lentils & Basmati Rice',
    cuisine: 'south_asian',
    foodIds: ['chicken-breast', 'lentils-cooked', 'jasmine-rice-cooked', 'spinach-cooked'],
  },
  {
    id: 'sa-dn-1',
    slot: 'dinner',
    title: 'Palak Paneer, Chana Chickpeas & Whole-Wheat Roti',
    cuisine: 'south_asian',
    foodIds: ['paneer-fresh', 'chickpeas-cooked', 'spinach-cooked', 'whole-wheat-roti'],
  },
  // East Asian
  {
    id: 'ea-bf-1',
    slot: 'breakfast',
    title: 'Savory Steamed Eggs, Edamame & Fortified Soy Milk',
    cuisine: 'east_asian',
    foodIds: ['whole-eggs', 'edamame-shelled', 'soy-milk-fortified', 'kiwi-green'],
  },
  {
    id: 'ea-lu-1',
    slot: 'lunch',
    title: 'Ginger Sockeye Salmon, Brown Rice & Baby Bok Choy',
    cuisine: 'east_asian',
    foodIds: ['sockeye-salmon', 'brown-rice-cooked', 'bok-choy', 'mushrooms-uv'],
  },
  {
    id: 'ea-dn-1',
    slot: 'dinner',
    title: 'Crispy Seared Tofu & Shrimp Soba Noodle Bowl',
    cuisine: 'east_asian',
    foodIds: ['shrimp-cooked', 'tofu-extra-firm', 'buckwheat-cooked', 'broccoli-steamed'],
  },
  // Latin
  {
    id: 'lat-bf-1',
    slot: 'breakfast',
    title: 'Huevos & Black Bean Corn Tortilla Plate',
    cuisine: 'latin',
    foodIds: ['whole-eggs', 'egg-whites', 'black-beans-cooked', 'corn-tortilla'],
  },
  {
    id: 'lat-lu-1',
    slot: 'lunch',
    title: 'Citrus Grilled Chicken Fajita Bowl with Avocado',
    cuisine: 'latin',
    foodIds: ['chicken-breast', 'brown-rice-cooked', 'black-beans-cooked', 'red-bell-pepper', 'avocado'],
  },
  {
    id: 'lat-dn-1',
    slot: 'dinner',
    title: 'Chimichurri Sirloin, Sweet Potato & Pepitas',
    cuisine: 'latin',
    foodIds: ['lean-beef-sirloin', 'sweet-potato-baked', 'tomatoes-fresh', 'pumpkin-seeds'],
  },
  // Pre & Post Workout Snacks (universal)
  {
    id: 'snk-pre-1',
    slot: 'pre_workout',
    title: 'Banana + Cottage Cheese Glycogen Primer',
    cuisine: 'global',
    foodIds: ['banana', 'cottage-cheese-lowfat'],
  },
  {
    id: 'snk-pre-2',
    slot: 'pre_workout',
    title: 'Sprouted Toast, Natural Almond Crunch & Orange',
    cuisine: 'global',
    foodIds: ['whole-grain-bread', 'orange-navel', 'almonds-raw'],
  },
  {
    id: 'snk-post-1',
    slot: 'post_workout',
    title: 'Whey Isolate & Wild Blueberry Recovery Shake',
    cuisine: 'global',
    foodIds: ['whey-isolate', 'milk-1pct-fortified', 'blueberries'],
  },
  {
    id: 'snk-post-2',
    slot: 'post_workout',
    title: 'Plant Pea Isolate, Soy Milk & Strawberries',
    cuisine: 'global',
    foodIds: ['pea-protein-isolate', 'soy-milk-fortified', 'strawberries'],
  },
];
