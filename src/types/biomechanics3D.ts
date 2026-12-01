import type { Gender } from '@/utils/biometrics';

export type Vec3Tuple = [number, number, number];

export type AnatomicalMuscleId =
  | 'rectusAbdominis'
  | 'obliques'
  | 'hipFlexors'
  | 'pectorals'
  | 'anteriorDeltoids'
  | 'lateralDeltoids'
  | 'posteriorDeltoids'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'upperTraps'
  | 'latissimusDorsi'
  | 'erectorSpinae'
  | 'glutes'
  | 'quadriceps'
  | 'hamstrings'
  | 'calves';

export interface AnatomicalMuscleMeta {
  id: AnatomicalMuscleId;
  name: string;
  scientificName: string;
  originInsertion: string;
  biomechanicalRole: string;
}

export const ANATOMICAL_MUSCLE_META: Record<AnatomicalMuscleId, AnatomicalMuscleMeta> = {
  rectusAbdominis: {
    id: 'rectusAbdominis',
    name: 'Rectus Abdominis (Six-Pack)',
    scientificName: 'M. Rectus Abdominis',
    originInsertion: 'Pubic symphysis/crest → Xiphoid process & costal cartilages 5–7',
    biomechanicalRole: 'Flexes the lumbar/thoracic spine and posteriorly tilts the pelvis against gravity or cable load.',
  },
  obliques: {
    id: 'obliques',
    name: 'External & Internal Obliques',
    scientificName: 'Mm. Obliquus Externus & Internus Abdominis',
    originInsertion: 'Lower 8 ribs → Iliac crest & linea alba aponeurosis',
    biomechanicalRole: 'Drives axial trunk rotation, lateral flexion, and anti-rotation ribcage lock.',
  },
  hipFlexors: {
    id: 'hipFlexors',
    name: 'Iliopsoas & Rectus Femoris (Hip Flexors)',
    scientificName: 'M. Iliopsoas & M. Rectus Femoris',
    originInsertion: 'T12–L5 vertebrae & iliac fossa → Lesser trochanter of femur',
    biomechanicalRole: 'Flexes the femur toward the trunk in hanging leg raises, V-ups, and Captain’s Chair raises.',
  },
  pectorals: {
    id: 'pectorals',
    name: 'Pectoralis Major (Clavicular & Sternal)',
    scientificName: 'M. Pectoralis Major',
    originInsertion: 'Medial clavicle, sternum & ribs 1–6 → Intertubercular sulcus of humerus',
    biomechanicalRole: 'Horizontally adducts and flexes the humerus during bench pressing, incline pressing, and push-ups.',
  },
  anteriorDeltoids: {
    id: 'anteriorDeltoids',
    name: 'Anterior Deltoids',
    scientificName: 'M. Deltoideus (Pars Clavicularis)',
    originInsertion: 'Lateral third of clavicle → Deltoid tuberosity of humerus',
    biomechanicalRole: 'Flexes and stabilizes the shoulder in overhead pressing, front raises, and bench pressing.',
  },
  lateralDeltoids: {
    id: 'lateralDeltoids',
    name: 'Lateral Deltoids',
    scientificName: 'M. Deltoideus (Pars Acromialis)',
    originInsertion: 'Acromion of scapula → Deltoid tuberosity of humerus',
    biomechanicalRole: 'Abducts the humerus in the scapular plane and stabilizes overhead loads.',
  },
  posteriorDeltoids: {
    id: 'posteriorDeltoids',
    name: 'Posterior Deltoids',
    scientificName: 'M. Deltoideus (Pars Spinalis)',
    originInsertion: 'Spine of scapula → Deltoid tuberosity of humerus',
    biomechanicalRole: 'Horizontally extends and externally rotates the humerus during rows and pull-ups.',
  },
  biceps: {
    id: 'biceps',
    name: 'Biceps Brachii & Brachialis',
    scientificName: 'M. Biceps Brachii (Caput Longum & Breve)',
    originInsertion: 'Supraglenoid tubercle & coracoid process → Radial tuberosity',
    biomechanicalRole: 'Flexes the elbow and supinates the forearm in curls, rows, and vertical pulling.',
  },
  triceps: {
    id: 'triceps',
    name: 'Triceps Brachii (Long, Lateral & Medial)',
    scientificName: 'M. Triceps Brachii',
    originInsertion: 'Infraglenoid tubercle & posterior humerus → Olecranon of ulna',
    biomechanicalRole: 'Extends the elbow under load in rope pushdowns, overhead presses, and bench lockouts.',
  },
  forearms: {
    id: 'forearms',
    name: 'Forearm Flexors, Extensors & Brachioradialis',
    scientificName: 'M. Brachioradialis & Antebrachial Group',
    originInsertion: 'Humeral epicondyles → Carpals, metacarpals & phalanges',
    biomechanicalRole: 'Generates crush grip torque on barbells, pull-up bars, and cable ropes.',
  },
  upperTraps: {
    id: 'upperTraps',
    name: 'Trapezius & Rhomboids',
    scientificName: 'M. Trapezius & Mm. Rhomboidei',
    originInsertion: 'Occiput & C7–T12 spinous processes → Clavicle, acromion & scapular spine',
    biomechanicalRole: 'Retracts, elevates, and upwardly rotates the scapulae to anchor heavy upper-body loads.',
  },
  latissimusDorsi: {
    id: 'latissimusDorsi',
    name: 'Latissimus Dorsi',
    scientificName: 'M. Latissimus Dorsi',
    originInsertion: 'T7–L5 thoracolumbar fascia & iliac crest → Floor of bicipital groove',
    biomechanicalRole: 'Adducts and extends the humerus in pull-ups, cable rows, and kneeling cable crunches.',
  },
  erectorSpinae: {
    id: 'erectorSpinae',
    name: 'Spinal Erectors',
    scientificName: 'M. Erector Spinae (Iliocostalis, Longissimus, Spinalis)',
    originInsertion: 'Sacrum & iliac crest → Ribs & cervical/thoracic/lumbar vertebrae',
    biomechanicalRole: 'Maintains rigid lumbar extension against shear torque in squats, RDLs, and quadruped holds.',
  },
  glutes: {
    id: 'glutes',
    name: 'Gluteus Maximus & Medius',
    scientificName: 'Mm. Gluteus Maximus & Medius',
    originInsertion: 'Posterior ilium & sacrum → Gluteal tuberosity & iliotibial tract',
    biomechanicalRole: 'Drives forceful hip extension and frontal-plane pelvic stability in squats, lunges, and RDLs.',
  },
  quadriceps: {
    id: 'quadriceps',
    name: 'Quadriceps Femoris',
    scientificName: 'M. Quadriceps Femoris (Vastus Lateralis/Medialis/Intermedius & Rectus Femoris)',
    originInsertion: 'AIIS & femoral shaft → Patella & tibial tuberosity',
    biomechanicalRole: 'Extends the knee joint from deep flexion in barbell squats and weighted split lunges.',
  },
  hamstrings: {
    id: 'hamstrings',
    name: 'Hamstrings',
    scientificName: 'Mm. Biceps Femoris, Semitendinosus & Semimembranosus',
    originInsertion: 'Ischial tuberosity → Proximal tibia & head of fibula',
    biomechanicalRole: 'Extends the hip under loaded stretch in Romanian deadlifts and stabilizes the knee.',
  },
  calves: {
    id: 'calves',
    name: 'Gastrocnemius & Soleus (Calves)',
    scientificName: 'M. Triceps Surae',
    originInsertion: 'Femoral condyles & posterior tibia → Calcaneus via Achilles tendon',
    biomechanicalRole: 'Plantarflexes the ankle joint under full stretch-shortening load.',
  },
};

