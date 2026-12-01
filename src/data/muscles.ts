export type AnatomicalView = 'front' | 'back';

export type MuscleId =
  | 'chest_upper'
  | 'chest_mid'
  | 'front_delts'
  | 'side_delts'
  | 'rear_delts'
  | 'traps'
  | 'lats'
  | 'mid_back'
  | 'lower_back'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'abs'
  | 'obliques'
  | 'hip_flexors'
  | 'glutes'
  | 'quads'
  | 'hamstrings'
  | 'adductors'
  | 'calves'
  | 'cardio_system';

export interface MuscleDefinition {
  id: MuscleId;
  name: string;
  scientificName: string;
  views: AnatomicalView[];
  roleSummary: string;
}

export const MUSCLES: Record<MuscleId, MuscleDefinition> = {
  chest_upper: {
    id: 'chest_upper',
    name: 'Upper Chest',
    scientificName: 'Pectoralis Major (Clavicular Head)',
    views: ['front'],
    roleSummary: 'Flexes and horizontally adducts the humerus on 25°–45° incline pressing angles.',
  },
  chest_mid: {
    id: 'chest_mid',
    name: 'Mid & Lower Chest',
    scientificName: 'Pectoralis Major (Sternal Head)',
    views: ['front'],
    roleSummary: 'Primary horizontal pressing and flye mover across flat and slight-decline paths.',
  },
  front_delts: {
    id: 'front_delts',
    name: 'Anterior Deltoids',
    scientificName: 'Deltoideus (Pars Clavicularis)',
    views: ['front'],
    roleSummary: 'Drives shoulder flexion in overhead presses, incline presses, and dips.',
  },
  side_delts: {
    id: 'side_delts',
    name: 'Lateral Deltoids',
    scientificName: 'Deltoideus (Pars Acromialis)',
    views: ['front', 'back'],
    roleSummary: 'Abducts the humerus in the scapular plane, building shoulder width and V-taper.',
  },
  rear_delts: {
    id: 'rear_delts',
    name: 'Posterior Deltoids',
    scientificName: 'Deltoideus (Pars Spinalis)',
    views: ['back'],
    roleSummary: 'Horizontally abducts and externally rotates the shoulder to balance pressing posture.',
  },
  traps: {
    id: 'traps',
    name: 'Trapezius',
    scientificName: 'Trapezius (Upper, Middle & Lower)',
    views: ['front', 'back'],
    roleSummary: 'Elevates, retracts, and upwardly rotates the scapulae under heavy pulls and carries.',
  },
  lats: {
    id: 'lats',
    name: 'Latissimus Dorsi',
    scientificName: 'Latissimus Dorsi',
    views: ['back', 'front'],
    roleSummary: 'Extends and adducts the shoulder during pull-ups, pulldowns, and close-elbow rows.',
  },
  mid_back: {
    id: 'mid_back',
    name: 'Rhomboids & Teres Major',
    scientificName: 'Rhomboideus Major/Minor & Teres Major',
    views: ['back'],
    roleSummary: 'Retracts and stabilizes the shoulder blades for thick upper-back density.',
  },
  lower_back: {
    id: 'lower_back',
    name: 'Spinal Erectors',
    scientificName: 'Erector Spinae',
    views: ['back'],
    roleSummary: 'Maintains neutral lumbar extension during hinges, squats, and bent-over rows.',
  },
  biceps: {
    id: 'biceps',
    name: 'Biceps & Brachialis',
    scientificName: 'Biceps Brachii & Brachialis',
    views: ['front'],
    roleSummary: 'Flexes the elbow and supinates the forearm in curls and underhand pulling.',
  },
  triceps: {
    id: 'triceps',
    name: 'Triceps Brachii',
    scientificName: 'Triceps Brachii (Long, Lateral & Medial Heads)',
    views: ['back'],
    roleSummary: 'Extends the elbow in overhead extensions, pushdowns, dips, and press lockouts.',
  },
  forearms: {
    id: 'forearms',
    name: 'Forearms & Grip',
    scientificName: 'Brachioradialis & Wrist Flexors/Extensors',
    views: ['front', 'back'],
    roleSummary: 'Transmits grip force to barbells/dumbbells and stabilizes the wrist joint.',
  },
  abs: {
    id: 'abs',
    name: 'Rectus Abdominis',
    scientificName: 'Rectus Abdominis & Transversus Abdominis',
    views: ['front'],
    roleSummary: 'Flexes the thoracic spine, resists lumbar hyperextension, and braces intra-abdominal pressure.',
  },
  obliques: {
    id: 'obliques',
    name: 'Internal & External Obliques',
    scientificName: 'Obliquus Externus & Internus Abdominis',
    views: ['front'],
    roleSummary: 'Controls trunk rotation, anti-rotation, and lateral flexion.',
  },
  hip_flexors: {
    id: 'hip_flexors',
    name: 'Hip Flexors',
    scientificName: 'Iliopsoas & Rectus Femoris Proximal',
    views: ['front'],
    roleSummary: 'Flexes the femur toward the pelvis during leg raises, sprints, and mountain climbers.',
  },
  glutes: {
    id: 'glutes',
    name: 'Glutes',
    scientificName: 'Gluteus Maximus, Medius & Minimus',
    views: ['back'],
    roleSummary: 'Powerhouse hip extensor and external rotator in thrusts, deadlifts, squats, and lunges.',
  },
  quads: {
    id: 'quads',
    name: 'Quadriceps',
    scientificName: 'Quadriceps Femoris (Vastus Lateralis/Medialis/Intermedius & Rectus Femoris)',
    views: ['front'],
    roleSummary: 'Extends the knee joint under deep flexion in squats, split squats, and leg presses.',
  },
  hamstrings: {
    id: 'hamstrings',
    name: 'Hamstrings',
    scientificName: 'Biceps Femoris, Semitendinosus & Semimembranosus',
    views: ['back'],
    roleSummary: 'Extends the hip in Romanian deadlifts and flexes the knee in leg curls and sprints.',
  },
  adductors: {
    id: 'adductors',
    name: 'Inner Thigh Adductors',
    scientificName: 'Adductor Magnus, Longus & Brevis',
    views: ['front', 'back'],
    roleSummary: 'Stabilizes the pelvis and assists hip extension out of the bottom of wide squats.',
  },
  calves: {
    id: 'calves',
    name: 'Calves',
    scientificName: 'Gastrocnemius & Soleus',
    views: ['back', 'front'],
    roleSummary: 'Plantarflexes the ankle during calf raises, plyometric jumps, and running.',
  },
  cardio_system: {
    id: 'cardio_system',
    name: 'Cardiorespiratory System',
    scientificName: 'Myocardium & Oxidative Skeletal Muscle Network',
    views: ['front'],
    roleSummary: 'Elevates stroke volume, mitochondrial biogenesis, and post-exercise oxygen consumption.',
  },
};

export const ALL_MUSCLE_IDS = Object.keys(MUSCLES) as MuscleId[];
