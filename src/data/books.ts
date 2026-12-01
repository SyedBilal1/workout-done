export type BookCategory =
  | 'Strength & Barbell'
  | 'Hypertrophy Science'
  | 'Biomechanics & Mobility'
  | 'Evidence-Based Nutrition'
  | 'Recovery & Longevity'
  | 'Public-Domain Classics';

export const BOOK_CATEGORIES: BookCategory[] = [
  'Strength & Barbell',
  'Hypertrophy Science',
  'Biomechanics & Mobility',
  'Evidence-Based Nutrition',
  'Recovery & Longevity',
  'Public-Domain Classics',
];

export interface CuratedBook {
  id: string;
  title: string;
  author: string;
  category: BookCategory;
  isbn13?: string;
  coverUrl?: string;
  pages: number;
  estimatedReadingHours: number;
  isPublicDomain: boolean;
  externalUrl: string;
  externalActionLabel: string;
  accentColor: string;
  summary: string;
  keyTakeaways: string[];
}

export const ALLOWED_EXTERNAL_HOSTS = new Set([
  'openlibrary.org',
  'archive.org',
  'ods.od.nih.gov',
]);

// Every ISBN-13 and coverUrl below returned HTTP 200 against https://covers.openlibrary.org/b/isbn/<ISBN>-L.jpg?default=false
export const CURATED_BOOKS: CuratedBook[] = [
  {
    id: 'starting-strength',
    title: 'Starting Strength: Basic Barbell Training',
    author: 'Mark Rippetoe',
    category: 'Strength & Barbell',
    isbn13: '9780982522738',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780982522738-L.jpg?default=false',
    pages: 347,
    estimatedReadingHours: 7.5,
    isPublicDomain: false,
    externalUrl: 'https://openlibrary.org/isbn/9780982522738',
    externalActionLabel: 'View Edition on Open Library',
    accentColor: '#EF4444',
    summary:
      'A mechanical first-principles breakdown of how the barbell squat, press, deadlift, bench press, and power clean load the human kinetic chain around the midfoot balance point.',
    keyTakeaways: [
      'Keep the barbell vertically aligned over the center of the foot across every compound lift to maximize force transfer and protect joints.',
      'Train movement patterns around multi-joint leverage rather than isolated single-joint fatigue when building foundational strength.',
      'Add small, measurable weight increments session-to-session while sleep and protein intake support recovery.',
    ],
  },
  {
    id: 'muscle-hypertrophy-schoenfeld',
    title: 'Science and Development of Muscle Hypertrophy',
    author: 'Brad Schoenfeld, PhD',
    category: 'Hypertrophy Science',
    isbn13: '9781492519607',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9781492519607-L.jpg?default=false',
    pages: 312,
    estimatedReadingHours: 7.0,
    isPublicDomain: false,
    externalUrl: 'https://openlibrary.org/works/OL20714560W',
    externalActionLabel: 'View Work on Open Library',
    accentColor: '#10B981',
    summary:
      'Synthesizes peer-reviewed exercise physiology on mechanical tension, weekly set volume landmarks, rep-range equivalence, and nutritional protein dosing for skeletal muscle growth.',
    keyTakeaways: [
      'Mechanical tension taken close to muscular failure (1–3 reps in reserve) stimulates hypertrophy across 6–20+ rep ranges alike.',
      'Ten to twenty hard weekly sets per muscle group represents the sweet-spot dose-response curve for most lifters.',
      'Training muscles at long muscle lengths (deep stretch under load) amplifies regional sarcomere addition.',
    ],
  },
  {
    id: 'strength-training-anatomy',
    title: 'Strength Training Anatomy',
    author: 'Frédéric Delavier',
    category: 'Biomechanics & Mobility',
    isbn13: '9780736092265',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780736092265-L.jpg?default=false',
    pages: 192,
    estimatedReadingHours: 4.0,
    isPublicDomain: false,
    externalUrl: 'https://openlibrary.org/isbn/9780736092265',
    externalActionLabel: 'View Edition on Open Library',
    accentColor: '#F59E0B',
    summary:
      'Illustrates superficial and deep musculature, tendon insertions, and how subtle grip width, foot stance, or bench angle shifts fiber recruitment and joint shear.',
    keyTakeaways: [
      'Changing grip pronation/supination alters biceps vs. brachialis vs. brachioradialis torque ratios immediately.',
      'Individual femoral neck angles and torso-to-femur ratios dictate natural squat stance width and torso lean.',
      'Strengthening scapular stabilizers and rear delts prevents anterior shoulder impingement on heavy presses.',
    ],
  },
  {
    id: 'zatsiorsky-strength',
    title: 'Science and Practice of Strength Training',
    author: 'Vladimir M. Zatsiorsky & William J. Kraemer',
    category: 'Strength & Barbell',
    isbn13: '9780873224741',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780873224741-L.jpg?default=false',
    pages: 254,
    estimatedReadingHours: 5.5,
    isPublicDomain: false,
    externalUrl: 'https://openlibrary.org/works/OL2652546W',
    externalActionLabel: 'View Work on Open Library',
    accentColor: '#06B6D4',
    summary:
      'Introduces the Maximal Effort, Dynamic Effort, and Repeated Effort methods alongside force-velocity physics and fatigue-fitness periodization.',
    keyTakeaways: [
      'Rotate maximal heavy loads, submaximal explosive speed work, and high-rep hypertrophy sets to recruit the full motor-unit spectrum.',
      'Performance equals accumulated fitness minus acute neuromuscular fatigue — planned deload weeks unmask strength gains.',
      'Intra-abdominal pressure acts as a pneumatic cylinder unloading compressive forces on lumbar discs.',
    ],
  },
  {
    id: 'nsca-essentials',
    title: 'Essentials of Strength Training and Conditioning',
    author: 'G. Gregory Haff & N. Travis Triplett (NSCA)',
    category: 'Strength & Barbell',
    isbn13: '9781492501626',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9781492501626-L.jpg?default=false',
    pages: 752,
    estimatedReadingHours: 16.0,
    isPublicDomain: false,
    externalUrl: 'https://openlibrary.org/works/OL21103186W',
    externalActionLabel: 'View Reference on Open Library',
    accentColor: '#10B981',
    summary:
      'The gold-standard sports-science textbook covering bioenergetics (ATP-PCr, glycolytic, oxidative pathways), endocrine adaptations, HIIT prescription, and testing protocols.',
    keyTakeaways: [
      'Match work-to-rest intervals to the targeted energy system: 2–3 min rest restores phosphocreatine for heavy strength sets; 1:1 or 2:1 intervals drive VO2max.',
      'Order multi-joint power and core lifts early in the session before single-joint accessory movements.',
      'Monitor progressive overload via volume-load (sets × reps × kg) trends week over week.',
    ],
  },
  {
    id: 'supple-leopard',
    title: 'Becoming a Supple Leopard',
    author: 'Kelly Starrett, DPT',
    category: 'Biomechanics & Mobility',
    isbn13: '9781628600834',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9781628600834-L.jpg?default=false',
    pages: 440,
    estimatedReadingHours: 9.0,
    isPublicDomain: false,
    externalUrl: 'https://openlibrary.org/works/OL17078341W',
    externalActionLabel: 'View Work on Open Library',
    accentColor: '#F59E0B',
    summary:
      'Teaches spinal bracing sequences, rotational joint torque ("screwing feet and hands into the floor"), and targeted mobility drills to resolve movement restrictions.',
    keyTakeaways: [
      'Stack ribcage directly over the pelvis and brace abs at ~20% baseline tension before picking up any load.',
      'Create external-rotation torque at the hips and shoulders to center ball-and-socket joints stably.',
      'Restricted ankle dorsiflexion is the #1 hidden culprit behind heels rising and knees collapsing in squats.',
    ],
  },
  {
    id: 'nancy-clark-nutrition',
    title: "Nancy Clark's Sports Nutrition Guidebook",
    author: 'Nancy Clark, MS, RD',
    category: 'Evidence-Based Nutrition',
    isbn13: '9780873227308',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9780873227308-L.jpg?default=false',
    pages: 458,
    estimatedReadingHours: 9.5,
    isPublicDomain: false,
    externalUrl: 'https://openlibrary.org/works/OL3256044W',
    externalActionLabel: 'View Edition on Open Library',
    accentColor: '#10B981',
    summary:
      'Practical clinical sports dietetics translating calorie deficits, pre/post-workout carbohydrate timing, hydration electrolytes, and iron/calcium adequacy into everyday meals.',
    keyTakeaways: [
      'Moderate 350–500 kcal deficits preserve metabolic rate, training intensity, and lean muscle far better than crash diets.',
      'Pre-workout carbs top off liver and muscle glycogen so lifting output stays high even while losing fat.',
      'Distribute 25–40g high-leucine protein across Breakfast, Lunch, Post-Workout, and Dinner.',
    ],
  },
  {
    id: 'roar-stacy-sims',
    title: 'ROAR: Match Your Food and Fitness to Female Physiology',
    author: 'Stacy T. Sims, PhD',
    category: 'Evidence-Based Nutrition',
    isbn13: '9781623366865',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9781623366865-L.jpg?default=false',
    pages: 292,
    estimatedReadingHours: 6.0,
    isPublicDomain: false,
    externalUrl: 'https://openlibrary.org/works/OL20032351W',
    externalActionLabel: 'View Work on Open Library',
    accentColor: '#EF4444',
    summary:
      'Addresses sex-specific thermoregulation, menstrual-cycle recovery dynamics, iron/ferritin monitoring, and rapid post-exercise protein fueling for active women.',
    keyTakeaways: [
      'Avoid chronic fasted high-intensity training when cortisol sensitivity is high; fuel early to protect lean mass and thyroid function.',
      'Prioritize post-workout protein within 30–45 minutes to blunt muscle breakdown rapidly.',
      'Track dietary iron, Vitamin D, magnesium, and calcium closely to safeguard bone density and aerobic power.',
    ],
  },
  {
    id: 'how-not-to-die',
    title: 'How Not to Die: Whole-Food Micronutrient Science',
    author: 'Michael Greger, MD',
    category: 'Evidence-Based Nutrition',
    isbn13: '9781250066114',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9781250066114-L.jpg?default=false',
    pages: 562,
    estimatedReadingHours: 11.5,
    isPublicDomain: false,
    externalUrl: 'https://openlibrary.org/works/OL17319629W',
    externalActionLabel: 'View Work on Open Library',
    accentColor: '#10B981',
    summary:
      'Examines how fiber-rich legumes, cruciferous greens, berries, nuts, seeds, and polyphenol-dense whole foods reduce cardiometabolic risk and systemic inflammation.',
    keyTakeaways: [
      'Hitting 30–40g daily dietary fiber improves satiety hormones (GLP-1/PYY) and gut microbiome short-chain fatty acids during fat loss.',
      'Cruciferous vegetables, dark berries, and seeds pack high potassium, magnesium, and Vitamin C per calorie.',
      'Ensure reliable Vitamin B12 and Vitamin D intake whenever animal foods are reduced.',
    ],
  },
  {
    id: 'outlive-attia',
    title: 'Outlive: The Science and Art of Longevity',
    author: 'Peter Attia, MD',
    category: 'Recovery & Longevity',
    isbn13: '9781785044540',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9781785044540-L.jpg?default=false',
    pages: 448,
    estimatedReadingHours: 9.5,
    isPublicDomain: false,
    externalUrl: 'https://openlibrary.org/works/OL28148070W',
    externalActionLabel: 'View Work on Open Library',
    accentColor: '#06B6D4',
    summary:
      'Frames skeletal muscle mass, grip strength, Zone 2 mitochondrial efficiency, and VO2max peak output as the strongest modifiable predictors of healthspan.',
    keyTakeaways: [
      'Muscle acts as your body’s primary glucose sink — building lean mass directly improves insulin sensitivity.',
      'Pair 3–4 weekly resistance sessions with steady aerobic conditioning and brief VO2max intervals.',
      'Adequate daily protein (~2.0g/kg lean/target weight) prevents age-related anabolic resistance.',
    ],
  },
  {
    id: 'why-we-sleep',
    title: 'Why We Sleep: Unlocking Recovery & Metabolism',
    author: 'Matthew Walker, PhD',
    category: 'Recovery & Longevity',
    isbn13: '9781501144318',
    coverUrl: 'https://covers.openlibrary.org/b/isbn/9781501144318-L.jpg?default=false',
    pages: 368,
    estimatedReadingHours: 7.5,
    isPublicDomain: false,
    externalUrl: 'https://openlibrary.org/works/OL20168133W',
    externalActionLabel: 'View Work on Open Library',
    accentColor: '#06B6D4',
    summary:
      'Reveals how <6 hours of sleep shifts weight loss from fat to lean muscle loss (up to 60% lean tissue), elevates ghrelin hunger signaling, and impairs motor skill learning.',
    keyTakeaways: [
      'Seven to nine hours of consistent sleep keeps growth hormone pulses and testosterone optimal during calorie deficits.',
      'Sleep restriction spikes ghrelin and blunts leptin, adding ~300 kcal/day of involuntary cravings.',
      'Finish heavy caffeine 8–10 hours before bed and replenish evening magnesium.',
    ],
  },
  {
    id: 'sandow-strength-pd',
    title: 'Strength and How to Obtain It (1897 Classic)',
    author: 'Eugen Sandow',
    category: 'Public-Domain Classics',
    pages: 168,
    estimatedReadingHours: 3.2,
    isPublicDomain: true,
    externalUrl: 'https://archive.org/details/strengthandhowt00sandgoog',
    externalActionLabel: 'Read Free Full Text (Public Domain)',
    accentColor: '#F59E0B',
    summary:
      'Landmark 1897 physical-culture treatise by pioneer strongman Eugen Sandow detailing progressive dumbbell routines, anatomical mind-muscle concentration, and cold-air recovery.',
    keyTakeaways: [
      'Deliberate mental focus on contracting agonist muscles turns even light dumbbells into potent hypertrophy stimuli.',
      'Consistent daily movement, symmetrical posture, and gradual load progression outlast sporadic all-out exhaustion.',
      'Full public-domain scan available free via Internet Archive.',
    ],
  },
  {
    id: 'muller-my-system-pd',
    title: 'My System: 15 Minutes’ Work a Day for Health’s Sake (1904)',
    author: 'J. P. Müller',
    category: 'Public-Domain Classics',
    pages: 128,
    estimatedReadingHours: 2.5,
    isPublicDomain: true,
    externalUrl: 'https://archive.org/details/mysystemminutes00mlgoog',
    externalActionLabel: 'Read Free Full Text (Public Domain)',
    accentColor: '#10B981',
    summary:
      'Historically influential bodyweight mobility, trunk conditioning, and diaphragmatic breathing routine designed for equipment-free daily consistency.',
    keyTakeaways: [
      'Fifteen focused minutes of daily bodyweight calisthenics and spinal mobility eliminates zero-day inertia.',
      'Synchronize nasal inhalation with thoracic expansion and complete exhalation with abdominal flexion.',
      'Full public-domain illustrated edition readable free in browser.',
    ],
  },
];