export type JointId =
  | 'pelvis'
  | 'lumbarSpine'
  | 'thoracicSpine'
  | 'neck'
  | 'head'
  | 'clavicleL'
  | 'clavicleR'
  | 'shoulderL'
  | 'shoulderR'
  | 'elbowL'
  | 'elbowR'
  | 'wristL'
  | 'wristR'
  | 'hipL'
  | 'hipR'
  | 'kneeL'
  | 'kneeR'
  | 'ankleL'
  | 'ankleR';

export type SkeletalJointAnglesDeg = Partial<Record<JointId, Vec3Tuple>>;

export interface SkeletalKeyframe {
  rootPosition: Vec3Tuple; // World-space meters [x, y, z] where y = 0 is floor plane
  rootRotationDeg?: Vec3Tuple; // World-space Euler degrees [rx, ry, rz]
  joints: SkeletalJointAnglesDeg;
}

export type ExercisePhaseKey = 'setup' | 'eccentric' | 'peakContraction' | 'concentric';

export interface ExercisePhaseKeyframes {
  setup: SkeletalKeyframe;
  eccentric: SkeletalKeyframe;
  peakContraction: SkeletalKeyframe;
  concentric: SkeletalKeyframe;
}

export type EquipmentApparatusKind =
  | 'floor_mat'
  | 'decline_bench'
  | 'flat_bench'
  | 'incline_bench'
  | 'preacher_bench'
  | 'roman_chair'
  | 'pullup_bar'
  | 'captains_chair'
  | 'dip_bars'
  | 'cable_pulley_high'
  | 'cable_pulley_low'
  | 'cable_crossover_dual'
  | 'lat_pulldown_machine'
  | 'chest_press_machine'
  | 'pec_deck_machine'
  | 'shoulder_press_machine'
  | 'leg_press_45'
  | 'hack_squat_machine'
  | 'leg_extension_curl_machine'
  | 'hip_abductor_machine'
  | 'smith_machine'
  | 'calf_block'
  | 'treadmill'
  | 'rowing_ergometer'
  | 'stair_climber'
  | 'elliptical_trainer'
  | 'air_bike'
  | 'fit_massager_belt'
  | 'foam_roller_mat';

