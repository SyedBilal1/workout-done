import type { MicronutrientKey } from './rda';

export type DietCompatibility = 'vegan' | 'vegetarian' | 'pescatarian' | 'omnivore';

export type FoodGroup =
  | 'lean_protein'
  | 'seafood'
  | 'dairy_eggs'
  | 'plant_protein'
  | 'whole_grains'
  | 'fruits'
  | 'vegetables'
  | 'healthy_fats';

export type CuisineRegion = 'global' | 'mediterranean' | 'south_asian' | 'east_asian' | 'latin';

export interface NutrientsPer100g {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  vitaminDMcg: number;
  vitaminB12Mcg: number;
  vitaminCMg: number;
  ironMg: number;
  magnesiumMg: number;
  zincMg: number;
  potassiumMg: number;
  calciumMg: number;
}

export interface FoodItem {
  id: string;
  name: string;
  usdaFdcId: number;
  group: FoodGroup;
  diet: DietCompatibility;
  cuisines: CuisineRegion[];
  servingLabel: string;
  servingGrams: number;
  per100g: NutrientsPer100g;
}

// USDA FoodData Central SR Legacy / Foundation reference values per 100g edible portion (cooked for meats/grains/legumes, raw for produce/nuts/dairy)
export const FOODS: FoodItem[] = [
  {
    id: 'chicken-breast',
    name: 'Chicken Breast (Roasted, Skinless)',
    usdaFdcId: 171477,
    group: 'lean_protein',
    diet: 'omnivore',
    cuisines: ['global', 'mediterranean', 'south_asian', 'latin'],
    servingLabel: '1 fillet (150g)',
    servingGrams: 150,
    per100g: {
      calories: 165, proteinG: 31.0, carbsG: 0, fatG: 3.6, fiberG: 0,
      vitaminDMcg: 0.1, vitaminB12Mcg: 0.34, vitaminCMg: 0, ironMg: 1.04,
      magnesiumMg: 29, zincMg: 1.0, potassiumMg: 256, calciumMg: 15,
    },
  },
  {
    id: 'turkey-breast',
    name: 'Turkey Breast (Roasted, Skinless)',
    usdaFdcId: 171506,
    group: 'lean_protein',
    diet: 'omnivore',
    cuisines: ['global', 'mediterranean'],
    servingLabel: '1 portion (140g)',
    servingGrams: 140,
    per100g: {
      calories: 147, proteinG: 30.1, carbsG: 0, fatG: 2.1, fiberG: 0,
      vitaminDMcg: 0.2, vitaminB12Mcg: 0.39, vitaminCMg: 0, ironMg: 0.72,
      magnesiumMg: 30, zincMg: 1.74, potassiumMg: 249, calciumMg: 12,
    },
  },
  {
    id: 'lean-beef-sirloin',
    name: 'Lean Top Sirloin Steak (Broiled)',
    usdaFdcId: 174032,
    group: 'lean_protein',
    diet: 'omnivore',
    cuisines: ['global', 'latin'],
    servingLabel: '1 steak (140g)',
    servingGrams: 140,
    per100g: {
      calories: 183, proteinG: 29.9, carbsG: 0, fatG: 6.4, fiberG: 0,
      vitaminDMcg: 0.1, vitaminB12Mcg: 2.75, vitaminCMg: 0, ironMg: 2.12,
      magnesiumMg: 25, zincMg: 5.4, potassiumMg: 342, calciumMg: 18,
    },
  },
  {
    id: 'lean-ground-beef-93',
    name: 'Extra-Lean Ground Beef 93% (Cooked)',
    usdaFdcId: 174036,
    group: 'lean_protein',
    diet: 'omnivore',
    cuisines: ['global', 'latin', 'mediterranean'],
    servingLabel: '120g cooked',
    servingGrams: 120,
    per100g: {
      calories: 192, proteinG: 27.7, carbsG: 0, fatG: 8.3, fiberG: 0,
      vitaminDMcg: 0.1, vitaminB12Mcg: 2.6, vitaminCMg: 0, ironMg: 2.76,
      magnesiumMg: 22, zincMg: 6.4, potassiumMg: 328, calciumMg: 14,
    },
  },
  {
    id: 'pork-tenderloin',
    name: 'Pork Tenderloin (Roasted, Lean)',
    usdaFdcId: 167862,
    group: 'lean_protein',
    diet: 'omnivore',
    cuisines: ['global', 'east_asian', 'latin'],
    servingLabel: '140g medallions',
    servingGrams: 140,
    per100g: {
      calories: 143, proteinG: 26.2, carbsG: 0, fatG: 3.5, fiberG: 0,
      vitaminDMcg: 0.5, vitaminB12Mcg: 0.58, vitaminCMg: 0, ironMg: 1.15,
      magnesiumMg: 28, zincMg: 2.45, potassiumMg: 399, calciumMg: 6,
    },
  },
  {
    id: 'lamb-leg-lean',
    name: 'Lean Lamb Leg (Roasted)',
    usdaFdcId: 174372,
    group: 'lean_protein',
    diet: 'omnivore',
    cuisines: ['mediterranean', 'south_asian'],
    servingLabel: '120g sliced',
    servingGrams: 120,
    per100g: {
      calories: 191, proteinG: 28.3, carbsG: 0, fatG: 7.7, fiberG: 0,
      vitaminDMcg: 0.1, vitaminB12Mcg: 2.64, vitaminCMg: 0, ironMg: 2.05,
      magnesiumMg: 26, zincMg: 4.94, potassiumMg: 338, calciumMg: 8,
    },
  },
  {
    id: 'salmon-atlantic',
    name: 'Atlantic Salmon (Baked)',
    usdaFdcId: 175168,
    group: 'seafood',
    diet: 'pescatarian',
    cuisines: ['global', 'mediterranean', 'east_asian'],
    servingLabel: '1 fillet (150g)',
    servingGrams: 150,
    per100g: {
      calories: 206, proteinG: 22.1, carbsG: 0, fatG: 12.4, fiberG: 0,
      vitaminDMcg: 13.1, vitaminB12Mcg: 2.8, vitaminCMg: 3.7, ironMg: 0.34,
      magnesiumMg: 30, zincMg: 0.43, potassiumMg: 384, calciumMg: 15,
    },
  },
  {
    id: 'sockeye-salmon',
    name: 'Wild Sockeye Salmon (Cooked)',
    usdaFdcId: 173687,
    group: 'seafood',
    diet: 'pescatarian',
    cuisines: ['global', 'east_asian'],
    servingLabel: '1 fillet (140g)',
    servingGrams: 140,
    per100g: {
      calories: 179, proteinG: 26.8, carbsG: 0, fatG: 7.2, fiberG: 0,
      vitaminDMcg: 16.8, vitaminB12Mcg: 4.9, vitaminCMg: 0, ironMg: 0.52,
      magnesiumMg: 33, zincMg: 0.56, potassiumMg: 400, calciumMg: 13,
    },
  },
  {
    id: 'tuna-light-water',
    name: 'Chunk Light Tuna (Canned in Water)',
    usdaFdcId: 175158,
    group: 'seafood',
    diet: 'pescatarian',
    cuisines: ['global', 'mediterranean'],
    servingLabel: '1 drained can (120g)',
    servingGrams: 120,
    per100g: {
      calories: 116, proteinG: 25.5, carbsG: 0, fatG: 0.8, fiberG: 0,
      vitaminDMcg: 2.0, vitaminB12Mcg: 2.55, vitaminCMg: 0, ironMg: 1.53,
      magnesiumMg: 27, zincMg: 0.77, potassiumMg: 237, calciumMg: 11,
    },
  },
  {
    id: 'sardines-atlantic',
    name: 'Atlantic Sardines (Bone-In)',
    usdaFdcId: 175139,
    group: 'seafood',
    diet: 'pescatarian',
    cuisines: ['mediterranean', 'global'],
    servingLabel: '1 tin (92g)',
    servingGrams: 92,
    per100g: {
      calories: 208, proteinG: 24.6, carbsG: 0, fatG: 11.5, fiberG: 0,
      vitaminDMcg: 4.8, vitaminB12Mcg: 8.94, vitaminCMg: 0, ironMg: 2.92,
      magnesiumMg: 39, zincMg: 1.31, potassiumMg: 397, calciumMg: 382,
    },
  },
  {
    id: 'cod-baked',
    name: 'Atlantic Cod (Baked)',
    usdaFdcId: 171956,
    group: 'seafood',
    diet: 'pescatarian',
    cuisines: ['global', 'mediterranean'],
    servingLabel: '1 fillet (160g)',
    servingGrams: 160,
    per100g: {
      calories: 105, proteinG: 22.8, carbsG: 0, fatG: 0.9, fiberG: 0,
      vitaminDMcg: 1.2, vitaminB12Mcg: 1.05, vitaminCMg: 1.0, ironMg: 0.49,
      magnesiumMg: 42, zincMg: 0.58, potassiumMg: 244, calciumMg: 14,
    },
  },
  {
    id: 'shrimp-cooked',
    name: 'Shrimp / Prawns (Steamed)',
    usdaFdcId: 175180,
    group: 'seafood',
    diet: 'pescatarian',
    cuisines: ['global', 'east_asian', 'mediterranean', 'south_asian'],
    servingLabel: '150g peeled',
    servingGrams: 150,
    per100g: {
      calories: 99, proteinG: 24.0, carbsG: 0.2, fatG: 0.3, fiberG: 0,
      vitaminDMcg: 0.4, vitaminB12Mcg: 1.66, vitaminCMg: 0, ironMg: 0.51,
      magnesiumMg: 39, zincMg: 1.64, potassiumMg: 259, calciumMg: 70,
    },
  },
  {
    id: 'mackerel-cooked',
    name: 'Atlantic Mackerel (Broiled)',
    usdaFdcId: 175121,
    group: 'seafood',
    diet: 'pescatarian',
    cuisines: ['east_asian', 'mediterranean'],
    servingLabel: '1 fillet (120g)',
    servingGrams: 120,
    per100g: {
      calories: 262, proteinG: 23.9, carbsG: 0, fatG: 17.8, fiberG: 0,
      vitaminDMcg: 16.1, vitaminB12Mcg: 19.0, vitaminCMg: 0.4, ironMg: 1.57,
      magnesiumMg: 97, zincMg: 0.94, potassiumMg: 401, calciumMg: 15,
    },
  },
  {
    id: 'whole-eggs',
    name: 'Whole Chicken Eggs (Boiled)',
    usdaFdcId: 173424,
    group: 'dairy_eggs',
    diet: 'vegetarian',
    cuisines: ['global', 'mediterranean', 'south_asian', 'east_asian', 'latin'],
    servingLabel: '2 large eggs (100g)',
    servingGrams: 100,
    per100g: {
      calories: 155, proteinG: 12.6, carbsG: 1.1, fatG: 10.6, fiberG: 0,
      vitaminDMcg: 2.2, vitaminB12Mcg: 1.11, vitaminCMg: 0, ironMg: 1.19,
      magnesiumMg: 10, zincMg: 1.05, potassiumMg: 126, calciumMg: 50,
    },
  },
  {
    id: 'egg-whites',
    name: 'Liquid Egg Whites (Cooked)',
    usdaFdcId: 172184,
    group: 'dairy_eggs',
    diet: 'vegetarian',
    cuisines: ['global'],
    servingLabel: '150g (~4.5 whites)',
    servingGrams: 150,
    per100g: {
      calories: 52, proteinG: 10.9, carbsG: 0.7, fatG: 0.2, fiberG: 0,
      vitaminDMcg: 0, vitaminB12Mcg: 0.09, vitaminCMg: 0, ironMg: 0.08,
      magnesiumMg: 11, zincMg: 0.03, potassiumMg: 163, calciumMg: 7,
    },
  },
  {
    id: 'greek-yogurt-nonfat',
    name: 'Plain Nonfat Greek Yogurt',
    usdaFdcId: 170903,
    group: 'dairy_eggs',
    diet: 'vegetarian',
    cuisines: ['global', 'mediterranean', 'south_asian'],
    servingLabel: '1 bowl (200g)',
    servingGrams: 200,
    per100g: {
      calories: 59, proteinG: 10.2, carbsG: 3.6, fatG: 0.4, fiberG: 0,
      vitaminDMcg: 0, vitaminB12Mcg: 0.75, vitaminCMg: 0, ironMg: 0.07,
      magnesiumMg: 11, zincMg: 0.52, potassiumMg: 141, calciumMg: 110,
    },
  },
  {
    id: 'cottage-cheese-lowfat',
    name: 'Low-Fat Cottage Cheese (1%)',
    usdaFdcId: 173417,
    group: 'dairy_eggs',
    diet: 'vegetarian',
    cuisines: ['global', 'mediterranean'],
    servingLabel: '1 cup (200g)',
    servingGrams: 200,
    per100g: {
      calories: 72, proteinG: 12.4, carbsG: 2.7, fatG: 1.0, fiberG: 0,
      vitaminDMcg: 0.1, vitaminB12Mcg: 0.63, vitaminCMg: 0, ironMg: 0.14,
      magnesiumMg: 5, zincMg: 0.38, potassiumMg: 86, calciumMg: 61,
    },
  },
  {
    id: 'paneer-fresh',
    name: 'Low-Fat Paneer / Indian Cottage Cheese',
    usdaFdcId: 173420,
    group: 'dairy_eggs',
    diet: 'vegetarian',
    cuisines: ['south_asian'],
    servingLabel: '100g cubes',
    servingGrams: 100,
    per100g: {
      calories: 214, proteinG: 21.0, carbsG: 3.4, fatG: 13.0, fiberG: 0,
      vitaminDMcg: 0.3, vitaminB12Mcg: 0.8, vitaminCMg: 0, ironMg: 0.2,
      magnesiumMg: 14, zincMg: 1.8, potassiumMg: 110, calciumMg: 480,
    },
  },
  {
    id: 'milk-1pct-fortified',
    name: 'Low-Fat 1% Milk (Vit D Fortified)',
    usdaFdcId: 170879,
    group: 'dairy_eggs',
    diet: 'vegetarian',
    cuisines: ['global', 'south_asian'],
    servingLabel: '1 glass (240g)',
    servingGrams: 240,
    per100g: {
      calories: 42, proteinG: 3.37, carbsG: 4.99, fatG: 0.97, fiberG: 0,
      vitaminDMcg: 1.2, vitaminB12Mcg: 0.47, vitaminCMg: 0, ironMg: 0.03,
      magnesiumMg: 11, zincMg: 0.42, potassiumMg: 150, calciumMg: 125,
    },
  },
  {
    id: 'whey-isolate',
    name: 'Whey Protein Isolate Powder',
    usdaFdcId: 173177,
    group: 'dairy_eggs',
    diet: 'vegetarian',
    cuisines: ['global'],
    servingLabel: '1 scoop (32g)',
    servingGrams: 32,
    per100g: {
      calories: 370, proteinG: 86.0, carbsG: 3.0, fatG: 1.5, fiberG: 0,
      vitaminDMcg: 0, vitaminB12Mcg: 2.1, vitaminCMg: 0, ironMg: 0.9,
      magnesiumMg: 60, zincMg: 0.8, potassiumMg: 480, calciumMg: 420,
    },
  },
  {
    id: 'kefir-lowfat',
    name: 'Plain Low-Fat Kefir (Vit D Fortified)',
    usdaFdcId: 170886,
    group: 'dairy_eggs',
    diet: 'vegetarian',
    cuisines: ['mediterranean', 'global'],
    servingLabel: '1 cup (240g)',
    servingGrams: 240,
    per100g: {
      calories: 41, proteinG: 3.79, carbsG: 4.48, fatG: 0.93, fiberG: 0,
      vitaminDMcg: 1.0, vitaminB12Mcg: 0.29, vitaminCMg: 0.2, ironMg: 0.04,
      magnesiumMg: 12, zincMg: 0.46, potassiumMg: 164, calciumMg: 130,
    },
  },
  {
    id: 'tofu-extra-firm',
    name: 'Extra-Firm Tofu (Calcium-Set)',
    usdaFdcId: 172475,
    group: 'plant_protein',
    diet: 'vegan',
    cuisines: ['east_asian', 'global'],
    servingLabel: '150g block',
    servingGrams: 150,
    per100g: {
      calories: 144, proteinG: 17.3, carbsG: 2.8, fatG: 8.7, fiberG: 2.3,
      vitaminDMcg: 0, vitaminB12Mcg: 0, vitaminCMg: 0.2, ironMg: 2.66,
      magnesiumMg: 58, zincMg: 1.57, potassiumMg: 237, calciumMg: 683,
    },
  },
  {
    id: 'tempeh-cooked',
    name: 'Fermented Soy Tempeh (Cooked)',
    usdaFdcId: 174273,
    group: 'plant_protein',
    diet: 'vegan',
    cuisines: ['east_asian', 'global'],
    servingLabel: '120g sliced',
    servingGrams: 120,
    per100g: {
      calories: 195, proteinG: 20.3, carbsG: 7.6, fatG: 10.8, fiberG: 5.0,
      vitaminDMcg: 0, vitaminB12Mcg: 0.08, vitaminCMg: 0, ironMg: 2.7,
      magnesiumMg: 81, zincMg: 1.14, potassiumMg: 412, calciumMg: 111,
    },
  },
  {
    id: 'edamame-shelled',
    name: 'Shelled Edamame Soybeans (Steamed)',
    usdaFdcId: 168411,
    group: 'plant_protein',
    diet: 'vegan',
    cuisines: ['east_asian', 'global'],
    servingLabel: '1 cup (155g)',
    servingGrams: 155,
    per100g: {
      calories: 121, proteinG: 11.9, carbsG: 8.9, fatG: 5.2, fiberG: 5.2,
      vitaminDMcg: 0, vitaminB12Mcg: 0, vitaminCMg: 6.1, ironMg: 2.27,
      magnesiumMg: 64, zincMg: 1.37, potassiumMg: 436, calciumMg: 63,
    },
  },
  {
    id: 'lentils-cooked',
    name: 'Green / Brown Lentils (Boiled)',
    usdaFdcId: 172421,
    group: 'plant_protein',
    diet: 'vegan',
    cuisines: ['south_asian', 'mediterranean', 'global'],
    servingLabel: '1 cup (198g)',
    servingGrams: 198,
    per100g: {
      calories: 116, proteinG: 9.02, carbsG: 20.1, fatG: 0.38, fiberG: 7.9,
      vitaminDMcg: 0, vitaminB12Mcg: 0, vitaminCMg: 1.5, ironMg: 3.33,
      magnesiumMg: 36, zincMg: 1.27, potassiumMg: 369, calciumMg: 19,
    },
  },
  {
    id: 'chickpeas-cooked',
    name: 'Chickpeas / Chana (Boiled)',
    usdaFdcId: 173757,
    group: 'plant_protein',
    diet: 'vegan',
    cuisines: ['mediterranean', 'south_asian', 'global'],
    servingLabel: '1 cup (164g)',
    servingGrams: 164,
    per100g: {
      calories: 164, proteinG: 8.86, carbsG: 27.4, fatG: 2.59, fiberG: 7.6,
      vitaminDMcg: 0, vitaminB12Mcg: 0, vitaminCMg: 1.3, ironMg: 2.89,
      magnesiumMg: 48, zincMg: 1.53, potassiumMg: 291, calciumMg: 49,
    },
  },
  {
    id: 'black-beans-cooked',
    name: 'Black Beans (Boiled)',
    usdaFdcId: 173735,
    group: 'plant_protein',
    diet: 'vegan',
    cuisines: ['latin', 'global'],
    servingLabel: '1 cup (172g)',
    servingGrams: 172,
    per100g: {
      calories: 132, proteinG: 8.86, carbsG: 23.7, fatG: 0.54, fiberG: 8.7,
      vitaminDMcg: 0, vitaminB12Mcg: 0, vitaminCMg: 0, ironMg: 2.1,
      magnesiumMg: 70, zincMg: 1.12, potassiumMg: 355, calciumMg: 27,
    },
  },
  {
    id: 'kidney-beans-cooked',
    name: 'Red Kidney Beans / Rajma (Boiled)',
    usdaFdcId: 173740,
    group: 'plant_protein',
    diet: 'vegan',
    cuisines: ['south_asian', 'latin', 'global'],
    servingLabel: '1 cup (177g)',
    servingGrams: 177,
    per100g: {
      calories: 127, proteinG: 8.67, carbsG: 22.8, fatG: 0.5, fiberG: 6.4,
      vitaminDMcg: 0, vitaminB12Mcg: 0, vitaminCMg: 1.2, ironMg: 2.22,
      magnesiumMg: 45, zincMg: 1.07, potassiumMg: 403, calciumMg: 28,
    },
  },
  {
    id: 'pea-protein-isolate',
    name: 'Pea & Brown Rice Protein Isolate',
    usdaFdcId: 174290,
    group: 'plant_protein',
    diet: 'vegan',
    cuisines: ['global'],
    servingLabel: '1 scoop (33g)',
    servingGrams: 33,
    per100g: {
      calories: 380, proteinG: 80.0, carbsG: 5.0, fatG: 4.5, fiberG: 3.0,
      vitaminDMcg: 0, vitaminB12Mcg: 2.4, vitaminCMg: 0, ironMg: 18.0,
      magnesiumMg: 85, zincMg: 4.5, potassiumMg: 260, calciumMg: 140,
    },
  },
  {
    id: 'soy-milk-fortified',
    name: 'Unsweetened Fortified Soy Milk',
    usdaFdcId: 175215,
    group: 'plant_protein',
    diet: 'vegan',
    cuisines: ['global', 'east_asian'],
    servingLabel: '1 cup (240g)',
    servingGrams: 240,
    per100g: {
      calories: 33, proteinG: 2.86, carbsG: 1.74, fatG: 1.61, fiberG: 0.4,
      vitaminDMcg: 1.1, vitaminB12Mcg: 1.1, vitaminCMg: 0, ironMg: 0.42,
      magnesiumMg: 15, zincMg: 0.26, potassiumMg: 118, calciumMg: 123,
    },
  },
  {
    id: 'nutritional-yeast',
    name: 'Fortified Nutritional Yeast Flakes',
    usdaFdcId: 175043,
    group: 'plant_protein',
    diet: 'vegan',
    cuisines: ['global'],
    servingLabel: '2 tbsp (16g)',
    servingGrams: 16,
    per100g: {
      calories: 325, proteinG: 50.0, carbsG: 36.0, fatG: 4.0, fiberG: 20.0,
      vitaminDMcg: 0, vitaminB12Mcg: 44.0, vitaminCMg: 0, ironMg: 5.0,
      magnesiumMg: 110, zincMg: 20.0, potassiumMg: 1900, calciumMg: 40,
    },
  },
  {
    id: 'rolled-oats',
    name: 'Whole Rolled Oats (Dry Weight)',
    usdaFdcId: 173904,
    group: 'whole_grains',
    diet: 'vegan',
    cuisines: ['global', 'mediterranean'],
    servingLabel: '1/2 cup dry (50g)',
    servingGrams: 50,
    per100g: {
      calories: 379, proteinG: 13.15, carbsG: 67.7, fatG: 6.52, fiberG: 10.1,
      vitaminDMcg: 0, vitaminB12Mcg: 0, vitaminCMg: 0, ironMg: 4.25,
      magnesiumMg: 138, zincMg: 3.64, potassiumMg: 362, calciumMg: 52,
    },
  },
  {
    id: 'quinoa-cooked',
    name: 'Quinoa (Cooked)',
    usdaFdcId: 168917,
    group: 'whole_grains',
    diet: 'vegan',
    cuisines: ['latin', 'mediterranean', 'global'],
    servingLabel: '1 cup (185g)',
    servingGrams: 185,
    per100g: {
      calories: 120, proteinG: 4.4, carbsG: 21.3, fatG: 1.92, fiberG: 2.8,
      vitaminDMcg: 0, vitaminB12Mcg: 0, vitaminCMg: 0, ironMg: 1.49,
      magnesiumMg: 64, zincMg: 1.09, potassiumMg: 172, calciumMg: 17,
    },
  },
  {
    id: 'brown-rice-cooked',
    name: 'Long-Grain Brown Rice (Cooked)',
    usdaFdcId: 169704,
    group: 'whole_grains',
    diet: 'vegan',
    cuisines: ['east_asian', 'south_asian', 'latin', 'global'],
    servingLabel: '1 cup (195g)',
    servingGrams: 195,
    per100g: {
      calories: 123, proteinG: 2.74, carbsG: 25.6, fatG: 0.97, fiberG: 1.6,
      vitaminDMcg: 0, vitaminB12Mcg: 0, vitaminCMg: 0, ironMg: 0.56,
      magnesiumMg: 39, zincMg: 0.71, potassiumMg: 86, calciumMg: 3,
    },
  },
  {
    id: 'jasmine-rice-cooked',
    name: 'Steamed White Basmati / Jasmine Rice',
    usdaFdcId: 168878,
    group: 'whole_grains',
    diet: 'vegan',
    cuisines: ['south_asian', 'east_asian', 'global'],
    servingLabel: '1 cup (160g)',
    servingGrams: 160,
    per100g: {
      calories: 130, proteinG: 2.69, carbsG: 28.2, fatG: 0.28, fiberG: 0.4,
      vitaminDMcg: 0, vitaminB12Mcg: 0, vitaminCMg: 0, ironMg: 0.2,
      magnesiumMg: 12, zincMg: 0.49, potassiumMg: 35, calciumMg: 10,
    },
  },
  {
    id: 'sweet-potato-baked',
    name: 'Sweet Potato (Baked in Skin)',
    usdaFdcId: 168483,
    group: 'whole_grains',
    diet: 'vegan',
    cuisines: ['global', 'latin', 'east_asian'],
    servingLabel: '1 medium (160g)',
    servingGrams: 160,
    per100g: {
      calories: 90, proteinG: 2.01, carbsG: 20.7, fatG: 0.15, fiberG: 3.3,
      vitaminDMcg: 0, vitaminB12Mcg: 0, vitaminCMg: 19.6, ironMg: 0.69,
      magnesiumMg: 27, zincMg: 0.32, potassiumMg: 475, calciumMg: 38,
    },
  },
  {
    id: 'potato-baked-skin',
    name: 'White / Russet Potato (Baked with Skin)',
    usdaFdcId: 170030,
    group: 'whole_grains',
    diet: 'vegan',
    cuisines: ['global', 'mediterranean'],
    servingLabel: '1 medium (175g)',
    servingGrams: 175,
    per100g: {
      calories: 93, proteinG: 2.5, carbsG: 21.2, fatG: 0.13, fiberG: 2.2,
      vitaminDMcg: 0, vitaminB12Mcg: 0, vitaminCMg: 9.6, ironMg: 1.08,
      magnesiumMg: 28, zincMg: 0.36, potassiumMg: 535, calciumMg: 15,
    },
  },
  {
    id: 'whole-wheat-roti',
    name: 'Whole-Wheat Chapati / Roti',
    usdaFdcId: 172688,
    group: 'whole_grains',
    diet: 'vegan',
    cuisines: ['south_asian', 'mediterranean'],
    servingLabel: '2 rotis (80g)',
    servingGrams: 80,
    per100g: {
      calories: 297, proteinG: 9.8, carbsG: 51.0, fatG: 5.5, fiberG: 7.4,
      vitaminDMcg: 0, vitaminB12Mcg: 0, vitaminCMg: 0, ironMg: 3.2,
      magnesiumMg: 84, zincMg: 1.9, potassiumMg: 265, calciumMg: 36,
    },
  },
  {
    id: 'whole-grain-bread',
    name: 'Sprouted Whole-Grain Bread',
    usdaFdcId: 172687,
    group: 'whole_grains',
    diet: 'vegan',
    cuisines: ['global', 'mediterranean'],
    servingLabel: '2 slices (76g)',
    servingGrams: 76,
    per100g: {
      calories: 252, proteinG: 12.5, carbsG: 42.7, fatG: 3.5, fiberG: 6.8,
      vitaminDMcg: 0, vitaminB12Mcg: 0, vitaminCMg: 0, ironMg: 2.5,
      magnesiumMg: 75, zincMg: 1.8, potassiumMg: 250, calciumMg: 105,
    },
  },
  {
    id: 'buckwheat-cooked',
    name: 'Buckwheat Groats / Soba (Cooked)',
    usdaFdcId: 170687,
    group: 'whole_grains',
    diet: 'vegan',
    cuisines: ['east_asian', 'global'],
    servingLabel: '1 cup (168g)',
    servingGrams: 168,
    per100g: {
      calories: 92, proteinG: 3.38, carbsG: 19.9, fatG: 0.62, fiberG: 2.7,
      vitaminDMcg: 0, vitaminB12Mcg: 0, vitaminCMg: 0, ironMg: 0.8,
      magnesiumMg: 51, zincMg: 0.61, potassiumMg: 88, calciumMg: 7,
    },
  },
  {
    id: 'corn-tortilla',
    name: 'Nixtamalized Corn Tortillas',
    usdaFdcId: 175036,
    group: 'whole_grains',
    diet: 'vegan',
    cuisines: ['latin'],
    servingLabel: '3 tortillas (78g)',
    servingGrams: 78,
    per100g: {
      calories: 218, proteinG: 5.7, carbsG: 44.6, fatG: 2.85, fiberG: 6.3,
      vitaminDMcg: 0, vitaminB12Mcg: 0, vitaminCMg: 0, ironMg: 1.23,
      magnesiumMg: 72, zincMg: 0.91, potassiumMg: 186, calciumMg: 81,
    },
  },
  {
    id: 'spinach-cooked',
    name: 'Spinach (Lightly Steamed)',
    usdaFdcId: 168463,
    group: 'vegetables',
    diet: 'vegan',
    cuisines: ['global', 'mediterranean', 'south_asian'],
    servingLabel: '1 cup cooked (180g)',
    servingGrams: 180,
    per100g: {
      calories: 23, proteinG: 2.97, carbsG: 3.75, fatG: 0.26, fiberG: 2.4,
      vitaminDMcg: 0, vitaminB12Mcg: 0, vitaminCMg: 9.8, ironMg: 3.57,
      magnesiumMg: 87, zincMg: 0.76, potassiumMg: 466, calciumMg: 136,
    },
  },
  {
    id: 'broccoli-steamed',
    name: 'Broccoli Florets (Steamed)',
    usdaFdcId: 170379,
    group: 'vegetables',
    diet: 'vegan',
    cuisines: ['global', 'east_asian', 'mediterranean'],
    servingLabel: '1 cup (156g)',
    servingGrams: 156,
    per100g: {
      calories: 35, proteinG: 2.38, carbsG: 7.18, fatG: 0.41, fiberG: 3.3,
      vitaminDMcg: 0, vitaminB12Mcg: 0, vitaminCMg: 64.9, ironMg: 0.67,
      magnesiumMg: 21, zincMg: 0.45, potassiumMg: 293, calciumMg: 40,
    },
  },
  {
    id: 'red-bell-pepper',
    name: 'Sweet Red Bell Pepper (Raw)',
    usdaFdcId: 170108,
    group: 'vegetables',
    diet: 'vegan',
    cuisines: ['global', 'mediterranean', 'latin', 'east_asian'],
    servingLabel: '1 medium (120g)',
    servingGrams: 120,
    per100g: {
      calories: 31, proteinG: 0.99, carbsG: 6.03, fatG: 0.3, fiberG: 2.1,
      vitaminDMcg: 0, vitaminB12Mcg: 0, vitaminCMg: 127.7, ironMg: 0.43,
      magnesiumMg: 12, zincMg: 0.25, potassiumMg: 211, calciumMg: 7,
    },
  },
  {
    id: 'kale-raw',
    name: 'Curly Kale Greens',
    usdaFdcId: 168421,
    group: 'vegetables',
    diet: 'vegan',
    cuisines: ['global', 'mediterranean'],
    servingLabel: '2 cups chopped (100g)',
    servingGrams: 100,
    per100g: {
      calories: 35, proteinG: 2.92, carbsG: 4.42, fatG: 1.49, fiberG: 4.1,
      vitaminDMcg: 0, vitaminB12Mcg: 0, vitaminCMg: 93.4, ironMg: 1.6,
      magnesiumMg: 33, zincMg: 0.39, potassiumMg: 348, calciumMg: 254,
    },
  },
  {
    id: 'bok-choy',
    name: 'Baby Bok Choy (Stir-Steamed)',
    usdaFdcId: 169986,
    group: 'vegetables',
    diet: 'vegan',
    cuisines: ['east_asian'],
    servingLabel: '1 cup (170g)',
    servingGrams: 170,
    per100g: {
      calories: 12, proteinG: 1.56, carbsG: 1.78, fatG: 0.16, fiberG: 1.0,
      vitaminDMcg: 0, vitaminB12Mcg: 0, vitaminCMg: 26.0, ironMg: 1.04,
      magnesiumMg: 11, zincMg: 0.17, potassiumMg: 371, calciumMg: 93,
    },
  },
  {
    id: 'mushrooms-uv',
    name: 'UV-Exposed Cremini Mushrooms',
    usdaFdcId: 168434,
    group: 'vegetables',
    diet: 'vegan',
    cuisines: ['global', 'mediterranean', 'east_asian'],
    servingLabel: '1 cup sliced (100g)',
    servingGrams: 100,
    per100g: {
      calories: 27, proteinG: 2.5, carbsG: 4.3, fatG: 0.1, fiberG: 0.6,
      vitaminDMcg: 10.5, vitaminB12Mcg: 0.04, vitaminCMg: 0, ironMg: 0.4,
      magnesiumMg: 9, zincMg: 1.1, potassiumMg: 448, calciumMg: 18,
    },
  },
  {
    id: 'asparagus-cooked',
    name: 'Asparagus Spears (Roasted)',
    usdaFdcId: 168390,
    group: 'vegetables',
    diet: 'vegan',
    cuisines: ['global', 'mediterranean'],
    servingLabel: '8 spears (130g)',
    servingGrams: 130,
    per100g: {
      calories: 22, proteinG: 2.4, carbsG: 4.11, fatG: 0.22, fiberG: 2.0,
      vitaminDMcg: 0, vitaminB12Mcg: 0, vitaminCMg: 7.7, ironMg: 0.91,
      magnesiumMg: 14, zincMg: 0.6, potassiumMg: 224, calciumMg: 23,
    },
  },
  {
    id: 'tomatoes-fresh',
    name: 'Ripe Roma Tomatoes',
    usdaFdcId: 170457,
    group: 'vegetables',
    diet: 'vegan',
    cuisines: ['mediterranean', 'south_asian', 'latin', 'global'],
    servingLabel: '1 large (150g)',
    servingGrams: 150,
    per100g: {
      calories: 18, proteinG: 0.88, carbsG: 3.89, fatG: 0.2, fiberG: 1.2,
      vitaminDMcg: 0, vitaminB12Mcg: 0, vitaminCMg: 13.7, ironMg: 0.27,
      magnesiumMg: 11, zincMg: 0.17, potassiumMg: 237, calciumMg: 10,
    },
  },
  {
    id: 'zucchini-cooked',
    name: 'Zucchini / Courgette (Grilled)',
    usdaFdcId: 169291,
    group: 'vegetables',
    diet: 'vegan',
    cuisines: ['mediterranean', 'global'],
    servingLabel: '1 medium (180g)',
    servingGrams: 180,
    per100g: {
      calories: 17, proteinG: 1.21, carbsG: 3.11, fatG: 0.32, fiberG: 1.0,
      vitaminDMcg: 0, vitaminB12Mcg: 0, vitaminCMg: 17.9, ironMg: 0.37,
      magnesiumMg: 18, zincMg: 0.32, potassiumMg: 261, calciumMg: 16,
    },
  },
  {
    id: 'green-peas',
    name: 'Green Garden Peas (Steamed)',
    usdaFdcId: 170420,
    group: 'vegetables',
    diet: 'vegan',
    cuisines: ['south_asian', 'global'],
    servingLabel: '1 cup (160g)',
    servingGrams: 160,
    per100g: {
      calories: 84, proteinG: 5.36, carbsG: 15.6, fatG: 0.22, fiberG: 5.5,
      vitaminDMcg: 0, vitaminB12Mcg: 0, vitaminCMg: 14.2, ironMg: 1.54,
      magnesiumMg: 39, zincMg: 1.0, potassiumMg: 271, calciumMg: 27,
    },
  },
  {
    id: 'banana',
    name: 'Banana (Medium Ripe)',
    usdaFdcId: 173944,
    group: 'fruits',
    diet: 'vegan',
    cuisines: ['global', 'latin', 'south_asian'],
    servingLabel: '1 medium (118g)',
    servingGrams: 118,
    per100g: {
      calories: 89, proteinG: 1.09, carbsG: 22.84, fatG: 0.33, fiberG: 2.6,
      vitaminDMcg: 0, vitaminB12Mcg: 0, vitaminCMg: 8.7, ironMg: 0.26,
      magnesiumMg: 27, zincMg: 0.15, potassiumMg: 358, calciumMg: 5,
    },
  },
  {
    id: 'blueberries',
    name: 'Wild Blueberries',
    usdaFdcId: 171711,
    group: 'fruits',
    diet: 'vegan',
    cuisines: ['global'],
    servingLabel: '1 cup (148g)',
    servingGrams: 148,
    per100g: {
      calories: 57, proteinG: 0.74, carbsG: 14.49, fatG: 0.33, fiberG: 2.4,
      vitaminDMcg: 0, vitaminB12Mcg: 0, vitaminCMg: 9.7, ironMg: 0.28,
      magnesiumMg: 6, zincMg: 0.16, potassiumMg: 77, calciumMg: 6,
    },
  },
  {
    id: 'kiwi-green',
    name: 'Kiwifruit (Fresh)',
    usdaFdcId: 168153,
    group: 'fruits',
    diet: 'vegan',
    cuisines: ['global', 'east_asian'],
    servingLabel: '2 kiwis (148g)',
    servingGrams: 148,
    per100g: {
      calories: 61, proteinG: 1.14, carbsG: 14.66, fatG: 0.52, fiberG: 3.0,
      vitaminDMcg: 0, vitaminB12Mcg: 0, vitaminCMg: 92.7, ironMg: 0.31,
      magnesiumMg: 17, zincMg: 0.14, potassiumMg: 312, calciumMg: 34,
    },
  },
  {
    id: 'orange-navel',
    name: 'Navel Orange',
    usdaFdcId: 169097,
    group: 'fruits',
    diet: 'vegan',
    cuisines: ['global', 'mediterranean', 'latin'],
    servingLabel: '1 orange (140g)',
    servingGrams: 140,
    per100g: {
      calories: 49, proteinG: 0.91, carbsG: 12.54, fatG: 0.15, fiberG: 2.2,
      vitaminDMcg: 0, vitaminB12Mcg: 0, vitaminCMg: 59.1, ironMg: 0.13,
      magnesiumMg: 11, zincMg: 0.08, potassiumMg: 166, calciumMg: 43,
    },
  },
  {
    id: 'strawberries',
    name: 'Fresh Strawberries',
    usdaFdcId: 167762,
    group: 'fruits',
    diet: 'vegan',
    cuisines: ['global', 'mediterranean'],
    servingLabel: '1 cup (152g)',
    servingGrams: 152,
    per100g: {
      calories: 32, proteinG: 0.67, carbsG: 7.68, fatG: 0.3, fiberG: 2.0,
      vitaminDMcg: 0, vitaminB12Mcg: 0, vitaminCMg: 58.8, ironMg: 0.41,
      magnesiumMg: 13, zincMg: 0.14, potassiumMg: 153, calciumMg: 16,
    },
  },
  {
    id: 'apple-honeycrisp',
    name: 'Apple with Skin',
    usdaFdcId: 171688,
    group: 'fruits',
    diet: 'vegan',
    cuisines: ['global'],
    servingLabel: '1 medium (182g)',
    servingGrams: 182,
    per100g: {
      calories: 52, proteinG: 0.26, carbsG: 13.81, fatG: 0.17, fiberG: 2.4,
      vitaminDMcg: 0, vitaminB12Mcg: 0, vitaminCMg: 4.6, ironMg: 0.12,
      magnesiumMg: 5, zincMg: 0.04, potassiumMg: 107, calciumMg: 6,
    },
  },
  {
    id: 'guava-fresh',
    name: 'Pink Guava / Amrood',
    usdaFdcId: 173044,
    group: 'fruits',
    diet: 'vegan',
    cuisines: ['south_asian', 'latin'],
    servingLabel: '1 fruit (110g)',
    servingGrams: 110,
    per100g: {
      calories: 68, proteinG: 2.55, carbsG: 14.32, fatG: 0.95, fiberG: 5.4,
      vitaminDMcg: 0, vitaminB12Mcg: 0, vitaminCMg: 228.3, ironMg: 0.26,
      magnesiumMg: 22, zincMg: 0.23, potassiumMg: 417, calciumMg: 18,
    },
  },
  {
    id: 'avocado',
    name: 'Hass Avocado',
    usdaFdcId: 171705,
    group: 'healthy_fats',
    diet: 'vegan',
    cuisines: ['latin', 'global', 'mediterranean'],
    servingLabel: '1/2 avocado (75g)',
    servingGrams: 75,
    per100g: {
      calories: 160, proteinG: 2.0, carbsG: 8.53, fatG: 14.66, fiberG: 6.7,
      vitaminDMcg: 0, vitaminB12Mcg: 0, vitaminCMg: 10.0, ironMg: 0.55,
      magnesiumMg: 29, zincMg: 0.64, potassiumMg: 485, calciumMg: 12,
    },
  },
  {
    id: 'almonds-raw',
    name: 'Whole Raw Almonds',
    usdaFdcId: 170567,
    group: 'healthy_fats',
    diet: 'vegan',
    cuisines: ['global', 'mediterranean', 'south_asian'],
    servingLabel: '1 handful (28g)',
    servingGrams: 28,
    per100g: {
      calories: 579, proteinG: 21.15, carbsG: 21.55, fatG: 49.93, fiberG: 12.5,
      vitaminDMcg: 0, vitaminB12Mcg: 0, vitaminCMg: 0, ironMg: 3.71,
      magnesiumMg: 270, zincMg: 3.12, potassiumMg: 733, calciumMg: 269,
    },
  },
  {
    id: 'pumpkin-seeds',
    name: 'Roasted Pepitas / Pumpkin Seeds',
    usdaFdcId: 170556,
    group: 'healthy_fats',
    diet: 'vegan',
    cuisines: ['latin', 'global'],
    servingLabel: '2 tbsp (28g)',
    servingGrams: 28,
    per100g: {
      calories: 559, proteinG: 30.23, carbsG: 10.71, fatG: 49.05, fiberG: 6.0,
      vitaminDMcg: 0, vitaminB12Mcg: 0, vitaminCMg: 1.9, ironMg: 8.82,
      magnesiumMg: 592, zincMg: 7.81, potassiumMg: 809, calciumMg: 46,
    },
  },
  {
    id: 'chia-seeds',
    name: 'Whole Chia Seeds',
    usdaFdcId: 170554,
    group: 'healthy_fats',
    diet: 'vegan',
    cuisines: ['latin', 'global'],
    servingLabel: '2 tbsp (24g)',
    servingGrams: 24,
    per100g: {
      calories: 486, proteinG: 16.54, carbsG: 42.12, fatG: 30.74, fiberG: 34.4,
      vitaminDMcg: 0, vitaminB12Mcg: 0, vitaminCMg: 1.6, ironMg: 7.72,
      magnesiumMg: 335, zincMg: 4.58, potassiumMg: 407, calciumMg: 631,
    },
  },
  {
    id: 'walnuts',
    name: 'English Walnuts',
    usdaFdcId: 170187,
    group: 'healthy_fats',
    diet: 'vegan',
    cuisines: ['mediterranean', 'global'],
    servingLabel: '1 oz (28g)',
    servingGrams: 28,
    per100g: {
      calories: 654, proteinG: 15.23, carbsG: 13.71, fatG: 65.21, fiberG: 6.7,
      vitaminDMcg: 0, vitaminB12Mcg: 0, vitaminCMg: 1.3, ironMg: 2.91,
      magnesiumMg: 158, zincMg: 3.09, potassiumMg: 441, calciumMg: 98,
    },
  },
  {
    id: 'peanut-butter-natural',
    name: 'Natural Unsweetened Peanut Butter',
    usdaFdcId: 172470,
    group: 'healthy_fats',
    diet: 'vegan',
    cuisines: ['global'],
    servingLabel: '2 tbsp (32g)',
    servingGrams: 32,
    per100g: {
      calories: 588, proteinG: 25.09, carbsG: 20.0, fatG: 50.39, fiberG: 6.0,
      vitaminDMcg: 0, vitaminB12Mcg: 0, vitaminCMg: 0, ironMg: 1.9,
      magnesiumMg: 168, zincMg: 2.51, potassiumMg: 649, calciumMg: 49,
    },
  },
  {
    id: 'olive-oil-evoo',
    name: 'Extra-Virgin Olive Oil',
    usdaFdcId: 171413,
    group: 'healthy_fats',
    diet: 'vegan',
    cuisines: ['mediterranean', 'global'],
    servingLabel: '1 tbsp (14g)',
    servingGrams: 14,
    per100g: {
      calories: 884, proteinG: 0, carbsG: 0, fatG: 100.0, fiberG: 0,
      vitaminDMcg: 0, vitaminB12Mcg: 0, vitaminCMg: 0, ironMg: 0.56,
      magnesiumMg: 0, zincMg: 0, potassiumMg: 1, calciumMg: 1,
    },
  },
  {
    id: 'tahini-sesame',
    name: 'Sesame Tahini Paste',
    usdaFdcId: 170189,
    group: 'healthy_fats',
    diet: 'vegan',
    cuisines: ['mediterranean'],
    servingLabel: '1 tbsp (15g)',
    servingGrams: 15,
    per100g: {
      calories: 595, proteinG: 17.0, carbsG: 21.19, fatG: 53.76, fiberG: 9.3,
      vitaminDMcg: 0, vitaminB12Mcg: 0, vitaminCMg: 0, ironMg: 8.95,
      magnesiumMg: 95, zincMg: 4.62, potassiumMg: 414, calciumMg: 426,
    },
  },
  {
    id: 'flaxseed-ground',
    name: 'Ground Golden Flaxseed',
    usdaFdcId: 169414,
    group: 'healthy_fats',
    diet: 'vegan',
    cuisines: ['global'],
    servingLabel: '2 tbsp (20g)',
    servingGrams: 20,
    per100g: {
      calories: 534, proteinG: 18.29, carbsG: 28.88, fatG: 42.16, fiberG: 27.3,
      vitaminDMcg: 0, vitaminB12Mcg: 0, vitaminCMg: 0.6, ironMg: 5.73,
      magnesiumMg: 392, zincMg: 4.34, potassiumMg: 813, calciumMg: 255,
    },
  },
  {
    id: 'hemp-hearts',
    name: 'Hulled Hemp Hearts',
    usdaFdcId: 170148,
    group: 'healthy_fats',
    diet: 'vegan',
    cuisines: ['global'],
    servingLabel: '3 tbsp (30g)',
    servingGrams: 30,
    per100g: {
      calories: 553, proteinG: 31.56, carbsG: 8.67, fatG: 48.75, fiberG: 4.0,
      vitaminDMcg: 0, vitaminB12Mcg: 0, vitaminCMg: 0.5, ironMg: 7.95,
      magnesiumMg: 700, zincMg: 9.9, potassiumMg: 1200, calciumMg: 70,
    },
  },
  {
    id: 'oysters-cooked',
    name: 'Pacific Oysters (Steamed)',
    usdaFdcId: 175172,
    group: 'seafood',
    diet: 'pescatarian',
    cuisines: ['east_asian', 'mediterranean', 'global'],
    servingLabel: '85g portion',
    servingGrams: 85,
    per100g: {
      calories: 163, proteinG: 18.9, carbsG: 9.9, fatG: 4.6, fiberG: 0,
      vitaminDMcg: 8.0, vitaminB12Mcg: 28.8, vitaminCMg: 12.8, ironMg: 9.2,
      magnesiumMg: 44, zincMg: 33.2, potassiumMg: 304, calciumMg: 16,
    },
  },
  {
    id: 'rainbow-trout',
    name: 'Rainbow Trout (Baked)',
    usdaFdcId: 175154,
    group: 'seafood',
    diet: 'pescatarian',
    cuisines: ['global', 'mediterranean'],
    servingLabel: '1 fillet (140g)',
    servingGrams: 140,
    per100g: {
      calories: 168, proteinG: 24.27, carbsG: 0, fatG: 7.2, fiberG: 0,
      vitaminDMcg: 19.0, vitaminB12Mcg: 6.3, vitaminCMg: 2.0, ironMg: 0.38,
      magnesiumMg: 31, zincMg: 0.51, potassiumMg: 448, calciumMg: 86,
    },
  },
  {
    id: 'brussels-sprouts',
    name: 'Brussels Sprouts (Roasted)',
    usdaFdcId: 169971,
    group: 'vegetables',
    diet: 'vegan',
    cuisines: ['global', 'mediterranean'],
    servingLabel: '1 cup (156g)',
    servingGrams: 156,
    per100g: {
      calories: 36, proteinG: 2.55, carbsG: 7.1, fatG: 0.5, fiberG: 2.6,
      vitaminDMcg: 0, vitaminB12Mcg: 0, vitaminCMg: 62.0, ironMg: 1.2,
      magnesiumMg: 20, zincMg: 0.33, potassiumMg: 317, calciumMg: 36,
    },
  },
  {
    id: 'mango-fresh',
    name: 'Fresh Mango Cubes',
    usdaFdcId: 169910,
    group: 'fruits',
    diet: 'vegan',
    cuisines: ['south_asian', 'latin', 'east_asian'],
    servingLabel: '1 cup (165g)',
    servingGrams: 165,
    per100g: {
      calories: 60, proteinG: 0.82, carbsG: 14.98, fatG: 0.38, fiberG: 1.6,
      vitaminDMcg: 0, vitaminB12Mcg: 0, vitaminCMg: 36.4, ironMg: 0.16,
      magnesiumMg: 10, zincMg: 0.09, potassiumMg: 168, calciumMg: 11,
    },
  },
  {
    id: 'pomegranate-arils',
    name: 'Pomegranate Arils',
    usdaFdcId: 169134,
    group: 'fruits',
    diet: 'vegan',
    cuisines: ['mediterranean', 'south_asian'],
    servingLabel: '1/2 cup (87g)',
    servingGrams: 87,
    per100g: {
      calories: 83, proteinG: 1.67, carbsG: 18.7, fatG: 1.17, fiberG: 4.0,
      vitaminDMcg: 0, vitaminB12Mcg: 0, vitaminCMg: 10.2, ironMg: 0.3,
      magnesiumMg: 12, zincMg: 0.35, potassiumMg: 236, calciumMg: 10,
    },
  },
];

