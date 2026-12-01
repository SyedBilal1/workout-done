import type { Gender } from '@/utils/biometrics';

export type MicronutrientKey =
  | 'vitaminDMcg'
  | 'vitaminB12Mcg'
  | 'vitaminCMg'
  | 'ironMg'
  | 'magnesiumMg'
  | 'zincMg'
  | 'potassiumMg'
  | 'calciumMg';

export interface NutrientDefinition {
  key: MicronutrientKey;
  name: string;
  shortName: string;
  unit: 'mcg' | 'mg';
  nihFactSheetUrl: string;
  whyItMatters: string;
  absorptionTip: string;
  supplementNote?: string;
}

export const NUTRIENT_DEFINITIONS: NutrientDefinition[] = [
  {
    key: 'vitaminDMcg',
    name: 'Vitamin D (Cholecalciferol)',
    shortName: 'Vit D',
    unit: 'mcg',
    nihFactSheetUrl: 'https://ods.od.nih.gov/factsheets/VitaminD-Consumer/',
    whyItMatters:
      'Regulates skeletal muscle androgen & vitamin D receptors, fast-twitch Type II fiber contractility, calcium uptake, and immune recovery between heavy training blocks.',
    absorptionTip: 'Fat-soluble: consume alongside whole eggs, salmon, avocado, or olive oil.',
    supplementNote:
      'Whole foods rarely supply the full 15–20 mcg RDA without fatty fish; 15–20 min midday sunlight or a 1,000–2,000 IU (25–50 mcg) D3 supplement is commonly needed.',
  },
  {
    key: 'vitaminB12Mcg',
    name: 'Vitamin B12 (Cobalamin)',
    shortName: 'Vit B12',
    unit: 'mcg',
    nihFactSheetUrl: 'https://ods.od.nih.gov/factsheets/VitaminB12-Consumer/',
    whyItMatters:
      'Essential cofactor for red blood cell erythropoiesis, myelin nerve conduction for motor-unit recruitment, and mitochondrial energy metabolism during fat loss.',
    absorptionTip:
      'Strict plant-based eaters require B12-fortified nutritional yeast, fortified soy milk, or cyanocobalamin supplementation.',
  },
  {
    key: 'vitaminCMg',
    name: 'Vitamin C (Ascorbic Acid)',
    shortName: 'Vit C',
    unit: 'mg',
    nihFactSheetUrl: 'https://ods.od.nih.gov/factsheets/VitaminC-Consumer/',
    whyItMatters:
      'Required for tendon and ligament procollagen hydroxylation, carnitine synthesis (fatty-acid transport into mitochondria), and buffering exercise-induced oxidative stress.',
    absorptionTip: 'Pair Vitamin C-rich produce (bell peppers, kiwi, citrus) with plant iron sources to triple non-heme iron uptake.',
  },
  {
    key: 'ironMg',
    name: 'Iron',
    shortName: 'Iron',
    unit: 'mg',
    nihFactSheetUrl: 'https://ods.od.nih.gov/factsheets/Iron-Consumer/',
    whyItMatters:
      'Forms the oxygen-carrying core of hemoglobin and muscle myoglobin; even mild depletion blunts VO2peak, work capacity, and thyroid-driven metabolic rate.',
    absorptionTip: 'Separate coffee/tea tannins by 60 minutes from iron-dense meals to preserve absorption.',
  },
  {
    key: 'magnesiumMg',
    name: 'Magnesium',
    shortName: 'Magnesium',
    unit: 'mg',
    nihFactSheetUrl: 'https://ods.od.nih.gov/factsheets/Magnesium-Consumer/',
    whyItMatters:
      'Binds directly to ATP (Mg-ATP) for every muscle contraction, calms sympathetic nervous tone for deep sleep recovery, and improves insulin-mediated glucose partitioning.',
    absorptionTip: 'Lost in sweat during HIIT; replenish daily with pumpkin seeds, spinach, black beans, and oats.',
  },
  {
    key: 'zincMg',
    name: 'Zinc',
    shortName: 'Zinc',
    unit: 'mg',
    nihFactSheetUrl: 'https://ods.od.nih.gov/factsheets/Zinc-Consumer/',
    whyItMatters:
      'Catalyzes over 300 enzymes governing muscle protein synthesis, testosterone/IGF-1 signaling, thyroid T4→T3 conversion, and tissue repair.',
    absorptionTip: 'Soaking or sprouting legumes/oats lowers phytates that otherwise chelate dietary zinc.',
  },
  {
    key: 'potassiumMg',
    name: 'Potassium',
    shortName: 'Potassium',
    unit: 'mg',
    nihFactSheetUrl: 'https://ods.od.nih.gov/factsheets/Potassium-Consumer/',
    whyItMatters:
      'Primary intracellular electrolyte driving sarcolemmal action potentials, muscle glycogen storage (stored alongside K+ and water), and blood-pressure balance.',
    absorptionTip: 'Potatoes, lentils, avocado, spinach, and bananas outperform sports drinks per calorie.',
  },
  {
    key: 'calciumMg',
    name: 'Calcium',
    shortName: 'Calcium',
    unit: 'mg',
    nihFactSheetUrl: 'https://ods.od.nih.gov/factsheets/Calcium-Consumer/',
    whyItMatters:
      'Triggers actin-myosin cross-bridge cycling inside the sarcoplasmic reticulum and reinforces bone mineral density under progressive axial loading.',
    absorptionTip: 'The gut absorbs ~500 mg maximally at once — split dairy, tofu, and leafy greens across two meals.',
  },
];

// NIH Office of Dietary Supplements Recommended Dietary Allowances / Adequate Intakes by sex & age
export function getDailyRda(gender: Gender, age: number): Record<MicronutrientKey, number> {
  const isTeen = age <= 18;
  const isOver50 = age >= 51;
  const isOver70 = age >= 71;

  if (gender === 'male') {
    return {
      vitaminDMcg: isOver70 ? 20 : 15,
      vitaminB12Mcg: 2.4,
      vitaminCMg: isTeen ? 75 : 90,
      ironMg: isTeen ? 11 : 8,
      magnesiumMg: isTeen ? 410 : age <= 30 ? 400 : 420,
      zincMg: 11,
      potassiumMg: isTeen ? 3000 : 3400,
      calciumMg: isTeen ? 1300 : isOver70 ? 1200 : 1000,
    };
  }

  return {
    vitaminDMcg: isOver70 ? 20 : 15,
    vitaminB12Mcg: 2.4,
    vitaminCMg: isTeen ? 65 : 75,
    ironMg: isTeen ? 15 : isOver50 ? 8 : 18,
    magnesiumMg: isTeen ? 360 : age <= 30 ? 310 : 320,
    zincMg: isTeen ? 9 : 8,
    potassiumMg: isTeen ? 2300 : 2600,
    calciumMg: isTeen ? 1300 : isOver50 ? 1200 : 1000,
  };
}