export type HandheldImplementKind =
  | 'none'
  | 'barbell_back'
  | 'barbell_hands'
  | 'ez_curl_bar'
  | 'dumbbells'
  | 'dumbbell_single_right'
  | 'dumbbell_goblet_overhead'
  | 'kettlebell'
  | 'ab_wheel'
  | 'cable_rope'
  | 'cable_v_handle'
  | 'lat_bar_wide'
  | 'massage_gun';

export interface MachineUsageSetupGuide {
  seatAndPadAdjustment: string;
  consoleOrResistanceConfig: string;
  gripAndStanceCue: string;
  safetyWarnings: string[];
}

export interface EquipmentSetup3D {
  apparatus: EquipmentApparatusKind;
  implement: HandheldImplementKind;
  benchAngleDeg?: number; // e.g., -30 for decline crunch, 0 for flat, +30 for incline, +12% treadmill
  pulleyAnchorWorld?: Vec3Tuple; // Exact 3D pulley exit point for dynamic cable line tracking
  treadmillInclinePct?: number; // e.g., 12 for 12-3-30 walk, 2 for HIIT sprint
  treadmillSpeedMph?: number; // Belt animation speed scalar
  massagerBeltTarget?: 'waist' | 'lower_back' | 'thighs' | 'calves';
  massagerIntensity?: 'Low' | 'Medium' | 'High';
  foamRollerTarget?: 'quads' | 'it_band' | 'thoracic' | 'lats' | 'calves';
}

export interface ProtractorMeasurementSpec {
  label: string;
  vertexJoint: JointId;
  fromJoint: JointId | 'worldVertical' | 'benchPlane';
  toJoint: JointId;
  staticNote?: string;
}

export type CameraPresetKey =
  | 'optimal'
  | 'side'
  | 'three_quarter'
  | 'front'
  | 'rear';

export interface CameraOrbitTarget {
  azimuthDeg: number; // 0 = Front (+Z), 90 = Right Side (+X), 180 = Rear (-Z), -45 = Left 3/4
  polarDeg: number; // Degrees above horizon (e.g., 16°..45°)
  distance: number; // Meters from target
  target: Vec3Tuple; // Look-at center [x, y, z]
}

export type Exercise3DCategory =
  | 'Core & Six-Pack'
  | 'Upper Body'
  | 'Lower Body'
  | 'Gym Machines'
  | 'Cardio & Treadmill'
  | 'Recovery & Massager';

export type HumanoidBoneName =
  | 'hips'
  | 'spine'
  | 'spine1'
  | 'spine2'
  | 'neck'
  | 'head'
  | 'leftShoulder'
  | 'leftArm'
  | 'leftForeArm'
  | 'leftHand'
  | 'rightShoulder'
  | 'rightArm'
  | 'rightForeArm'
  | 'rightHand'
  | 'leftUpLeg'
  | 'leftLeg'
  | 'leftFoot'
  | 'rightUpLeg'
  | 'rightLeg'
  | 'rightFoot';

export interface AnatomicalExercise3D {
  id: string;
  name: string;
  category: Exercise3DCategory;
  subtitle: string;
  primaryMuscles: AnatomicalMuscleId[];
  secondaryMuscles: AnatomicalMuscleId[];
  equipment: EquipmentSetup3D;
  equipmentSetup?: MachineUsageSetupGuide;
  optimalCamera: CameraOrbitTarget;
  protractor: ProtractorMeasurementSpec;
  keyframes: ExercisePhaseKeyframes;
  formCues: string[];
  defaultGender?: Gender;
}
