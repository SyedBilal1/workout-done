import type {
  CameraOrbitTarget,
  EquipmentSetup3D,
  ExercisePhaseKeyframes,
  ProtractorMeasurementSpec,
} from '@/types/biomechanics3D';
import { ANATOMICAL_EXERCISES_3D_BY_ID } from './anatomicalExercises3D';

export type KinematicTemplateId =
  | 'decline_crunch'
  | 'floor_crunch'
  | 'seated_v_up'
  | 'hanging_leg_raise'
  | 'captains_chair_raise'
  | 'kneeling_cable_crunch'
  | 'quadruped_vacuum'
  | 'standing_overhead_raise'
  | 'bicycle_crunch'
  | 'half_kneeling_twist'
  | 'seated_knee_tuck'
  | 'ab_wheel_rollout'
  | 'flat_bench_press'
  | 'incline_press'
  | 'pushup_plank'
  | 'parallel_dip'
  | 'wide_pullup'
  | 'seated_cable_row'
  | 'bent_barbell_row'
  | 'single_arm_db_row'
  | 'roman_chair_extension'
  | 'standing_ohp'
  | 'lateral_raise'
  | 'standing_curl'
  | 'preacher_curl'
  | 'wrist_curl_seated'
  | 'cable_tricep_pushdown'
  | 'skull_crusher'
  | 'lat_pulldown_seated'
  | 'machine_chest_press'
  | 'pec_deck_fly'
  | 'cable_crossover_fly'
  | 'machine_shoulder_press'
  | 'leg_press_45_sled'
  | 'hack_squat_sled'
  | 'leg_extension_seated'
  | 'leg_curl_seated'
  | 'hip_abductor_seated'
  | 'back_squat'
  | 'split_lunge'
  | 'barbell_rdl'
  | 'hip_thrust_bridge'
  | 'calf_raise_block'
  | 'kettlebell_swing'
  | 'treadmill_incline_walk'
  | 'treadmill_sprint'
  | 'rowing_ergometer_stroke'
  | 'stair_climber_step'
  | 'elliptical_stride'
  | 'air_bike_sprint'
  | 'fit_massager_waist'
  | 'fit_massager_legs'
  | 'foam_roller_release'
  | 'massage_gun_flush';

export interface KinematicRigTemplate {
  keyframes: ExercisePhaseKeyframes;
  defaultEquipment: EquipmentSetup3D;
  optimalCamera: CameraOrbitTarget;
  protractor: ProtractorMeasurementSpec;
}

function fromExisting3D(id: string): KinematicRigTemplate {
  const ex = ANATOMICAL_EXERCISES_3D_BY_ID[id]!;
  return {
    keyframes: ex.keyframes,
    defaultEquipment: ex.equipment,
    optimalCamera: ex.optimalCamera,
    protractor: ex.protractor,
  };
}