export const FOODS_BY_ID: Record<string, FoodItem> = Object.fromEntries(
  FOODS.map((f) => [f.id, f]),
);

export function computeNutrientsForGrams(food: FoodItem, grams: number): NutrientsPer100g {
  const factor = Math.max(0, grams) / 100;
  const p = food.per100g;
  const round1 = (v: number): number => Math.round(v * 10) / 10;
  const round2 = (v: number): number => Math.round(v * 100) / 100;
  return {
    calories: Math.round(p.calories * factor),
    proteinG: round1(p.proteinG * factor),
    carbsG: round1(p.carbsG * factor),
    fatG: round1(p.fatG * factor),
    fiberG: round1(p.fiberG * factor),
    vitaminDMcg: round2(p.vitaminDMcg * factor),
    vitaminB12Mcg: round2(p.vitaminB12Mcg * factor),
    vitaminCMg: round1(p.vitaminCMg * factor),
    ironMg: round2(p.ironMg * factor),
    magnesiumMg: round1(p.magnesiumMg * factor),
    zincMg: round2(p.zincMg * factor),
    potassiumMg: Math.round(p.potassiumMg * factor),
    calciumMg: Math.round(p.calciumMg * factor),
  };
}

export function sumNutrients(items: { food: FoodItem; grams: number }[]): NutrientsPer100g {
  const acc: NutrientsPer100g = {
    calories: 0, proteinG: 0, carbsG: 0, fatG: 0, fiberG: 0,
    vitaminDMcg: 0, vitaminB12Mcg: 0, vitaminCMg: 0, ironMg: 0,
    magnesiumMg: 0, zincMg: 0, potassiumMg: 0, calciumMg: 0,
  };
  for (const { food, grams } of items) {
    const f = Math.max(0, grams) / 100;
    const p = food.per100g;
    acc.calories += p.calories * f;
    acc.proteinG += p.proteinG * f;
    acc.carbsG += p.carbsG * f;
    acc.fatG += p.fatG * f;
    acc.fiberG += p.fiberG * f;
    acc.vitaminDMcg += p.vitaminDMcg * f;
    acc.vitaminB12Mcg += p.vitaminB12Mcg * f;
    acc.vitaminCMg += p.vitaminCMg * f;
    acc.ironMg += p.ironMg * f;
    acc.magnesiumMg += p.magnesiumMg * f;
    acc.zincMg += p.zincMg * f;
    acc.potassiumMg += p.potassiumMg * f;
    acc.calciumMg += p.calciumMg * f;
  }
  const r1 = (v: number): number => Math.round(v * 10) / 10;
  const r2 = (v: number): number => Math.round(v * 100) / 100;
  return {
    calories: Math.round(acc.calories),
    proteinG: r1(acc.proteinG),
    carbsG: r1(acc.carbsG),
    fatG: r1(acc.fatG),
    fiberG: r1(acc.fiberG),
    vitaminDMcg: r2(acc.vitaminDMcg),
    vitaminB12Mcg: r2(acc.vitaminB12Mcg),
    vitaminCMg: r1(acc.vitaminCMg),
    ironMg: r2(acc.ironMg),
    magnesiumMg: r1(acc.magnesiumMg),
    zincMg: r2(acc.zincMg),
    potassiumMg: Math.round(acc.potassiumMg),
    calciumMg: Math.round(acc.calciumMg),
  };
}

export function topFoodsForNutrient(
  key: MicronutrientKey,
  limit = 6,
  maxDiet?: DietCompatibility,
): FoodItem[] {
  const allowed = dietAllowedSet(maxDiet ?? 'omnivore');
  return [...FOODS]
    .filter((f) => allowed.has(f.diet) && f.per100g[key] > 0)
    .sort((a, b) => {
      const densityA = (a.per100g[key] * a.servingGrams) / Math.max(25, a.per100g.calories);
      const densityB = (b.per100g[key] * b.servingGrams) / Math.max(25, b.per100g.calories);
      return densityB - densityA;
    })
    .slice(0, limit);
}

export function dietAllowedSet(level: DietCompatibility): Set<DietCompatibility> {
  if (level === 'vegan') return new Set(['vegan']);
  if (level === 'vegetarian') return new Set(['vegan', 'vegetarian']);
  if (level === 'pescatarian') return new Set(['vegan', 'vegetarian', 'pescatarian']);
  return new Set(['vegan', 'vegetarian', 'pescatarian', 'omnivore']);
}