export const KINEMATIC_TEMPLATES_3D: Record<KinematicTemplateId, KinematicRigTemplate> = {
  // Core & Six-Pack base templates
  decline_crunch: fromExisting3D('decline-bench-crunch'),
  floor_crunch: fromExisting3D('floor-abdominal-crunch'),
  seated_v_up: fromExisting3D('seated-v-up-tuck'),
  hanging_leg_raise: fromExisting3D('hanging-leg-raise-3d'),
  captains_chair_raise: fromExisting3D('captains-chair-knee-raise'),
  kneeling_cable_crunch: fromExisting3D('kneeling-cable-crunch'),
  quadruped_vacuum: fromExisting3D('quadruped-vacuum-birddog'),
  standing_overhead_raise: fromExisting3D('standing-overhead-db-march'),
  bicycle_crunch: fromExisting3D('bicycle-crunch-3d'),
  half_kneeling_twist: fromExisting3D('split-stance-pallof-twist'),
  seated_knee_tuck: fromExisting3D('seated-knee-tuck-extension'),

  ab_wheel_rollout: {
    defaultEquipment: { apparatus: 'floor_mat', implement: 'ab_wheel' },
    optimalCamera: { azimuthDeg: 74, polarDeg: 20, distance: 2.35, target: [0, 0.36, 0.12] },
    protractor: { label: 'Shoulder Rollout', vertexJoint: 'shoulderL', fromJoint: 'hipL', toJoint: 'wristL' },
    keyframes: {
      setup: {
        rootPosition: [0, 0.44, -0.22],
        rootRotationDeg: [46, 0, 0],
        joints: {
          lumbarSpine: [12, 0, 0],
          shoulderL: [-58, 0, 4],
          shoulderR: [-58, 0, -4],
          elbowL: [-6, 0, 0],
          elbowR: [-6, 0, 0],
          hipL: [-46, 0, 3],
          hipR: [-46, 0, -3],
          kneeL: [96, 0, 0],
          kneeR: [96, 0, 0],
        },
      },
      eccentric: {
        rootPosition: [0, 0.24, 0.08],
        rootRotationDeg: [76, 0, 0],
        joints: {
          lumbarSpine: [8, 0, 0],
          shoulderL: [-146, 0, 4],
          shoulderR: [-146, 0, -4],
          elbowL: [-6, 0, 0],
          elbowR: [-6, 0, 0],
          hipL: [-12, 0, 3],
          hipR: [-12, 0, -3],
          kneeL: [104, 0, 0],
          kneeR: [104, 0, 0],
        },
      },
      peakContraction: {
        rootPosition: [0, 0.20, 0.14],
        rootRotationDeg: [80, 0, 0],
        joints: {
          lumbarSpine: [10, 0, 0],
          shoulderL: [-156, 0, 4],
          shoulderR: [-156, 0, -4],
          elbowL: [-6, 0, 0],
          elbowR: [-6, 0, 0],
          hipL: [-8, 0, 3],
          hipR: [-8, 0, -3],
          kneeL: [106, 0, 0],
          kneeR: [106, 0, 0],
        },
      },
      concentric: {
        rootPosition: [0, 0.44, -0.22],
        rootRotationDeg: [46, 0, 0],
        joints: {
          lumbarSpine: [14, 0, 0],
          shoulderL: [-58, 0, 4],
          shoulderR: [-58, 0, -4],
          elbowL: [-6, 0, 0],
          elbowR: [-6, 0, 0],
          hipL: [-46, 0, 3],
          hipR: [-46, 0, -3],
          kneeL: [96, 0, 0],
          kneeR: [96, 0, 0],
        },
      },
    },
  },

  // Free-weight & bodyweight upper body
  flat_bench_press: fromExisting3D('flat-barbell-bench-3d'),
  incline_press: fromExisting3D('incline-dumbbell-press-3d'),
  pushup_plank: fromExisting3D('athletic-pushup-3d'),
  wide_pullup: fromExisting3D('wide-grip-pullup-3d'),
  seated_cable_row: fromExisting3D('seated-cable-row-3d'),
  standing_ohp: fromExisting3D('standing-barbell-ohp-3d'),
  lateral_raise: fromExisting3D('dumbbell-lateral-raise-3d'),
  standing_curl: fromExisting3D('standing-dumbbell-curl-3d'),
  cable_tricep_pushdown: fromExisting3D('cable-rope-pushdown-3d'),

  parallel_dip: {
    defaultEquipment: { apparatus: 'dip_bars', implement: 'none' },
    optimalCamera: { azimuthDeg: 54, polarDeg: 18, distance: 2.45, target: [0, 1.15, 0] },
    protractor: { label: 'Elbow Dip Depth', vertexJoint: 'elbowL', fromJoint: 'shoulderL', toJoint: 'wristL' },
    keyframes: {
      setup: {
        rootPosition: [0, 1.14, 0.04],
        rootRotationDeg: [10, 0, 0],
        joints: {
          shoulderL: [10, 0, 8],
          shoulderR: [10, 0, -8],
          elbowL: [-8, 0, 0],
          elbowR: [-8, 0, 0],
          hipL: [-12, 0, 2],
          hipR: [-12, 0, -2],
          kneeL: [74, 0, 0],
          kneeR: [74, 0, 0],
        },
      },
      eccentric: {
        rootPosition: [0, 0.90, 0.04],
        rootRotationDeg: [18, 0, 0],
        joints: {
          shoulderL: [54, 0, 14],
          shoulderR: [54, 0, -14],
          elbowL: [-94, 0, 0],
          elbowR: [-94, 0, 0],
          hipL: [-18, 0, 2],
          hipR: [-18, 0, -2],
          kneeL: [82, 0, 0],
          kneeR: [82, 0, 0],
        },
      },
      peakContraction: {
        rootPosition: [0, 1.15, 0.04],
        rootRotationDeg: [10, 0, 0],
        joints: {
          shoulderL: [8, 0, 8],
          shoulderR: [8, 0, -8],
          elbowL: [-4, 0, 0],
          elbowR: [-4, 0, 0],
          hipL: [-12, 0, 2],
          hipR: [-12, 0, -2],
          kneeL: [74, 0, 0],
          kneeR: [74, 0, 0],
        },
      },
      concentric: {
        rootPosition: [0, 1.14, 0.04],
        rootRotationDeg: [10, 0, 0],
        joints: {
          shoulderL: [10, 0, 8],
          shoulderR: [10, 0, -8],
          elbowL: [-8, 0, 0],
          elbowR: [-8, 0, 0],
          hipL: [-12, 0, 2],
          hipR: [-12, 0, -2],
          kneeL: [74, 0, 0],
          kneeR: [74, 0, 0],
        },
      },
    },
  },

  bent_barbell_row: {
    defaultEquipment: { apparatus: 'floor_mat', implement: 'barbell_hands' },
    optimalCamera: { azimuthDeg: 68, polarDeg: 18, distance: 2.45, target: [0, 0.82, 0] },
    protractor: { label: 'Elbow Row Pull', vertexJoint: 'elbowL', fromJoint: 'shoulderL', toJoint: 'wristL' },
    keyframes: {
      setup: {
        rootPosition: [0, 0.88, -0.12],
        joints: {
          pelvis: [58, 0, 0],
          neck: [-28, 0, 0],
          shoulderL: [-58, 0, 12],
          shoulderR: [-58, 0, -12],
          elbowL: [-8, 0, 0],
          elbowR: [-8, 0, 0],
          hipL: [-72, 0, 4],
          hipR: [-72, 0, -4],
          kneeL: [24, 0, 0],
          kneeR: [24, 0, 0],
        },
      },
      eccentric: {
        rootPosition: [0, 0.88, -0.12],
        joints: {
          pelvis: [60, 0, 0],
          neck: [-28, 0, 0],
          shoulderL: [-64, 0, 10],
          shoulderR: [-64, 0, -10],
          elbowL: [-4, 0, 0],
          elbowR: [-4, 0, 0],
          hipL: [-74, 0, 4],
          hipR: [-74, 0, -4],
          kneeL: [24, 0, 0],
          kneeR: [24, 0, 0],
        },
      },
      peakContraction: {
        rootPosition: [0, 0.88, -0.12],
        joints: {
          pelvis: [56, 0, 0],
          neck: [-26, 0, 0],
          shoulderL: [24, 0, 26],
          shoulderR: [24, 0, -26],
          elbowL: [-106, 0, 0],
          elbowR: [-106, 0, 0],
          hipL: [-70, 0, 4],
          hipR: [-70, 0, -4],
          kneeL: [24, 0, 0],
          kneeR: [24, 0, 0],
        },
      },
      concentric: {
        rootPosition: [0, 0.88, -0.12],
        joints: {
          pelvis: [58, 0, 0],
          neck: [-28, 0, 0],
          shoulderL: [-58, 0, 12],
          shoulderR: [-58, 0, -12],
          elbowL: [-8, 0, 0],
          elbowR: [-8, 0, 0],
          hipL: [-72, 0, 4],
          hipR: [-72, 0, -4],
          kneeL: [24, 0, 0],
          kneeR: [24, 0, 0],
        },
      },
    },
  },

  single_arm_db_row: {
    defaultEquipment: { apparatus: 'flat_bench', implement: 'dumbbell_single_right' },
    optimalCamera: { azimuthDeg: -68, polarDeg: 20, distance: 2.35, target: [0, 0.72, 0] },
    protractor: { label: 'Lat Row Arc', vertexJoint: 'elbowR', fromJoint: 'shoulderR', toJoint: 'wristR' },
    keyframes: {
      setup: {
        rootPosition: [0.16, 0.82, 0.04],
        joints: {
          pelvis: [64, 0, 0],
          neck: [-30, 0, 0],
          shoulderL: [-68, 0, 4],
          elbowL: [-8, 0, 0],
          shoulderR: [-66, 0, -6],
          elbowR: [-6, 0, 0],
          hipL: [-76, 0, 4],
          kneeL: [78, 0, 0],
          hipR: [-52, 0, -6],
          kneeR: [18, 0, 0],
        },
      },
      eccentric: {
        rootPosition: [0.16, 0.82, 0.04],
        joints: {
          pelvis: [64, 0, 0],
          thoracicSpine: [0, -8, 0],
          neck: [-30, 0, 0],
          shoulderL: [-68, 0, 4],
          elbowL: [-8, 0, 0],
          shoulderR: [-74, 0, -4],
          elbowR: [-4, 0, 0],
          hipL: [-76, 0, 4],
          kneeL: [78, 0, 0],
          hipR: [-52, 0, -6],
          kneeR: [18, 0, 0],
        },
      },
      peakContraction: {
        rootPosition: [0.16, 0.82, 0.04],
        joints: {
          pelvis: [64, 0, 0],
          thoracicSpine: [0, 10, 0],
          neck: [-30, 0, 0],
          shoulderL: [-68, 0, 4],
          elbowL: [-8, 0, 0],
          shoulderR: [28, 0, -14],
          elbowR: [-104, 0, 0],
          hipL: [-76, 0, 4],
          kneeL: [78, 0, 0],
          hipR: [-52, 0, -6],
          kneeR: [18, 0, 0],
        },
      },
      concentric: {
        rootPosition: [0.16, 0.82, 0.04],
        joints: {
          pelvis: [64, 0, 0],
          neck: [-30, 0, 0],
          shoulderL: [-68, 0, 4],
          elbowL: [-8, 0, 0],
          shoulderR: [-66, 0, -6],
          elbowR: [-6, 0, 0],
          hipL: [-76, 0, 4],
          kneeL: [78, 0, 0],
          hipR: [-52, 0, -6],
          kneeR: [18, 0, 0],
        },
      },
    },
  },

  roman_chair_extension: {
    defaultEquipment: { apparatus: 'roman_chair', implement: 'none' },
    optimalCamera: { azimuthDeg: 78, polarDeg: 18, distance: 2.4, target: [0, 0.72, 0.1] },
    protractor: { label: 'Hip Extension', vertexJoint: 'pelvis', fromJoint: 'thoracicSpine', toJoint: 'kneeL' },
    keyframes: {
      setup: {
        rootPosition: [0, 0.78, 0.14],
        rootRotationDeg: [44, 0, 0],
        joints: {
          shoulderL: [-125, 0, 36],
          shoulderR: [-125, 0, -36],
          elbowL: [-118, 0, 0],
          elbowR: [-118, 0, 0],
        },
      },
      eccentric: {
        rootPosition: [0, 0.78, 0.14],
        rootRotationDeg: [44, 0, 0],
        joints: {
          pelvis: [58, 0, 0],
          lumbarSpine: [10, 0, 0],
          shoulderL: [-125, 0, 36],
          shoulderR: [-125, 0, -36],
          elbowL: [-118, 0, 0],
          elbowR: [-118, 0, 0],
        },
      },
      peakContraction: {
        rootPosition: [0, 0.78, 0.14],
        rootRotationDeg: [44, 0, 0],
        joints: {
          pelvis: [-4, 0, 0],
          lumbarSpine: [-4, 0, 0],
          shoulderL: [-125, 0, 36],
          shoulderR: [-125, 0, -36],
          elbowL: [-118, 0, 0],
          elbowR: [-118, 0, 0],
        },
      },
      concentric: {
        rootPosition: [0, 0.78, 0.14],
        rootRotationDeg: [44, 0, 0],
        joints: {
          shoulderL: [-125, 0, 36],
          shoulderR: [-125, 0, -36],
          elbowL: [-118, 0, 0],
          elbowR: [-118, 0, 0],
        },
      },
    },
  },

  preacher_curl: {
    defaultEquipment: { apparatus: 'preacher_bench', implement: 'ez_curl_bar' },
    optimalCamera: { azimuthDeg: 58, polarDeg: 20, distance: 2.25, target: [0, 0.82, 0.08] },
    protractor: { label: 'Preacher Elbow Angle', vertexJoint: 'elbowL', fromJoint: 'shoulderL', toJoint: 'wristL' },
    keyframes: {
      setup: {
        rootPosition: [0, 0.48, -0.24],
        joints: {
          lumbarSpine: [14, 0, 0],
          shoulderL: [-54, 0, 4],
          shoulderR: [-54, 0, -4],
          elbowL: [-32, 0, 0],
          elbowR: [-32, 0, 0],
          hipL: [-84, 0, 10],
          hipR: [-84, 0, -10],
          kneeL: [86, 0, 0],
          kneeR: [86, 0, 0],
        },
      },
      eccentric: {
        rootPosition: [0, 0.48, -0.24],
        joints: {
          lumbarSpine: [14, 0, 0],
          shoulderL: [-54, 0, 4],
          shoulderR: [-54, 0, -4],
          elbowL: [-12, 0, 0],
          elbowR: [-12, 0, 0],
          hipL: [-84, 0, 10],
          hipR: [-84, 0, -10],
          kneeL: [86, 0, 0],
          kneeR: [86, 0, 0],
        },
      },
      peakContraction: {
        rootPosition: [0, 0.48, -0.24],
        joints: {
          lumbarSpine: [14, 0, 0],
          shoulderL: [-54, 0, 4],
          shoulderR: [-54, 0, -4],
          elbowL: [-124, 0, 0],
          elbowR: [-124, 0, 0],
          hipL: [-84, 0, 10],
          hipR: [-84, 0, -10],
          kneeL: [86, 0, 0],
          kneeR: [86, 0, 0],
        },
      },
      concentric: {
        rootPosition: [0, 0.48, -0.24],
        joints: {
          lumbarSpine: [14, 0, 0],
          shoulderL: [-54, 0, 4],
          shoulderR: [-54, 0, -4],
          elbowL: [-32, 0, 0],
          elbowR: [-32, 0, 0],
          hipL: [-84, 0, 10],
          hipR: [-84, 0, -10],
          kneeL: [86, 0, 0],
          kneeR: [86, 0, 0],
        },
      },
    },
  },

  wrist_curl_seated: {
    defaultEquipment: { apparatus: 'flat_bench', implement: 'ez_curl_bar' },
    optimalCamera: { azimuthDeg: 46, polarDeg: 22, distance: 2.05, target: [0, 0.62, 0.16] },
    protractor: { label: 'Wrist Flexion', vertexJoint: 'wristL', fromJoint: 'elbowL', toJoint: 'kneeL' },
    keyframes: {
      setup: {
        rootPosition: [0, 0.48, -0.08],
        joints: {
          lumbarSpine: [22, 0, 0],
          shoulderL: [-28, 0, 4],
          shoulderR: [-28, 0, -4],
          elbowL: [-72, 0, 0],
          elbowR: [-72, 0, 0],
          wristL: [0, 0, 0],
          wristR: [0, 0, 0],
          hipL: [-88, 0, 8],
          hipR: [-88, 0, -8],
          kneeL: [88, 0, 0],
          kneeR: [88, 0, 0],
        },
      },
      eccentric: {
        rootPosition: [0, 0.48, -0.08],
        joints: {
          lumbarSpine: [22, 0, 0],
          shoulderL: [-28, 0, 4],
          shoulderR: [-28, 0, -4],
          elbowL: [-72, 0, 0],
          elbowR: [-72, 0, 0],
          wristL: [34, 0, 0],
          wristR: [34, 0, 0],
          hipL: [-88, 0, 8],
          hipR: [-88, 0, -8],
          kneeL: [88, 0, 0],
          kneeR: [88, 0, 0],
        },
      },
      peakContraction: {
        rootPosition: [0, 0.48, -0.08],
        joints: {
          lumbarSpine: [22, 0, 0],
          shoulderL: [-28, 0, 4],
          shoulderR: [-28, 0, -4],
          elbowL: [-72, 0, 0],
          elbowR: [-72, 0, 0],
          wristL: [-46, 0, 0],
          wristR: [-46, 0, 0],
          hipL: [-88, 0, 8],
          hipR: [-88, 0, -8],
          kneeL: [88, 0, 0],
          kneeR: [88, 0, 0],
        },
      },
      concentric: {
        rootPosition: [0, 0.48, -0.08],
        joints: {
          lumbarSpine: [22, 0, 0],
          shoulderL: [-28, 0, 4],
          shoulderR: [-28, 0, -4],
          elbowL: [-72, 0, 0],
          elbowR: [-72, 0, 0],
          wristL: [0, 0, 0],
          wristR: [0, 0, 0],
          hipL: [-88, 0, 8],
          hipR: [-88, 0, -8],
          kneeL: [88, 0, 0],
          kneeR: [88, 0, 0],
        },
      },
    },
  },

  skull_crusher: {
    defaultEquipment: { apparatus: 'flat_bench', implement: 'ez_curl_bar' },
    optimalCamera: { azimuthDeg: 68, polarDeg: 22, distance: 2.25, target: [0, 0.62, -0.15] },
    protractor: { label: 'Tricep Extension', vertexJoint: 'elbowL', fromJoint: 'shoulderL', toJoint: 'wristL' },
    keyframes: {
      setup: {
        rootPosition: [0, 0.50, 0.16],
        rootRotationDeg: [-90, 0, 0],
        joints: {
          shoulderL: [-98, 0, 8],
          shoulderR: [-98, 0, -8],
          elbowL: [-8, 0, 0],
          elbowR: [-8, 0, 0],
          hipL: [12, 0, 14],
          hipR: [12, 0, -14],
          kneeL: [84, 0, 0],
          kneeR: [84, 0, 0],
        },
      },
      eccentric: {
        rootPosition: [0, 0.50, 0.16],
        rootRotationDeg: [-90, 0, 0],
        joints: {
          shoulderL: [-106, 0, 8],
          shoulderR: [-106, 0, -8],
          elbowL: [-112, 0, 0],
          elbowR: [-112, 0, 0],
          hipL: [12, 0, 14],
          hipR: [12, 0, -14],
          kneeL: [84, 0, 0],
          kneeR: [84, 0, 0],
        },
      },
      peakContraction: {
        rootPosition: [0, 0.50, 0.16],
        rootRotationDeg: [-90, 0, 0],
        joints: {
          shoulderL: [-96, 0, 8],
          shoulderR: [-96, 0, -8],
          elbowL: [-4, 0, 0],
          elbowR: [-4, 0, 0],
          hipL: [12, 0, 14],
          hipR: [12, 0, -14],
          kneeL: [84, 0, 0],
          kneeR: [84, 0, 0],
        },
      },
      concentric: {
        rootPosition: [0, 0.50, 0.16],
        rootRotationDeg: [-90, 0, 0],
        joints: {
          shoulderL: [-98, 0, 8],
          shoulderR: [-98, 0, -8],
          elbowL: [-8, 0, 0],
          elbowR: [-8, 0, 0],
          hipL: [12, 0, 14],
          hipR: [12, 0, -14],
          kneeL: [84, 0, 0],
          kneeR: [84, 0, 0],
        },
      },
    },
  },

  // Modern Gym Machines
  lat_pulldown_seated: {
    defaultEquipment: { apparatus: 'lat_pulldown_machine', implement: 'lat_bar_wide' },
    optimalCamera: { azimuthDeg: 44, polarDeg: 18, distance: 2.55, target: [0, 1.05, 0.08] },
    protractor: { label: 'Lat Pulldown Arc', vertexJoint: 'elbowL', fromJoint: 'shoulderL', toJoint: 'wristL' },
    keyframes: {
      setup: {
        rootPosition: [0, 0.50, -0.02],
        joints: {
          thoracicSpine: [-6, 0, 0],
          shoulderL: [-166, 0, 26],
          shoulderR: [-166, 0, -26],
          elbowL: [-10, 0, 0],
          elbowR: [-10, 0, 0],
          hipL: [-88, 0, 10],
          hipR: [-88, 0, -10],
          kneeL: [88, 0, 0],
          kneeR: [88, 0, 0],
        },
      },
      eccentric: {
        rootPosition: [0, 0.50, -0.02],
        joints: {
          thoracicSpine: [-4, 0, 0],
          shoulderL: [-174, 0, 24],
          shoulderR: [-174, 0, -24],
          elbowL: [-6, 0, 0],
          elbowR: [-6, 0, 0],
          hipL: [-88, 0, 10],
          hipR: [-88, 0, -10],
          kneeL: [88, 0, 0],
          kneeR: [88, 0, 0],
        },
      },
      peakContraction: {
        rootPosition: [0, 0.50, -0.02],
        joints: {
          thoracicSpine: [-14, 0, 0],
          shoulderL: [-44, 0, 56],
          shoulderR: [-44, 0, -56],
          elbowL: [-114, 0, 0],
          elbowR: [-114, 0, 0],
          hipL: [-88, 0, 10],
          hipR: [-88, 0, -10],
          kneeL: [88, 0, 0],
          kneeR: [88, 0, 0],
        },
      },
      concentric: {
        rootPosition: [0, 0.50, -0.02],
        joints: {
          thoracicSpine: [-6, 0, 0],
          shoulderL: [-166, 0, 26],
          shoulderR: [-166, 0, -26],
          elbowL: [-10, 0, 0],
          elbowR: [-10, 0, 0],
          hipL: [-88, 0, 10],
          hipR: [-88, 0, -10],
          kneeL: [88, 0, 0],
          kneeR: [88, 0, 0],
        },
      },
    },
  },

  machine_chest_press: {
    defaultEquipment: { apparatus: 'chest_press_machine', implement: 'none' },
    optimalCamera: { azimuthDeg: 46, polarDeg: 18, distance: 2.45, target: [0, 0.88, 0] },
    protractor: { label: 'Press Extension', vertexJoint: 'elbowL', fromJoint: 'shoulderL', toJoint: 'wristL' },
    keyframes: {
      setup: {
        rootPosition: [0, 0.50, 0.0],
        joints: {
          shoulderL: [-22, 0, 52],
          shoulderR: [-22, 0, -52],
          elbowL: [-94, 0, 0],
          elbowR: [-94, 0, 0],
          hipL: [-88, 0, 10],
          hipR: [-88, 0, -10],
          kneeL: [88, 0, 0],
          kneeR: [88, 0, 0],
        },
      },
      eccentric: {
        rootPosition: [0, 0.50, 0.0],
        joints: {
          shoulderL: [8, 0, 58],
          shoulderR: [8, 0, -58],
          elbowL: [-104, 0, 0],
          elbowR: [-104, 0, 0],
          hipL: [-88, 0, 10],
          hipR: [-88, 0, -10],
          kneeL: [88, 0, 0],
          kneeR: [88, 0, 0],
        },
      },
      peakContraction: {
        rootPosition: [0, 0.50, 0.0],
        joints: {
          shoulderL: [-84, -12, 14],
          shoulderR: [-84, 12, -14],
          elbowL: [-8, 0, 0],
          elbowR: [-8, 0, 0],
          hipL: [-88, 0, 10],
          hipR: [-88, 0, -10],
          kneeL: [88, 0, 0],
          kneeR: [88, 0, 0],
        },
      },
      concentric: {
        rootPosition: [0, 0.50, 0.0],
        joints: {
          shoulderL: [-22, 0, 52],
          shoulderR: [-22, 0, -52],
          elbowL: [-94, 0, 0],
          elbowR: [-94, 0, 0],
          hipL: [-88, 0, 10],
          hipR: [-88, 0, -10],
          kneeL: [88, 0, 0],
          kneeR: [88, 0, 0],
        },
      },
    },
  },

  pec_deck_fly: {
    defaultEquipment: { apparatus: 'pec_deck_machine', implement: 'none' },
    optimalCamera: { azimuthDeg: 34, polarDeg: 20, distance: 2.45, target: [0, 0.90, 0] },
    protractor: { label: 'Horizontal Adduction', vertexJoint: 'shoulderL', fromJoint: 'shoulderR', toJoint: 'wristL' },
    keyframes: {
      setup: {
        rootPosition: [0, 0.50, 0.0],
        joints: {
          shoulderL: [-82, 48, 72],
          shoulderR: [-82, -48, -72],
          elbowL: [-22, 0, 0],
          elbowR: [-22, 0, 0],
          hipL: [-88, 0, 10],
          hipR: [-88, 0, -10],
          kneeL: [88, 0, 0],
          kneeR: [88, 0, 0],
        },
      },
      eccentric: {
        rootPosition: [0, 0.50, 0.0],
        joints: {
          shoulderL: [-78, 62, 78],
          shoulderR: [-78, -62, -78],
          elbowL: [-24, 0, 0],
          elbowR: [-24, 0, 0],
          hipL: [-88, 0, 10],
          hipR: [-88, 0, -10],
          kneeL: [88, 0, 0],
          kneeR: [88, 0, 0],
        },
      },
      peakContraction: {
        rootPosition: [0, 0.50, 0.0],
        joints: {
          shoulderL: [-86, -18, 8],
          shoulderR: [-86, 18, -8],
          elbowL: [-16, 0, 0],
          elbowR: [-16, 0, 0],
          hipL: [-88, 0, 10],
          hipR: [-88, 0, -10],
          kneeL: [88, 0, 0],
          kneeR: [88, 0, 0],
        },
      },
      concentric: {
        rootPosition: [0, 0.50, 0.0],
        joints: {
          shoulderL: [-82, 48, 72],
          shoulderR: [-82, -48, -72],
          elbowL: [-22, 0, 0],
          elbowR: [-22, 0, 0],
          hipL: [-88, 0, 10],
          hipR: [-88, 0, -10],
          kneeL: [88, 0, 0],
          kneeR: [88, 0, 0],
        },
      },
    },
  },

  cable_crossover_fly: {
    defaultEquipment: { apparatus: 'cable_crossover_dual', implement: 'none', pulleyAnchorWorld: [0, 1.65, -0.24] },
    optimalCamera: { azimuthDeg: 32, polarDeg: 16, distance: 2.75, target: [0, 1.02, 0] },
    protractor: { label: 'Cable Fly Convergence', vertexJoint: 'shoulderL', fromJoint: 'hipL', toJoint: 'wristL' },
    keyframes: {
      setup: {
        rootPosition: [0, 0.92, 0.14],
        joints: {
          lumbarSpine: [10, 0, 0],
          shoulderL: [-42, 34, 68],
          shoulderR: [-42, -34, -68],
          elbowL: [-22, 0, 0],
          elbowR: [-22, 0, 0],
          hipL: [-18, 0, 3],
          kneeL: [22, 0, 0],
          hipR: [12, 0, -3],
          kneeR: [14, 0, 0],
        },
      },
      eccentric: {
        rootPosition: [0, 0.92, 0.14],
        joints: {
          lumbarSpine: [10, 0, 0],
          shoulderL: [-34, 48, 78],
          shoulderR: [-34, -48, -78],
          elbowL: [-24, 0, 0],
          elbowR: [-24, 0, 0],
          hipL: [-18, 0, 3],
          kneeL: [22, 0, 0],
          hipR: [12, 0, -3],
          kneeR: [14, 0, 0],
        },
      },
      peakContraction: {
        rootPosition: [0, 0.92, 0.14],
        joints: {
          lumbarSpine: [12, 0, 0],
          shoulderL: [-64, -22, 8],
          shoulderR: [-64, 22, -8],
          elbowL: [-18, 0, 0],
          elbowR: [-18, 0, 0],
          hipL: [-18, 0, 3],
          kneeL: [22, 0, 0],
          hipR: [12, 0, -3],
          kneeR: [14, 0, 0],
        },
      },
      concentric: {
        rootPosition: [0, 0.92, 0.14],
        joints: {
          lumbarSpine: [10, 0, 0],
          shoulderL: [-42, 34, 68],
          shoulderR: [-42, -34, -68],
          elbowL: [-22, 0, 0],
          elbowR: [-22, 0, 0],
          hipL: [-18, 0, 3],
          kneeL: [22, 0, 0],
          hipR: [12, 0, -3],
          kneeR: [14, 0, 0],
        },
      },
    },
  },

  machine_shoulder_press: {
    defaultEquipment: { apparatus: 'shoulder_press_machine', implement: 'none' },
    optimalCamera: { azimuthDeg: 42, polarDeg: 18, distance: 2.5, target: [0, 0.98, 0] },
    protractor: { label: 'Overhead Lockout', vertexJoint: 'elbowL', fromJoint: 'shoulderL', toJoint: 'wristL' },
    keyframes: {
      setup: {
        rootPosition: [0, 0.50, 0.0],
        joints: {
          shoulderL: [-54, 0, 46],
          shoulderR: [-54, 0, -46],
          elbowL: [-108, 0, 0],
          elbowR: [-108, 0, 0],
          hipL: [-88, 0, 10],
          hipR: [-88, 0, -10],
          kneeL: [88, 0, 0],
          kneeR: [88, 0, 0],
        },
      },
      eccentric: {
        rootPosition: [0, 0.50, 0.0],
        joints: {
          shoulderL: [-46, 0, 52],
          shoulderR: [-46, 0, -52],
          elbowL: [-116, 0, 0],
          elbowR: [-116, 0, 0],
          hipL: [-88, 0, 10],
          hipR: [-88, 0, -10],
          kneeL: [88, 0, 0],
          kneeR: [88, 0, 0],
        },
      },
      peakContraction: {
        rootPosition: [0, 0.50, 0.0],
        joints: {
          shoulderL: [-170, 0, 12],
          shoulderR: [-170, 0, -12],
          elbowL: [-8, 0, 0],
          elbowR: [-8, 0, 0],
          hipL: [-88, 0, 10],
          hipR: [-88, 0, -10],
          kneeL: [88, 0, 0],
          kneeR: [88, 0, 0],
        },
      },
      concentric: {
        rootPosition: [0, 0.50, 0.0],
        joints: {
          shoulderL: [-54, 0, 46],
          shoulderR: [-54, 0, -46],
          elbowL: [-108, 0, 0],
          elbowR: [-108, 0, 0],
          hipL: [-88, 0, 10],
          hipR: [-88, 0, -10],
          kneeL: [88, 0, 0],
          kneeR: [88, 0, 0],
        },
      },
    },
  },

  leg_press_45_sled: {
    defaultEquipment: { apparatus: 'leg_press_45', implement: 'none' },
    optimalCamera: { azimuthDeg: 74, polarDeg: 20, distance: 2.55, target: [0, 0.52, -0.05] },
    protractor: { label: 'Sled Knee Flexion', vertexJoint: 'kneeL', fromJoint: 'hipL', toJoint: 'ankleL' },
    keyframes: {
      setup: {
        rootPosition: [0, 0.18, -0.32],
        rootRotationDeg: [-52, 0, 0],
        joints: {
          neck: [18, 0, 0],
          shoulderL: [14, 0, 14],
          shoulderR: [14, 0, -14],
          elbowL: [-34, 0, 0],
          elbowR: [-34, 0, 0],
          hipL: [-82, 0, 8],
          hipR: [-82, 0, -8],
          kneeL: [12, 0, 0],
          kneeR: [12, 0, 0],
        },
      },
      eccentric: {
        rootPosition: [0, 0.18, -0.32],
        rootRotationDeg: [-52, 0, 0],
        joints: {
          neck: [18, 0, 0],
          shoulderL: [14, 0, 14],
          shoulderR: [14, 0, -14],
          elbowL: [-34, 0, 0],
          elbowR: [-34, 0, 0],
          hipL: [-126, 0, 10],
          hipR: [-126, 0, -10],
          kneeL: [108, 0, 0],
          kneeR: [108, 0, 0],
          ankleL: [-18, 0, 0],
          ankleR: [-18, 0, 0],
        },
      },
      peakContraction: {
        rootPosition: [0, 0.18, -0.32],
        rootRotationDeg: [-52, 0, 0],
        joints: {
          neck: [18, 0, 0],
          shoulderL: [14, 0, 14],
          shoulderR: [14, 0, -14],
          elbowL: [-34, 0, 0],
          elbowR: [-34, 0, 0],
          hipL: [-80, 0, 8],
          hipR: [-80, 0, -8],
          kneeL: [8, 0, 0],
          kneeR: [8, 0, 0],
        },
      },
      concentric: {
        rootPosition: [0, 0.18, -0.32],
        rootRotationDeg: [-52, 0, 0],
        joints: {
          neck: [18, 0, 0],
          shoulderL: [14, 0, 14],
          shoulderR: [14, 0, -14],
          elbowL: [-34, 0, 0],
          elbowR: [-34, 0, 0],
          hipL: [-82, 0, 8],
          hipR: [-82, 0, -8],
          kneeL: [12, 0, 0],
          kneeR: [12, 0, 0],
        },
      },
    },
  },

  hack_squat_sled: {
    defaultEquipment: { apparatus: 'hack_squat_machine', implement: 'none' },
    optimalCamera: { azimuthDeg: 62, polarDeg: 16, distance: 2.55, target: [0, 0.78, 0] },
    protractor: { label: 'Hack Squat Depth', vertexJoint: 'kneeL', fromJoint: 'hipL', toJoint: 'ankleL' },
    keyframes: {
      setup: {
        rootPosition: [0, 0.90, -0.06],
        rootRotationDeg: [-18, 0, 0],
        joints: {
          shoulderL: [-12, 0, 18],
          shoulderR: [-12, 0, -18],
          elbowL: [-110, 0, 0],
          elbowR: [-110, 0, 0],
          hipL: [14, 0, 6],
          hipR: [14, 0, -6],
          kneeL: [10, 0, 0],
          kneeR: [10, 0, 0],
        },
      },
      eccentric: {
        rootPosition: [0, 0.50, -0.22],
        rootRotationDeg: [-18, 0, 0],
        joints: {
          shoulderL: [-12, 0, 18],
          shoulderR: [-12, 0, -18],
          elbowL: [-110, 0, 0],
          elbowR: [-110, 0, 0],
          hipL: [-96, 0, 8],
          hipR: [-96, 0, -8],
          kneeL: [118, 0, 0],
          kneeR: [118, 0, 0],
          ankleL: [-24, 0, 0],
          ankleR: [-24, 0, 0],
        },
      },
      peakContraction: {
        rootPosition: [0, 0.91, -0.06],
        rootRotationDeg: [-18, 0, 0],
        joints: {
          shoulderL: [-12, 0, 18],
          shoulderR: [-12, 0, -18],
          elbowL: [-110, 0, 0],
          elbowR: [-110, 0, 0],
          hipL: [14, 0, 6],
          hipR: [14, 0, -6],
          kneeL: [6, 0, 0],
          kneeR: [6, 0, 0],
        },
      },
      concentric: {
        rootPosition: [0, 0.90, -0.06],
        rootRotationDeg: [-18, 0, 0],
        joints: {
          shoulderL: [-12, 0, 18],
          shoulderR: [-12, 0, -18],
          elbowL: [-110, 0, 0],
          elbowR: [-110, 0, 0],
          hipL: [14, 0, 6],
          hipR: [14, 0, -6],
          kneeL: [10, 0, 0],
          kneeR: [10, 0, 0],
        },
      },
    },
  },

  leg_extension_seated: {
    defaultEquipment: { apparatus: 'leg_extension_curl_machine', implement: 'none' },
    optimalCamera: { azimuthDeg: 62, polarDeg: 18, distance: 2.35, target: [0, 0.56, 0.1] },
    protractor: { label: 'Knee Extension', vertexJoint: 'kneeL', fromJoint: 'hipL', toJoint: 'ankleL' },
    keyframes: {
      setup: {
        rootPosition: [0, 0.52, -0.06],
        joints: {
          thoracicSpine: [-6, 0, 0],
          shoulderL: [12, 0, 10],
          shoulderR: [12, 0, -10],
          elbowL: [-24, 0, 0],
          elbowR: [-24, 0, 0],
          hipL: [-88, 0, 5],
          hipR: [-88, 0, -5],
          kneeL: [94, 0, 0],
          kneeR: [94, 0, 0],
        },
      },
      eccentric: {
        rootPosition: [0, 0.52, -0.06],
        joints: {
          thoracicSpine: [-6, 0, 0],
          shoulderL: [12, 0, 10],
          shoulderR: [12, 0, -10],
          elbowL: [-24, 0, 0],
          elbowR: [-24, 0, 0],
          hipL: [-88, 0, 5],
          hipR: [-88, 0, -5],
          kneeL: [104, 0, 0],
          kneeR: [104, 0, 0],
        },
      },
      peakContraction: {
        rootPosition: [0, 0.52, -0.06],
        joints: {
          thoracicSpine: [-6, 0, 0],
          shoulderL: [12, 0, 10],
          shoulderR: [12, 0, -10],
          elbowL: [-24, 0, 0],
          elbowR: [-24, 0, 0],
          hipL: [-88, 0, 5],
          hipR: [-88, 0, -5],
          kneeL: [4, 0, 0],
          kneeR: [4, 0, 0],
          ankleL: [-14, 0, 0],
          ankleR: [-14, 0, 0],
        },
      },
      concentric: {
        rootPosition: [0, 0.52, -0.06],
        joints: {
          thoracicSpine: [-6, 0, 0],
          shoulderL: [12, 0, 10],
          shoulderR: [12, 0, -10],
          elbowL: [-24, 0, 0],
          elbowR: [-24, 0, 0],
          hipL: [-88, 0, 5],
          hipR: [-88, 0, -5],
          kneeL: [94, 0, 0],
          kneeR: [94, 0, 0],
        },
      },
    },
  },

  leg_curl_seated: {
    defaultEquipment: { apparatus: 'leg_extension_curl_machine', implement: 'none' },
    optimalCamera: { azimuthDeg: 70, polarDeg: 18, distance: 2.35, target: [0, 0.56, 0.08] },
    protractor: { label: 'Hamstring Curl', vertexJoint: 'kneeL', fromJoint: 'hipL', toJoint: 'ankleL' },
    keyframes: {
      setup: {
        rootPosition: [0, 0.52, -0.06],
        joints: {
          thoracicSpine: [-6, 0, 0],
          shoulderL: [10, 0, 10],
          shoulderR: [10, 0, -10],
          elbowL: [-28, 0, 0],
          elbowR: [-28, 0, 0],
          hipL: [-88, 0, 5],
          hipR: [-88, 0, -5],
          kneeL: [12, 0, 0],
          kneeR: [12, 0, 0],
        },
      },
      eccentric: {
        rootPosition: [0, 0.52, -0.06],
        joints: {
          thoracicSpine: [-6, 0, 0],
          shoulderL: [10, 0, 10],
          shoulderR: [10, 0, -10],
          elbowL: [-28, 0, 0],
          elbowR: [-28, 0, 0],
          hipL: [-88, 0, 5],
          hipR: [-88, 0, -5],
          kneeL: [6, 0, 0],
          kneeR: [6, 0, 0],
        },
      },
      peakContraction: {
        rootPosition: [0, 0.52, -0.06],
        joints: {
          thoracicSpine: [-6, 0, 0],
          shoulderL: [10, 0, 10],
          shoulderR: [10, 0, -10],
          elbowL: [-28, 0, 0],
          elbowR: [-28, 0, 0],
          hipL: [-88, 0, 5],
          hipR: [-88, 0, -5],
          kneeL: [112, 0, 0],
          kneeR: [112, 0, 0],
        },
      },
      concentric: {
        rootPosition: [0, 0.52, -0.06],
        joints: {
          thoracicSpine: [-6, 0, 0],
          shoulderL: [10, 0, 10],
          shoulderR: [10, 0, -10],
          elbowL: [-28, 0, 0],
          elbowR: [-28, 0, 0],
          hipL: [-88, 0, 5],
          hipR: [-88, 0, -5],
          kneeL: [12, 0, 0],
          kneeR: [12, 0, 0],
        },
      },
    },
  },

  hip_abductor_seated: {
    defaultEquipment: { apparatus: 'hip_abductor_machine', implement: 'none' },
    optimalCamera: { azimuthDeg: 28, polarDeg: 24, distance: 2.35, target: [0, 0.58, 0.04] },
    protractor: { label: 'Hip Abduction', vertexJoint: 'pelvis', fromJoint: 'kneeL', toJoint: 'kneeR' },
    keyframes: {
      setup: {
        rootPosition: [0, 0.52, -0.06],
        joints: {
          shoulderL: [12, 0, 10],
          shoulderR: [12, 0, -10],
          elbowL: [-24, 0, 0],
          elbowR: [-24, 0, 0],
          hipL: [-88, 0, 6],
          hipR: [-88, 0, -6],
          kneeL: [88, 0, 0],
          kneeR: [88, 0, 0],
        },
      },
      eccentric: {
        rootPosition: [0, 0.52, -0.06],
        joints: {
          shoulderL: [12, 0, 10],
          shoulderR: [12, 0, -10],
          elbowL: [-24, 0, 0],
          elbowR: [-24, 0, 0],
          hipL: [-88, 0, 4],
          hipR: [-88, 0, -4],
          kneeL: [88, 0, 0],
          kneeR: [88, 0, 0],
        },
      },
      peakContraction: {
        rootPosition: [0, 0.52, -0.06],
        joints: {
          shoulderL: [12, 0, 10],
          shoulderR: [12, 0, -10],
          elbowL: [-24, 0, 0],
          elbowR: [-24, 0, 0],
          hipL: [-88, 0, 36],
          hipR: [-88, 0, -36],
          kneeL: [88, 0, 0],
          kneeR: [88, 0, 0],
        },
      },
      concentric: {
        rootPosition: [0, 0.52, -0.06],
        joints: {
          shoulderL: [12, 0, 10],
          shoulderR: [12, 0, -10],
          elbowL: [-24, 0, 0],
          elbowR: [-24, 0, 0],
          hipL: [-88, 0, 6],
          hipR: [-88, 0, -6],
          kneeL: [88, 0, 0],
          kneeR: [88, 0, 0],
        },
      },
    },
  },

  // Free-weight lower body
  back_squat: fromExisting3D('barbell-back-squat-3d'),
  split_lunge: fromExisting3D('dumbbell-split-lunge-3d'),
  barbell_rdl: fromExisting3D('barbell-rdl-3d'),
  calf_raise_block: fromExisting3D('standing-dumbbell-calf-raise-3d'),

  hip_thrust_bridge: {
    defaultEquipment: { apparatus: 'flat_bench', implement: 'barbell_hands' },
    optimalCamera: { azimuthDeg: 74, polarDeg: 20, distance: 2.35, target: [0, 0.44, 0.08] },
    protractor: { label: 'Hip Lockout', vertexJoint: 'hipL', fromJoint: 'thoracicSpine', toJoint: 'kneeL' },
    keyframes: {
      setup: {
        rootPosition: [0, 0.22, 0.12],
        rootRotationDeg: [-68, 0, 0],
        joints: {
          neck: [22, 0, 0],
          shoulderL: [24, 0, 18],
          shoulderR: [24, 0, -18],
          elbowL: [-32, 0, 0],
          elbowR: [-32, 0, 0],
          hipL: [-58, 0, 6],
          hipR: [-58, 0, -6],
          kneeL: [108, 0, 0],
          kneeR: [108, 0, 0],
        },
      },
      eccentric: {
        rootPosition: [0, 0.18, 0.12],
        rootRotationDeg: [-64, 0, 0],
        joints: {
          neck: [24, 0, 0],
          shoulderL: [24, 0, 18],
          shoulderR: [24, 0, -18],
          elbowL: [-32, 0, 0],
          elbowR: [-32, 0, 0],
          hipL: [-68, 0, 6],
          hipR: [-68, 0, -6],
          kneeL: [112, 0, 0],
          kneeR: [112, 0, 0],
        },
      },
      peakContraction: {
        rootPosition: [0, 0.46, 0.14],
        rootRotationDeg: [-88, 0, 0],
        joints: {
          neck: [26, 0, 0],
          shoulderL: [16, 0, 18],
          shoulderR: [16, 0, -18],
          elbowL: [-24, 0, 0],
          elbowR: [-24, 0, 0],
          hipL: [-2, 0, 6],
          hipR: [-2, 0, -6],
          kneeL: [90, 0, 0],
          kneeR: [90, 0, 0],
        },
      },
      concentric: {
        rootPosition: [0, 0.22, 0.12],
        rootRotationDeg: [-68, 0, 0],
        joints: {
          neck: [22, 0, 0],
          shoulderL: [24, 0, 18],
          shoulderR: [24, 0, -18],
          elbowL: [-32, 0, 0],
          elbowR: [-32, 0, 0],
          hipL: [-58, 0, 6],
          hipR: [-58, 0, -6],
          kneeL: [108, 0, 0],
          kneeR: [108, 0, 0],
        },
      },
    },
  },

  kettlebell_swing: {
    defaultEquipment: { apparatus: 'floor_mat', implement: 'kettlebell' },
    optimalCamera: { azimuthDeg: 68, polarDeg: 16, distance: 2.5, target: [0, 0.88, 0] },
    protractor: { label: 'Ballistic Hip Snap', vertexJoint: 'hipL', fromJoint: 'thoracicSpine', toJoint: 'kneeL' },
    keyframes: {
      setup: {
        rootPosition: [0, 0.88, -0.10],
        joints: {
          pelvis: [54, 0, 0],
          neck: [-24, 0, 0],
          shoulderL: [-24, -10, 0],
          shoulderR: [-24, 10, 0],
          elbowL: [-8, 0, 0],
          elbowR: [-8, 0, 0],
          hipL: [-68, 0, 10],
          hipR: [-68, 0, -10],
          kneeL: [28, 0, 0],
          kneeR: [28, 0, 0],
        },
      },
      eccentric: {
        rootPosition: [0, 0.86, -0.14],
        joints: {
          pelvis: [64, 0, 0],
          neck: [-28, 0, 0],
          shoulderL: [14, -10, 0],
          shoulderR: [14, 10, 0],
          elbowL: [-8, 0, 0],
          elbowR: [-8, 0, 0],
          hipL: [-78, 0, 10],
          hipR: [-78, 0, -10],
          kneeL: [32, 0, 0],
          kneeR: [32, 0, 0],
        },
      },
      peakContraction: {
        rootPosition: [0, 0.94, 0.0],
        joints: {
          pelvis: [0, 0, 0],
          shoulderL: [-88, -12, 0],
          shoulderR: [-88, 12, 0],
          elbowL: [-8, 0, 0],
          elbowR: [-8, 0, 0],
          hipL: [0, 0, 8],
          hipR: [0, 0, -8],
          kneeL: [4, 0, 0],
          kneeR: [4, 0, 0],
        },
      },
      concentric: {
        rootPosition: [0, 0.88, -0.10],
        joints: {
          pelvis: [54, 0, 0],
          neck: [-24, 0, 0],
          shoulderL: [-24, -10, 0],
          shoulderR: [-24, 10, 0],
          elbowL: [-8, 0, 0],
          elbowR: [-8, 0, 0],
          hipL: [-68, 0, 10],
          hipR: [-68, 0, -10],
          kneeL: [28, 0, 0],
          kneeR: [28, 0, 0],
        },
      },
    },
  },

  // =========================================================================
  // CARDIO MACHINES & TREADMILL PROGRAMS
  // =========================================================================
  treadmill_incline_walk: {
    defaultEquipment: {
      apparatus: 'treadmill',
      implement: 'none',
      treadmillInclinePct: 12,
      treadmillSpeedMph: 3.0,
    },
    optimalCamera: { azimuthDeg: 68, polarDeg: 16, distance: 2.65, target: [0, 0.98, 0.05] },
    protractor: {
      label: 'Upright Trunk Lean',
      vertexJoint: 'pelvis',
      fromJoint: 'worldVertical',
      toJoint: 'thoracicSpine',
      staticNote: '12% Incline • Hands Off Console',
    },
    keyframes: {
      setup: {
        rootPosition: [0, 1.02, -0.04],
        joints: {
          pelvis: [8, 0, 0],
          shoulderL: [-24, 0, 6],
          shoulderR: [22, 0, -6],
          elbowL: [-68, 0, 0],
          elbowR: [-62, 0, 0],
          hipL: [18, 0, 2],
          kneeL: [14, 0, 0],
          ankleL: [-12, 0, 0],
          hipR: [-34, 0, -2],
          kneeR: [22, 0, 0],
          ankleR: [-8, 0, 0],
        },
      },
      eccentric: {
        rootPosition: [0, 1.04, -0.04],
        joints: {
          pelvis: [8, 0, 0],
          shoulderL: [4, 0, 6],
          shoulderR: [-4, 0, -6],
          elbowL: [-65, 0, 0],
          elbowR: [-65, 0, 0],
          hipL: [-12, 0, 2],
          kneeL: [38, 0, 0],
          ankleL: [-4, 0, 0],
          hipR: [-6, 0, -2],
          kneeR: [10, 0, 0],
          ankleR: [-10, 0, 0],
        },
      },
      peakContraction: {
        rootPosition: [0, 1.02, -0.04],
        joints: {
          pelvis: [8, 0, 0],
          shoulderL: [22, 0, 6],
          shoulderR: [-24, 0, -6],
          elbowL: [-62, 0, 0],
          elbowR: [-68, 0, 0],
          hipL: [-34, 0, 2],
          kneeL: [22, 0, 0],
          ankleL: [-8, 0, 0],
          hipR: [18, 0, -2],
          kneeR: [14, 0, 0],
          ankleR: [-12, 0, 0],
        },
      },
      concentric: {
        rootPosition: [0, 1.02, -0.04],
        joints: {
          pelvis: [8, 0, 0],
          shoulderL: [-24, 0, 6],
          shoulderR: [22, 0, -6],
          elbowL: [-68, 0, 0],
          elbowR: [-62, 0, 0],
          hipL: [18, 0, 2],
          kneeL: [14, 0, 0],
          ankleL: [-12, 0, 0],
          hipR: [-34, 0, -2],
          kneeR: [22, 0, 0],
          ankleR: [-8, 0, 0],
        },
      },
    },
  },

  treadmill_sprint: {
    defaultEquipment: {
      apparatus: 'treadmill',
      implement: 'none',
      treadmillInclinePct: 2,
      treadmillSpeedMph: 9.5,
    },
    optimalCamera: { azimuthDeg: 72, polarDeg: 15, distance: 2.65, target: [0, 1.0, 0.05] },
    protractor: {
      label: 'Knee Drive Angle',
      vertexJoint: 'hipR',
      fromJoint: 'thoracicSpine',
      toJoint: 'kneeR',
      staticNote: 'Midfoot Strike • 90° Arm Drive',
    },
    keyframes: {
      setup: {
        rootPosition: [0, 1.03, -0.02],
        joints: {
          pelvis: [12, 0, 0],
          shoulderL: [-48, 0, 6],
          shoulderR: [38, 0, -6],
          elbowL: [-92, 0, 0],
          elbowR: [-86, 0, 0],
          hipL: [28, 0, 2],
          kneeL: [22, 0, 0],
          ankleL: [18, 0, 0],
          hipR: [-68, 0, -2],
          kneeR: [78, 0, 0],
          ankleR: [-14, 0, 0],
        },
      },
      eccentric: {
        rootPosition: [0, 1.07, -0.02],
        joints: {
          pelvis: [12, 0, 0],
          shoulderL: [0, 0, 6],
          shoulderR: [0, 0, -6],
          elbowL: [-90, 0, 0],
          elbowR: [-90, 0, 0],
          hipL: [-18, 0, 2],
          kneeL: [62, 0, 0],
          hipR: [-12, 0, -2],
          kneeR: [18, 0, 0],
        },
      },
      peakContraction: {
        rootPosition: [0, 1.03, -0.02],
        joints: {
          pelvis: [12, 0, 0],
          shoulderL: [38, 0, 6],
          shoulderR: [-48, 0, -6],
          elbowL: [-86, 0, 0],
          elbowR: [-92, 0, 0],
          hipL: [-68, 0, 2],
          kneeL: [78, 0, 0],
          ankleL: [-14, 0, 0],
          hipR: [28, 0, -2],
          kneeR: [22, 0, 0],
          ankleR: [18, 0, 0],
        },
      },
      concentric: {
        rootPosition: [0, 1.03, -0.02],
        joints: {
          pelvis: [12, 0, 0],
          shoulderL: [-48, 0, 6],
          shoulderR: [38, 0, -6],
          elbowL: [-92, 0, 0],
          elbowR: [-86, 0, 0],
          hipL: [28, 0, 2],
          kneeL: [22, 0, 0],
          ankleL: [18, 0, 0],
          hipR: [-68, 0, -2],
          kneeR: [78, 0, 0],
          ankleR: [-14, 0, 0],
        },
      },
    },
  },

  rowing_ergometer_stroke: {
    defaultEquipment: { apparatus: 'rowing_ergometer', implement: 'cable_v_handle' },
    optimalCamera: { azimuthDeg: 78, polarDeg: 18, distance: 2.55, target: [0, 0.56, 0.05] },
    protractor: {
      label: 'Catch-to-Finish Hip Angle',
      vertexJoint: 'hipL',
      fromJoint: 'thoracicSpine',
      toJoint: 'kneeL',
    },
    keyframes: {
      // 1. Catch: compressed forward on slide, shins vertical, arms straight
      setup: {
        rootPosition: [0, 0.34, 0.18],
        joints: {
          pelvis: [18, 0, 0],
          lumbarSpine: [8, 0, 0],
          shoulderL: [-84, 0, 6],
          shoulderR: [-84, 0, -6],
          elbowL: [-6, 0, 0],
          elbowR: [-6, 0, 0],
          hipL: [-118, 0, 5],
          hipR: [-118, 0, -5],
          kneeL: [116, 0, 0],
          kneeR: [116, 0, 0],
          ankleL: [-24, 0, 0],
          ankleR: [-24, 0, 0],
        },
      },
      // 2. Leg Drive: legs extend while lats hold handle connection
      eccentric: {
        rootPosition: [0, 0.34, -0.18],
        joints: {
          pelvis: [8, 0, 0],
          lumbarSpine: [4, 0, 0],
          shoulderL: [-76, 0, 6],
          shoulderR: [-76, 0, -6],
          elbowL: [-14, 0, 0],
          elbowR: [-14, 0, 0],
          hipL: [-92, 0, 5],
          hipR: [-92, 0, -5],
          kneeL: [34, 0, 0],
          kneeR: [34, 0, 0],
        },
      },
      // 3. Finish: 11 o'clock layback + handle pulled cleanly to lower ribs
      peakContraction: {
        rootPosition: [0, 0.34, -0.44],
        joints: {
          pelvis: [-18, 0, 0],
          lumbarSpine: [-4, 0, 0],
          shoulderL: [24, 0, 18],
          shoulderR: [24, 0, -18],
          elbowL: [-102, 0, 0],
          elbowR: [-102, 0, 0],
          hipL: [-72, 0, 5],
          hipR: [-72, 0, -5],
          kneeL: [10, 0, 0],
          kneeR: [10, 0, 0],
        },
      },
      // 4. Recovery: arms away -> body over -> slide forward to catch
      concentric: {
        rootPosition: [0, 0.34, 0.18],
        joints: {
          pelvis: [18, 0, 0],
          lumbarSpine: [8, 0, 0],
          shoulderL: [-84, 0, 6],
          shoulderR: [-84, 0, -6],
          elbowL: [-6, 0, 0],
          elbowR: [-6, 0, 0],
          hipL: [-118, 0, 5],
          hipR: [-118, 0, -5],
          kneeL: [116, 0, 0],
          kneeR: [116, 0, 0],
        },
      },
    },
  },

  stair_climber_step: {
    defaultEquipment: { apparatus: 'stair_climber', implement: 'none' },
    optimalCamera: { azimuthDeg: 64, polarDeg: 18, distance: 2.65, target: [0, 1.12, 0.05] },
    protractor: { label: 'Step Knee Flexion', vertexJoint: 'kneeL', fromJoint: 'hipL', toJoint: 'ankleL' },
    keyframes: {
      setup: {
        rootPosition: [0, 1.18, -0.02],
        joints: {
          pelvis: [10, 0, 0],
          shoulderL: [-22, 0, 8],
          shoulderR: [-22, 0, -8],
          elbowL: [-54, 0, 0],
          elbowR: [-54, 0, 0],
          hipL: [-68, 0, 3],
          kneeL: [74, 0, 0],
          hipR: [-10, 0, -3],
          kneeR: [14, 0, 0],
        },
      },
      eccentric: {
        rootPosition: [0, 1.24, 0.0],
        joints: {
          pelvis: [10, 0, 0],
          shoulderL: [-22, 0, 8],
          shoulderR: [-22, 0, -8],
          elbowL: [-54, 0, 0],
          elbowR: [-54, 0, 0],
          hipL: [-32, 0, 3],
          kneeL: [36, 0, 0],
          hipR: [-38, 0, -3],
          kneeR: [44, 0, 0],
        },
      },
      peakContraction: {
        rootPosition: [0, 1.18, -0.02],
        joints: {
          pelvis: [10, 0, 0],
          shoulderL: [-22, 0, 8],
          shoulderR: [-22, 0, -8],
          elbowL: [-54, 0, 0],
          elbowR: [-54, 0, 0],
          hipL: [-10, 0, 3],
          kneeL: [14, 0, 0],
          hipR: [-68, 0, -3],
          kneeR: [74, 0, 0],
        },
      },
      concentric: {
        rootPosition: [0, 1.18, -0.02],
        joints: {
          pelvis: [10, 0, 0],
          shoulderL: [-22, 0, 8],
          shoulderR: [-22, 0, -8],
          elbowL: [-54, 0, 0],
          elbowR: [-54, 0, 0],
          hipL: [-68, 0, 3],
          kneeL: [74, 0, 0],
          hipR: [-10, 0, -3],
          kneeR: [14, 0, 0],
        },
      },
    },
  },

  elliptical_stride: {
    defaultEquipment: { apparatus: 'elliptical_trainer', implement: 'none' },
    optimalCamera: { azimuthDeg: 62, polarDeg: 16, distance: 2.55, target: [0, 1.0, 0.05] },
    protractor: { label: 'Push-Pull Shoulder Arc', vertexJoint: 'shoulderL', fromJoint: 'hipL', toJoint: 'wristL' },
    keyframes: {
      setup: {
        rootPosition: [0, 1.02, -0.06],
        joints: {
          shoulderL: [-62, 0, 8],
          shoulderR: [-18, 0, -8],
          elbowL: [-28, 0, 0],
          elbowR: [-78, 0, 0],
          hipL: [14, 0, 3],
          kneeL: [18, 0, 0],
          hipR: [-38, 0, -3],
          kneeR: [42, 0, 0],
        },
      },
      eccentric: {
        rootPosition: [0, 1.04, -0.06],
        joints: {
          shoulderL: [-40, 0, 8],
          shoulderR: [-40, 0, -8],
          elbowL: [-54, 0, 0],
          elbowR: [-54, 0, 0],
          hipL: [-14, 0, 3],
          kneeL: [32, 0, 0],
          hipR: [-14, 0, -3],
          kneeR: [32, 0, 0],
        },
      },
      peakContraction: {
        rootPosition: [0, 1.02, -0.06],
        joints: {
          shoulderL: [-18, 0, 8],
          shoulderR: [-62, 0, -8],
          elbowL: [-78, 0, 0],
          elbowR: [-28, 0, 0],
          hipL: [-38, 0, 3],
          kneeL: [42, 0, 0],
          hipR: [14, 0, -3],
          kneeR: [18, 0, 0],
        },
      },
      concentric: {
        rootPosition: [0, 1.02, -0.06],
        joints: {
          shoulderL: [-62, 0, 8],
          shoulderR: [-18, 0, -8],
          elbowL: [-28, 0, 0],
          elbowR: [-78, 0, 0],
          hipL: [14, 0, 3],
          kneeL: [18, 0, 0],
          hipR: [-38, 0, -3],
          kneeR: [42, 0, 0],
        },
      },
    },
  },

  air_bike_sprint: {
    defaultEquipment: { apparatus: 'air_bike', implement: 'none' },
    optimalCamera: { azimuthDeg: 64, polarDeg: 18, distance: 2.45, target: [0, 0.88, 0.05] },
    protractor: { label: 'Cycle Knee Extension', vertexJoint: 'kneeL', fromJoint: 'hipL', toJoint: 'ankleL' },
    keyframes: {
      setup: {
        rootPosition: [0, 0.82, -0.22],
        joints: {
          lumbarSpine: [12, 0, 0],
          shoulderL: [-72, 0, 8],
          shoulderR: [-26, 0, -8],
          elbowL: [-18, 0, 0],
          elbowR: [-86, 0, 0],
          hipL: [-48, 0, 4],
          kneeL: [24, 0, 0],
          hipR: [-96, 0, -4],
          kneeR: [98, 0, 0],
        },
      },
      eccentric: {
        rootPosition: [0, 0.82, -0.22],
        joints: {
          lumbarSpine: [12, 0, 0],
          shoulderL: [-48, 0, 8],
          shoulderR: [-48, 0, -8],
          elbowL: [-52, 0, 0],
          elbowR: [-52, 0, 0],
          hipL: [-72, 0, 4],
          kneeL: [64, 0, 0],
          hipR: [-72, 0, -4],
          kneeR: [64, 0, 0],
        },
      },
      peakContraction: {
        rootPosition: [0, 0.82, -0.22],
        joints: {
          lumbarSpine: [12, 0, 0],
          shoulderL: [-26, 0, 8],
          shoulderR: [-72, 0, -8],
          elbowL: [-86, 0, 0],
          elbowR: [-18, 0, 0],
          hipL: [-96, 0, 4],
          kneeL: [98, 0, 0],
          hipR: [-48, 0, -4],
          kneeR: [24, 0, 0],
        },
      },
      concentric: {
        rootPosition: [0, 0.82, -0.22],
        joints: {
          lumbarSpine: [12, 0, 0],
          shoulderL: [-72, 0, 8],
          shoulderR: [-26, 0, -8],
          elbowL: [-18, 0, 0],
          elbowR: [-86, 0, 0],
          hipL: [-48, 0, 4],
          kneeL: [24, 0, 0],
          hipR: [-96, 0, -4],
          kneeR: [98, 0, 0],
        },
      },
    },
  },

  // =========================================================================
  // RECOVERY & FIT MASSAGER EQUIPMENT
  // =========================================================================
  fit_massager_waist: {
    defaultEquipment: {
      apparatus: 'fit_massager_belt',
      implement: 'none',
      massagerBeltTarget: 'waist',
      massagerIntensity: 'Medium',
    },
    optimalCamera: { azimuthDeg: 52, polarDeg: 16, distance: 2.45, target: [0, 0.96, 0.18] },
    protractor: {
      label: 'Athletic Knee Soft-Bend',
      vertexJoint: 'kneeL',
      fromJoint: 'hipL',
      toJoint: 'ankleL',
      staticNote: 'Keep Knees Soft (15–25°) • Never Lock Joints',
    },
    keyframes: {
      setup: {
        rootPosition: [0, 0.97, 0.14],
        joints: {
          pelvis: [6, 0, 0],
          shoulderL: [-34, 0, 12],
          shoulderR: [-34, 0, -12],
          elbowL: [-58, 0, 0],
          elbowR: [-58, 0, 0],
          hipL: [-16, 0, 6],
          hipR: [-16, 0, -6],
          kneeL: [22, 0, 0],
          kneeR: [22, 0, 0],
          ankleL: [-6, 0, 0],
          ankleR: [-6, 0, 0],
        },
      },
      eccentric: {
        rootPosition: [0, 0.95, 0.11],
        joints: {
          pelvis: [8, -4, 0],
          shoulderL: [-36, 0, 12],
          shoulderR: [-36, 0, -12],
          elbowL: [-56, 0, 0],
          elbowR: [-56, 0, 0],
          hipL: [-22, 0, 6],
          hipR: [-22, 0, -6],
          kneeL: [28, 0, 0],
          kneeR: [28, 0, 0],
          ankleL: [-8, 0, 0],
          ankleR: [-8, 0, 0],
        },
      },
      peakContraction: {
        rootPosition: [0, 0.95, 0.11],
        joints: {
          pelvis: [8, 4, 0],
          shoulderL: [-36, 0, 12],
          shoulderR: [-36, 0, -12],
          elbowL: [-56, 0, 0],
          elbowR: [-56, 0, 0],
          hipL: [-22, 0, 6],
          hipR: [-22, 0, -6],
          kneeL: [28, 0, 0],
          kneeR: [28, 0, 0],
          ankleL: [-8, 0, 0],
          ankleR: [-8, 0, 0],
        },
      },
      concentric: {
        rootPosition: [0, 0.97, 0.14],
        joints: {
          pelvis: [6, 0, 0],
          shoulderL: [-34, 0, 12],
          shoulderR: [-34, 0, -12],
          elbowL: [-58, 0, 0],
          elbowR: [-58, 0, 0],
          hipL: [-16, 0, 6],
          hipR: [-16, 0, -6],
          kneeL: [22, 0, 0],
          kneeR: [22, 0, 0],
          ankleL: [-6, 0, 0],
          ankleR: [-6, 0, 0],
        },
      },
    },
  },

  fit_massager_legs: {
    defaultEquipment: {
      apparatus: 'fit_massager_belt',
      implement: 'none',
      massagerBeltTarget: 'thighs',
      massagerIntensity: 'High',
    },
    optimalCamera: { azimuthDeg: 62, polarDeg: 18, distance: 2.45, target: [0, 0.78, 0.18] },
    protractor: {
      label: 'Semi-Squat Belt Tension',
      vertexJoint: 'kneeL',
      fromJoint: 'hipL',
      toJoint: 'ankleL',
      staticNote: 'Lean Back Lightly Into Belt Tension',
    },
    keyframes: {
      setup: {
        rootPosition: [0, 0.91, 0.12],
        joints: {
          pelvis: [12, 0, 0],
          shoulderL: [-42, 0, 10],
          shoulderR: [-42, 0, -10],
          elbowL: [-48, 0, 0],
          elbowR: [-48, 0, 0],
          hipL: [-32, 0, 6],
          hipR: [-32, 0, -6],
          kneeL: [38, 0, 0],
          kneeR: [38, 0, 0],
          ankleL: [-8, 0, 0],
          ankleR: [-8, 0, 0],
        },
      },
      eccentric: {
        rootPosition: [0, 0.87, 0.08],
        joints: {
          pelvis: [14, 0, 0],
          shoulderL: [-44, 0, 10],
          shoulderR: [-44, 0, -10],
          elbowL: [-46, 0, 0],
          elbowR: [-46, 0, 0],
          hipL: [-42, 0, 6],
          hipR: [-42, 0, -6],
          kneeL: [48, 0, 0],
          kneeR: [48, 0, 0],
          ankleL: [-10, 0, 0],
          ankleR: [-10, 0, 0],
        },
      },
      peakContraction: {
        rootPosition: [0, 0.89, 0.10],
        joints: {
          pelvis: [13, 0, 0],
          shoulderL: [-44, 0, 10],
          shoulderR: [-44, 0, -10],
          elbowL: [-46, 0, 0],
          elbowR: [-46, 0, 0],
          hipL: [-38, 0, 6],
          hipR: [-38, 0, -6],
          kneeL: [44, 0, 0],
          kneeR: [44, 0, 0],
          ankleL: [-10, 0, 0],
          ankleR: [-10, 0, 0],
        },
      },
      concentric: {
        rootPosition: [0, 0.91, 0.12],
        joints: {
          pelvis: [12, 0, 0],
          shoulderL: [-42, 0, 10],
          shoulderR: [-42, 0, -10],
          elbowL: [-48, 0, 0],
          elbowR: [-48, 0, 0],
          hipL: [-32, 0, 6],
          hipR: [-32, 0, -6],
          kneeL: [38, 0, 0],
          kneeR: [38, 0, 0],
          ankleL: [-8, 0, 0],
          ankleR: [-8, 0, 0],
        },
      },
    },
  },

  foam_roller_release: {
    defaultEquipment: {
      apparatus: 'foam_roller_mat',
      implement: 'none',
      foamRollerTarget: 'thoracic',
    },
    optimalCamera: { azimuthDeg: 78, polarDeg: 22, distance: 2.15, target: [0, 0.25, 0] },
    protractor: {
      label: 'Thoracic Extension Arc',
      vertexJoint: 'thoracicSpine',
      fromJoint: 'head',
      toJoint: 'pelvis',
      staticNote: 'Slow 3 cm/sec Myofascial Pass',
    },
    keyframes: {
      setup: {
        rootPosition: [0, 0.16, 0.16],
        rootRotationDeg: [-84, 0, 0],
        joints: {
          thoracicSpine: [8, 0, 0],
          neck: [14, 0, 0],
          shoulderL: [-130, 0, 36],
          shoulderR: [-130, 0, -36],
          elbowL: [-118, 0, 0],
          elbowR: [-118, 0, 0],
          hipL: [-48, 0, 5],
          hipR: [-48, 0, -5],
          kneeL: [102, 0, 0],
          kneeR: [102, 0, 0],
        },
      },
      eccentric: {
        rootPosition: [0, 0.18, 0.02],
        rootRotationDeg: [-88, 0, 0],
        joints: {
          thoracicSpine: [-12, 0, 0],
          neck: [4, 0, 0],
          shoulderL: [-134, 0, 42],
          shoulderR: [-134, 0, -42],
          elbowL: [-118, 0, 0],
          elbowR: [-118, 0, 0],
          hipL: [-42, 0, 5],
          hipR: [-42, 0, -5],
          kneeL: [92, 0, 0],
          kneeR: [92, 0, 0],
        },
      },
      peakContraction: {
        rootPosition: [0, 0.18, -0.08],
        rootRotationDeg: [-90, 0, 0],
        joints: {
          thoracicSpine: [-22, 0, 0],
          neck: [0, 0, 0],
          shoulderL: [-138, 0, 46],
          shoulderR: [-138, 0, -46],
          elbowL: [-118, 0, 0],
          elbowR: [-118, 0, 0],
          hipL: [-38, 0, 5],
          hipR: [-38, 0, -5],
          kneeL: [86, 0, 0],
          kneeR: [86, 0, 0],
        },
      },
      concentric: {
        rootPosition: [0, 0.16, 0.16],
        rootRotationDeg: [-84, 0, 0],
        joints: {
          thoracicSpine: [8, 0, 0],
          neck: [14, 0, 0],
          shoulderL: [-130, 0, 36],
          shoulderR: [-130, 0, -36],
          elbowL: [-118, 0, 0],
          elbowR: [-118, 0, 0],
          hipL: [-48, 0, 5],
          hipR: [-48, 0, -5],
          kneeL: [102, 0, 0],
          kneeR: [102, 0, 0],
        },
      },
    },
  },

  massage_gun_flush: {
    defaultEquipment: { apparatus: 'flat_bench', implement: 'massage_gun' },
    optimalCamera: { azimuthDeg: 44, polarDeg: 22, distance: 2.15, target: [0, 0.62, 0.08] },
    protractor: {
      label: '90° Applicator Angle',
      vertexJoint: 'elbowR',
      fromJoint: 'shoulderR',
      toJoint: 'wristR',
      staticNote: 'Float Gun Lightly • Avoid Bony Landmarks',
    },
    keyframes: {
      setup: {
        rootPosition: [0, 0.48, -0.06],
        joints: {
          lumbarSpine: [14, 0, 0],
          shoulderL: [8, 0, 10],
          elbowL: [-28, 0, 0],
          shoulderR: [-38, 12, -8],
          elbowR: [-72, 0, 0],
          hipL: [-88, 0, 8],
          hipR: [-84, 0, -8],
          kneeL: [88, 0, 0],
          kneeR: [68, 0, 0],
        },
      },
      eccentric: {
        rootPosition: [0, 0.48, -0.06],
        joints: {
          lumbarSpine: [18, 0, 0],
          shoulderL: [8, 0, 10],
          elbowL: [-28, 0, 0],
          shoulderR: [-52, 8, -6],
          elbowR: [-54, 0, 0],
          hipL: [-88, 0, 8],
          hipR: [-84, 0, -8],
          kneeL: [88, 0, 0],
          kneeR: [68, 0, 0],
        },
      },
      peakContraction: {
        rootPosition: [0, 0.48, -0.06],
        joints: {
          lumbarSpine: [16, 0, 0],
          shoulderL: [8, 0, 10],
          elbowL: [-28, 0, 0],
          shoulderR: [-44, 16, -12],
          elbowR: [-64, 0, 0],
          hipL: [-88, 0, 8],
          hipR: [-84, 0, -8],
          kneeL: [88, 0, 0],
          kneeR: [68, 0, 0],
        },
      },
      concentric: {
        rootPosition: [0, 0.48, -0.06],
        joints: {
          lumbarSpine: [14, 0, 0],
          shoulderL: [8, 0, 10],
          elbowL: [-28, 0, 0],
          shoulderR: [-38, 12, -8],
          elbowR: [-72, 0, 0],
          hipL: [-88, 0, 8],
          hipR: [-84, 0, -8],
          kneeL: [88, 0, 0],
          kneeR: [68, 0, 0],
        },
      },
    },
  },
};
