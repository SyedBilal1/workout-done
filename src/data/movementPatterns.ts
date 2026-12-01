// Full 3D bilateral anatomical human rig keyframes [x, y, z] for multi-angle (Front / 3/4 / Side / Back) rendering.
// Coordinate convention:
//   x: - = athlete's right (viewer's left at Front 0°), + = athlete's left (viewer's right at Front 0°)
//   y: - = up, + = down (floor baseline at y = +85)
//   z: + = anterior (front of athlete), - = posterior (back of athlete)

export type MovementPatternId =
  | 'bench_press'
  | 'incline_press'
  | 'push_up'
  | 'chest_fly'
  | 'low_to_high_fly'
  | 'chest_dip'
  | 'pull_up'
  | 'lat_pulldown'
  | 'barbell_row'
  | 'seated_row'
  | 'face_pull'
  | 'overhead_press'
  | 'lateral_raise'
  | 'rear_delt_fly'
  | 'bicep_curl'
  | 'preacher_curl'
  | 'tricep_pushdown'
  | 'overhead_tricep'
  | 'back_squat'
  | 'romanian_deadlift'
  | 'walking_lunge'
  | 'hip_thrust'
  | 'calf_raise'
  | 'plank_hold'
  | 'hanging_leg_raise'
  | 'crunch_twist'
  | 'burpee_jump'
  | 'kettlebell_swing'
  | 'high_knees';

export type Vec3 = [number, number, number];

export type CameraViewPreset = 'front' | 'three_quarter' | 'side' | 'back';

export const CAMERA_YAW_DEGREES: Record<CameraViewPreset, number> = {
  front: 0,
  three_quarter: 42,
  side: 80,
  back: 168,
};

export interface RigPose3D {
  head: Vec3;
  neck: Vec3;
  thorax: Vec3;
  pelvis: Vec3;
  shoulderR: Vec3;
  elbowR: Vec3;
  wristR: Vec3;
  shoulderL: Vec3;
  elbowL: Vec3;
  wristL: Vec3;
  hipR: Vec3;
  kneeR: Vec3;
  ankleR: Vec3;
  footR: Vec3;
  hipL: Vec3;
  kneeL: Vec3;
  ankleL: Vec3;
  footL: Vec3;
}

export interface MovementPatternSpec {
  id: MovementPatternId;
  propKind:
    | 'barbell'
    | 'dumbbell'
    | 'cable_high'
    | 'cable_mid'
    | 'cable_low'
    | 'pullup_bar'
    | 'dip_bars'
    | 'bench'
    | 'incline_bench'
    | 'preacher_pad'
    | 'kettlebell'
    | 'none';
  optimalAngle: CameraViewPreset;
  tempoLabel: string;
  cueLabel: string;
  startPose: RigPose3D;
  peakPose: RigPose3D;
}

function mirrorX(v: Vec3): Vec3 {
  return [-v[0], v[1], v[2]];
}

function symmetricStanding(overrides: {
  head?: Vec3;
  neck?: Vec3;
  thorax?: Vec3;
  pelvis?: Vec3;
  shoulderL: Vec3;
  elbowL: Vec3;
  wristL: Vec3;
  hipL?: Vec3;
  kneeL?: Vec3;
  ankleL?: Vec3;
  footL?: Vec3;
}): RigPose3D {
  const hipL: Vec3 = overrides.hipL ?? [11, 12, 0];
  const kneeL: Vec3 = overrides.kneeL ?? [12.5, 48, 1.5];
  const ankleL: Vec3 = overrides.ankleL ?? [13, 81, -1];
  const footL: Vec3 = overrides.footL ?? [14, 85, 11];

  return {
    head: overrides.head ?? [0, -55, 1],
    neck: overrides.neck ?? [0, -39, 0],
    thorax: overrides.thorax ?? [0, -15, 1],
    pelvis: overrides.pelvis ?? [0, 10, 0],
    shoulderL: overrides.shoulderL,
    shoulderR: mirrorX(overrides.shoulderL),
    elbowL: overrides.elbowL,
    elbowR: mirrorX(overrides.elbowL),
    wristL: overrides.wristL,
    wristR: mirrorX(overrides.wristL),
    hipL,
    hipR: mirrorX(hipL),
    kneeL,
    kneeR: mirrorX(kneeL),
    ankleL,
    ankleR: mirrorX(ankleL),
    footL,
    footR: mirrorX(footL),
  };
}

export const MOVEMENT_PATTERNS: Record<MovementPatternId, MovementPatternSpec> = {
  bench_press: {
    id: 'bench_press',
    propKind: 'bench',
    optimalAngle: 'side',
    tempoLabel: '2s Eccentric • 1s Pause • 1s Drive',
    cueLabel: 'Retract blades • 45° elbow tuck • Vertical bar path',
    startPose: {
      head: [0, 22, -48],
      neck: [0, 23, -34],
      thorax: [0, 20, -12],
      pelvis: [0, 24, 16],
      shoulderL: [20, 22, -26],
      shoulderR: [-20, 22, -26],
      elbowL: [25, -4, -22],
      elbowR: [-25, -4, -22],
      wristL: [28, -28, -22],
      wristR: [-28, -28, -22],
      hipL: [11, 24, 18],
      hipR: [-11, 24, 18],
      kneeL: [17, 28, 46],
      kneeR: [-17, 28, 46],
      ankleL: [18, 80, 42],
      ankleR: [-18, 80, 42],
      footL: [19, 85, 53],
      footR: [-19, 85, 53],
    },
    peakPose: {
      head: [0, 22, -48],
      neck: [0, 23, -34],
      thorax: [0, 19, -12],
      pelvis: [0, 24, 16],
      shoulderL: [20, 22, -26],
      shoulderR: [-20, 22, -26],
      elbowL: [29, 32, -14],
      elbowR: [-29, 32, -14],
      wristL: [28, 6, -16],
      wristR: [-28, 6, -16],
      hipL: [11, 24, 18],
      hipR: [-11, 24, 18],
      kneeL: [17, 28, 46],
      kneeR: [-17, 28, 46],
      ankleL: [18, 80, 42],
      ankleR: [-18, 80, 42],
      footL: [19, 85, 53],
      footR: [-19, 85, 53],
    },
  },

  incline_press: {
    id: 'incline_press',
    propKind: 'incline_bench',
    optimalAngle: 'three_quarter',
    tempoLabel: '3s Lower • 0.5s Stretch • 1s Press',
    cueLabel: '30° bench • Deep clavicular stretch • Converge overhead',
    startPose: {
      head: [0, -14, -34],
      neck: [0, -2, -25],
      thorax: [0, 14, -12],
      pelvis: [0, 32, 8],
      shoulderL: [20, 2, -20],
      shoulderR: [-20, 2, -20],
      elbowL: [22, -24, -16],
      elbowR: [-22, -24, -16],
      wristL: [14, -48, -14],
      wristR: [-14, -48, -14],
      hipL: [11, 33, 10],
      hipR: [-11, 33, 10],
      kneeL: [16, 34, 42],
      kneeR: [-16, 34, 42],
      ankleL: [17, 80, 42],
      ankleR: [-17, 80, 42],
      footL: [18, 85, 53],
      footR: [-18, 85, 53],
    },
    peakPose: {
      head: [0, -14, -34],
      neck: [0, -2, -25],
      thorax: [0, 14, -12],
      pelvis: [0, 32, 8],
      shoulderL: [20, 2, -20],
      shoulderR: [-20, 2, -20],
      elbowL: [30, 18, -10],
      elbowR: [-30, 18, -10],
      wristL: [27, -8, -10],
      wristR: [-27, -8, -10],
      hipL: [11, 33, 10],
      hipR: [-11, 33, 10],
      kneeL: [16, 34, 42],
      kneeR: [-16, 34, 42],
      ankleL: [17, 80, 42],
      ankleR: [-17, 80, 42],
      footL: [18, 85, 53],
      footR: [-18, 85, 53],
    },
  },

  push_up: {
    id: 'push_up',
    propKind: 'none',
    optimalAngle: 'side',
    tempoLabel: '2s Down • Sternum 2cm off floor • 1s Push',
    cueLabel: 'Rigid head-to-heel plank • 45° elbow path',
    startPose: {
      head: [0, 22, 54],
      neck: [0, 28, 40],
      thorax: [0, 37, 18],
      pelvis: [0, 50, -12],
      shoulderL: [19, 31, 32],
      shoulderR: [-19, 31, 32],
      elbowL: [22, 57, 30],
      elbowR: [-22, 57, 30],
      wristL: [21, 83, 32],
      wristR: [-21, 83, 32],
      hipL: [10, 51, -14],
      hipR: [-10, 51, -14],
      kneeL: [10, 65, -36],
      kneeR: [-10, 65, -36],
      ankleL: [10, 77, -56],
      ankleR: [-10, 77, -56],
      footL: [10, 85, -52],
      footR: [-10, 85, -52],
    },
    peakPose: {
      head: [0, 58, 56],
      neck: [0, 62, 41],
      thorax: [0, 67, 18],
      pelvis: [0, 71, -12],
      shoulderL: [19, 64, 32],
      shoulderR: [-19, 64, 32],
      elbowL: [29, 52, 16],
      elbowR: [-29, 52, 16],
      wristL: [21, 83, 32],
      wristR: [-21, 83, 32],
      hipL: [10, 72, -14],
      hipR: [-10, 72, -14],
      kneeL: [10, 76, -36],
      kneeR: [-10, 76, -36],
      ankleL: [10, 80, -56],
      ankleR: [-10, 80, -56],
      footL: [10, 85, -52],
      footR: [-10, 85, -52],
    },
  },

  chest_fly: {
    id: 'chest_fly',
    propKind: 'cable_mid',
    optimalAngle: 'front',
    tempoLabel: '3s Wide Arc • Deep Pec Stretch • 1s Sternal Squeeze',
    cueLabel: 'Soft 15° elbows • Sweep wide hug-the-tree arc',
    startPose: symmetricStanding({
      shoulderL: [21, -32, 1],
      elbowL: [46, -24, -6],
      wristL: [62, -22, 8],
    }),
    peakPose: symmetricStanding({
      shoulderL: [20, -32, 2],
      elbowL: [22, -22, 22],
      wristL: [6, -21, 38],
    }),
  },

  low_to_high_fly: {
    id: 'low_to_high_fly',
    propKind: 'cable_low',
    optimalAngle: 'front',
    tempoLabel: '2s 45° Upward Scoop • 1s Collarbone Squeeze • 3s Lower',
    cueLabel: 'Scoop from low pulleys up to upper-chest clavicle line',
    startPose: symmetricStanding({
      shoulderL: [21, -32, 1],
      elbowL: [34, -4, -4],
      wristL: [46, 20, 4],
    }),
    peakPose: symmetricStanding({
      shoulderL: [20, -33, 2],
      elbowL: [20, -20, 22],
      wristL: [6, -31, 36],
    }),
  },

  chest_dip: {
    id: 'chest_dip',
    propKind: 'dip_bars',
    optimalAngle: 'three_quarter',
    tempoLabel: '2.5s Forward-Lean Descent • Full Lockout',
    cueLabel: '20° forward torso lean • Depress shoulders',
    startPose: {
      head: [0, -56, 12],
      neck: [0, -40, 8],
      thorax: [0, -18, 2],
      pelvis: [0, 6, -6],
      shoulderL: [21, -34, 6],
      shoulderR: [-21, -34, 6],
      elbowL: [24, -10, 2],
      elbowR: [-24, -10, 2],
      wristL: [24, 14, 4],
      wristR: [-24, 14, 4],
      hipL: [11, 8, -6],
      hipR: [-11, 8, -6],
      kneeL: [11, 42, -8],
      kneeR: [-11, 42, -8],
      ankleL: [11, 64, -26],
      ankleR: [-11, 64, -26],
      footL: [11, 70, -22],
      footR: [-11, 70, -22],
    },
    peakPose: {
      head: [0, -32, 18],
      neck: [0, -17, 12],
      thorax: [0, 4, 4],
      pelvis: [0, 28, -8],
      shoulderL: [21, -10, 10],
      shoulderR: [-21, -10, 10],
      elbowL: [27, -14, -14],
      elbowR: [-27, -14, -14],
      wristL: [24, 14, 4],
      wristR: [-24, 14, 4],
      hipL: [11, 30, -8],
      hipR: [-11, 30, -8],
      kneeL: [11, 60, -10],
      kneeR: [-11, 60, -10],
      ankleL: [11, 76, -28],
      ankleR: [-11, 76, -28],
      footL: [11, 81, -24],
      footR: [-11, 81, -24],
    },
  },

  pull_up: {
    id: 'pull_up',
    propKind: 'pullup_bar',
    optimalAngle: 'back',
    tempoLabel: '1s Pull Sternum-to-Bar • 3s Controlled Hang',
    cueLabel: 'Depress scapulae first • Drive elbows to ribs',
    startPose: symmetricStanding({
      head: [0, -36, 0],
      neck: [0, -21, 0],
      thorax: [0, 2, 0],
      pelvis: [0, 27, 0],
      shoulderL: [21, -16, 0],
      elbowL: [30, -45, 0],
      wristL: [34, -74, 0],
      hipL: [11, 30, 0],
      kneeL: [11, 62, 2],
      ankleL: [11, 78, -14],
      footL: [11, 83, -10],
    }),
    peakPose: symmetricStanding({
      head: [0, -76, -4],
      neck: [0, -61, -2],
      thorax: [0, -38, 2],
      pelvis: [0, -13, 0],
      shoulderL: [22, -54, 0],
      elbowL: [34, -36, -6],
      wristL: [34, -74, 0],
      hipL: [11, -10, 0],
      kneeL: [11, 24, 4],
      ankleL: [11, 44, -14],
      footL: [11, 50, -10],
    }),
  },

  lat_pulldown: {
    id: 'lat_pulldown',
    propKind: 'cable_high',
    optimalAngle: 'back',
    tempoLabel: '1s Pull to Clavicle • 1s Squeeze • 2.5s Stretch',
    cueLabel: '12° lean back • Pull wide bar to upper chest',
    startPose: symmetricStanding({
      head: [0, -34, -4],
      neck: [0, -19, -3],
      thorax: [0, 4, -1],
      pelvis: [0, 28, 2],
      shoulderL: [21, -14, -2],
      elbowL: [29, -42, 2],
      wristL: [34, -68, 6],
      hipL: [12, 30, 2],
      kneeL: [14, 32, 34],
      ankleL: [14, 80, 34],
      footL: [15, 85, 45],
    }),
    peakPose: symmetricStanding({
      head: [0, -33, -8],
      neck: [0, -18, -6],
      thorax: [0, 4, -3],
      pelvis: [0, 28, 2],
      shoulderL: [22, -12, -4],
      elbowL: [30, 12, -6],
      wristL: [32, -16, 8],
      hipL: [12, 30, 2],
      kneeL: [14, 32, 34],
      ankleL: [14, 80, 34],
      footL: [15, 85, 45],
    }),
  },

  barbell_row: {
    id: 'barbell_row',
    propKind: 'barbell',
    optimalAngle: 'side',
    tempoLabel: '45° Hip Hinge • Row to Lower Ribs • 2s Lower',
    cueLabel: 'Flat lumbar spine • Sweep elbows past torso',
    startPose: symmetricStanding({
      head: [0, -24, 38],
      neck: [0, -14, 26],
      thorax: [0, 0, 8],
      pelvis: [0, 16, -16],
      shoulderL: [21, -9, 20],
      elbowL: [22, 18, 20],
      wristL: [22, 44, 21],
      hipL: [11, 18, -16],
      kneeL: [12, 50, -4],
      ankleL: [13, 81, -8],
      footL: [14, 85, 6],
    }),
    peakPose: symmetricStanding({
      head: [0, -24, 38],
      neck: [0, -14, 26],
      thorax: [0, 0, 8],
      pelvis: [0, 16, -16],
      shoulderL: [21, -9, 20],
      elbowL: [25, -8, -6],
      wristL: [22, 14, 8],
      hipL: [11, 18, -16],
      kneeL: [12, 50, -4],
      ankleL: [13, 81, -8],
      footL: [14, 85, 6],
    }),
  },

  seated_row: {
    id: 'seated_row',
    propKind: 'cable_low',
    optimalAngle: 'side',
    tempoLabel: 'Tall Sternum • Retract Blades • 2.5s Reach',
    cueLabel: 'Row neutral handle to navel without lumbar rock',
    startPose: symmetricStanding({
      head: [0, -20, 4],
      neck: [0, -5, 2],
      thorax: [0, 18, 0],
      pelvis: [0, 42, -4],
      shoulderL: [20, 2, 4],
      elbowL: [20, 14, 28],
      wristL: [10, 18, 52],
      hipL: [11, 43, -4],
      kneeL: [12, 40, 30],
      ankleL: [12, 52, 62],
      footL: [12, 42, 68],
    }),
    peakPose: symmetricStanding({
      head: [0, -22, -4],
      neck: [0, -6, -3],
      thorax: [0, 18, -2],
      pelvis: [0, 42, -4],
      shoulderL: [21, 2, -4],
      elbowL: [24, 22, -20],
      wristL: [10, 22, 8],
      hipL: [11, 43, -4],
      kneeL: [12, 40, 30],
      ankleL: [12, 52, 62],
      footL: [12, 42, 68],
    }),
  },

  face_pull: {
    id: 'face_pull',
    propKind: 'cable_high',
    optimalAngle: 'three_quarter',
    tempoLabel: 'Pull & Externally Rotate at Forehead • 1.5s Hold',
    cueLabel: 'Elbows high • Thumbs rotate behind ears',
    startPose: symmetricStanding({
      shoulderL: [21, -32, 0],
      elbowL: [20, -34, 24],
      wristL: [10, -36, 46],
    }),
    peakPose: symmetricStanding({
      shoulderL: [21, -32, -2],
      elbowL: [36, -34, -8],
      wristL: [26, -54, -6],
    }),
  },

  overhead_press: {
    id: 'overhead_press',
    propKind: 'barbell',
    optimalAngle: 'front',
    tempoLabel: 'Glutes & Abs Locked • Press Overhead • 2.5s Lower',
    cueLabel: 'Vertical forearms • Stack barbell over midfoot',
    startPose: symmetricStanding({
      shoulderL: [21, -32, 0],
      elbowL: [25, -12, 8],
      wristL: [25, -34, 6],
    }),
    peakPose: symmetricStanding({
      shoulderL: [20, -36, 0],
      elbowL: [23, -60, 0],
      wristL: [24, -84, 0],
    }),
  },

  lateral_raise: {
    id: 'lateral_raise',
    propKind: 'dumbbell',
    optimalAngle: 'front',
    tempoLabel: '2s Sweep in 30° Scapular Plane • Pause • 3s Lower',
    cueLabel: 'Lead with elbows • Stop cleanly at shoulder level',
    startPose: symmetricStanding({
      shoulderL: [21, -32, 0],
      elbowL: [25, -6, 4],
      wristL: [24, 18, 8],
    }),
    peakPose: symmetricStanding({
      shoulderL: [21, -33, 0],
      elbowL: [45, -33, 8],
      wristL: [67, -31, 14],
    }),
  },

  rear_delt_fly: {
    id: 'rear_delt_fly',
    propKind: 'dumbbell',
    optimalAngle: 'three_quarter',
    tempoLabel: 'Hinged Torso • Sweep Wide • 2.5s Eccentric',
    cueLabel: 'Sweep arms wide at 60° without shrugging traps',
    startPose: symmetricStanding({
      head: [0, -18, 42],
      neck: [0, -10, 28],
      thorax: [0, 2, 10],
      pelvis: [0, 16, -16],
      shoulderL: [20, -6, 22],
      elbowL: [22, 20, 22],
      wristL: [18, 44, 24],
      hipL: [11, 18, -16],
      kneeL: [12, 50, -4],
      ankleL: [13, 81, -8],
      footL: [14, 85, 6],
    }),
    peakPose: symmetricStanding({
      head: [0, -18, 42],
      neck: [0, -10, 28],
      thorax: [0, 2, 10],
      pelvis: [0, 16, -16],
      shoulderL: [20, -6, 22],
      elbowL: [44, -8, 16],
      wristL: [64, -6, 14],
      hipL: [11, 18, -16],
      kneeL: [12, 50, -4],
      ankleL: [13, 81, -8],
      footL: [14, 85, 6],
    }),
  },

  bicep_curl: {
    id: 'bicep_curl',
    propKind: 'dumbbell',
    optimalAngle: 'front',
    tempoLabel: 'Pinned Elbows • Supinate at Top • 3s Stretch',
    cueLabel: 'Upper arms stay vertical • Zero shoulder swing',
    startPose: symmetricStanding({
      shoulderL: [21, -32, 0],
      elbowL: [24, -4, 0],
      wristL: [25, 21, 4],
    }),
    peakPose: symmetricStanding({
      shoulderL: [21, -32, 0],
      elbowL: [24, -4, 3],
      wristL: [21, -24, 18],
    }),
  },

  preacher_curl: {
    id: 'preacher_curl',
    propKind: 'preacher_pad',
    optimalAngle: 'side',
    tempoLabel: 'Triceps Flush on Pad • 3s Stretch • Smooth Curl',
    cueLabel: 'Strict elbow hinge along 45° preacher pad',
    startPose: symmetricStanding({
      head: [0, -34, -6],
      neck: [0, -20, -4],
      thorax: [0, 2, 0],
      pelvis: [0, 28, -4],
      shoulderL: [19, -14, 4],
      elbowL: [18, 6, 24],
      wristL: [16, 24, 44],
      hipL: [11, 30, -4],
      kneeL: [12, 50, 18],
      ankleL: [12, 81, 16],
      footL: [13, 85, 28],
    }),
    peakPose: symmetricStanding({
      head: [0, -34, -6],
      neck: [0, -20, -4],
      thorax: [0, 2, 0],
      pelvis: [0, 28, -4],
      shoulderL: [19, -14, 4],
      elbowL: [18, 6, 24],
      wristL: [16, -16, 20],
      hipL: [11, 30, -4],
      kneeL: [12, 50, 18],
      ankleL: [12, 81, 16],
      footL: [13, 85, 28],
    }),
  },

  tricep_pushdown: {
    id: 'tricep_pushdown',
    propKind: 'cable_high',
    optimalAngle: 'three_quarter',
    tempoLabel: 'Pinned Elbows • Flare Rope at Lockout • 2.5s Return',
    cueLabel: 'Elbows glued to ribs • Full triceps extension',
    startPose: symmetricStanding({
      head: [0, -53, 4],
      thorax: [0, -14, 3],
      shoulderL: [21, -31, 2],
      elbowL: [23, -4, 2],
      wristL: [12, -14, 22],
    }),
    peakPose: symmetricStanding({
      head: [0, -53, 4],
      thorax: [0, -14, 3],
      shoulderL: [21, -31, 2],
      elbowL: [23, -4, 2],
      wristL: [27, 22, 6],
    }),
  },

  overhead_tricep: {
    id: 'overhead_tricep',
    propKind: 'dumbbell',
    optimalAngle: 'three_quarter',
    tempoLabel: 'Deep Stretch Behind Neck • Crisp Overhead Lockout',
    cueLabel: 'Brace ribs down • Keep elbows tucked overhead',
    startPose: symmetricStanding({
      shoulderL: [20, -33, 0],
      elbowL: [16, -60, -2],
      wristL: [8, -36, -16],
    }),
    peakPose: symmetricStanding({
      shoulderL: [20, -33, 0],
      elbowL: [15, -60, 0],
      wristL: [8, -84, 2],
    }),
  },

  back_squat: {
    id: 'back_squat',
    propKind: 'barbell',
    optimalAngle: 'three_quarter',
    tempoLabel: '3s Descent Below Parallel • Drive Whole Foot Tripod',
    cueLabel: 'Knees track over toes • Barbell stays over midfoot',
    startPose: symmetricStanding({
      shoulderL: [21, -32, 0],
      elbowL: [29, -16, -8],
      wristL: [32, -32, -2],
      hipL: [12, 12, 0],
      kneeL: [15, 48, 2],
      ankleL: [16, 81, 0],
      footL: [19, 85, 12],
    }),
    peakPose: symmetricStanding({
      head: [0, -14, 16],
      neck: [0, 0, 10],
      thorax: [0, 20, 0],
      pelvis: [0, 44, -18],
      shoulderL: [21, 5, 6],
      elbowL: [29, 20, -4],
      wristL: [32, 5, 4],
      hipL: [13, 46, -18],
      kneeL: [22, 45, 22],
      ankleL: [16, 81, 0],
      footL: [19, 85, 12],
    }),
  },

  romanian_deadlift: {
    id: 'romanian_deadlift',
    propKind: 'barbell',
    optimalAngle: 'side',
    tempoLabel: '3s Hip Hinge Back • Shave Shins • Snap Glutes',
    cueLabel: 'Horizontal hip travel • Neutral lumbar spine',
    startPose: symmetricStanding({
      shoulderL: [21, -32, 0],
      elbowL: [23, -5, 4],
      wristL: [23, 19, 8],
    }),
    peakPose: symmetricStanding({
      head: [0, -14, 42],
      neck: [0, -6, 28],
      thorax: [0, 6, 8],
      pelvis: [0, 18, -22],
      shoulderL: [21, -2, 22],
      elbowL: [22, 24, 18],
      wristL: [22, 49, 14],
      hipL: [11, 20, -22],
      kneeL: [12, 50, -4],
      ankleL: [13, 81, -2],
      footL: [14, 85, 10],
    }),
  },

  walking_lunge: {
    id: 'walking_lunge',
    propKind: 'dumbbell',
    optimalAngle: 'side',
    tempoLabel: 'Controlled Split Descent • Drive Through Front Heel',
    cueLabel: '90° vertical front shin • Tall braced torso',
    startPose: symmetricStanding({
      shoulderL: [21, -32, 0],
      elbowL: [23, -4, 0],
      wristL: [23, 21, 2],
    }),
    peakPose: {
      head: [0, -30, 4],
      neck: [0, -14, 3],
      thorax: [0, 10, 2],
      pelvis: [0, 34, 0],
      shoulderL: [21, -8, 2],
      shoulderR: [-21, -8, 2],
      elbowL: [23, 18, 2],
      elbowR: [-23, 18, 2],
      wristL: [23, 42, 4],
      wristR: [-23, 42, 4],
      hipL: [11, 36, 2],
      kneeL: [12, 42, 36],
      ankleL: [12, 81, 36],
      footL: [13, 85, 48],
      hipR: [-11, 36, -2],
      kneeR: [-12, 74, -26],
      ankleR: [-12, 78, -58],
      footR: [-12, 85, -54],
    },
  },

  hip_thrust: {
    id: 'hip_thrust',
    propKind: 'bench',
    optimalAngle: 'side',
    tempoLabel: 'Chin Tucked • Drive Heels • 1.5s Glute Lockout',
    cueLabel: 'Posterior pelvic tilt • Vertical shins at top',
    startPose: {
      head: [0, 12, -44],
      neck: [0, 20, -32],
      thorax: [0, 34, -14],
      pelvis: [0, 62, 10],
      shoulderL: [19, 26, -24],
      shoulderR: [-19, 26, -24],
      elbowL: [24, 42, -6],
      elbowR: [-24, 42, -6],
      wristL: [20, 56, 12],
      wristR: [-20, 56, 12],
      hipL: [11, 62, 12],
      hipR: [-11, 62, 12],
      kneeL: [14, 34, 40],
      kneeR: [-14, 34, 40],
      ankleL: [15, 81, 42],
      ankleR: [-15, 81, 42],
      footL: [16, 85, 54],
      footR: [-16, 85, 54],
    },
    peakPose: {
      head: [0, 10, -44],
      neck: [0, 18, -32],
      thorax: [0, 24, -14],
      pelvis: [0, 26, 14],
      shoulderL: [19, 22, -24],
      shoulderR: [-19, 22, -24],
      elbowL: [24, 28, -4],
      elbowR: [-24, 28, -4],
      wristL: [20, 24, 14],
      wristR: [-20, 24, 14],
      hipL: [11, 26, 15],
      hipR: [-11, 26, 15],
      kneeL: [14, 26, 44],
      kneeR: [-14, 26, 44],
      ankleL: [15, 81, 44],
      ankleR: [-15, 81, 44],
      footL: [16, 85, 55],
      footR: [-16, 85, 55],
    },
  },

  calf_raise: {
    id: 'calf_raise',
    propKind: 'dumbbell',
    optimalAngle: 'three_quarter',
    tempoLabel: '2s Deep Heel Stretch • 1.5s Ti-Toe Peak Hold',
    cueLabel: 'Drive straight through big-toe joint',
    startPose: symmetricStanding({
      head: [0, -52, 0],
      neck: [0, -36, 0],
      thorax: [0, -12, 0],
      pelvis: [0, 13, 0],
      shoulderL: [21, -29, 0],
      elbowL: [24, -2, 0],
      wristL: [24, 22, 2],
      hipL: [11, 15, 0],
      kneeL: [12, 50, 1],
      ankleL: [13, 83, -2],
      footL: [14, 85, 11],
    }),
    peakPose: symmetricStanding({
      head: [0, -66, 2],
      neck: [0, -50, 2],
      thorax: [0, -26, 2],
      pelvis: [0, -1, 2],
      shoulderL: [21, -43, 2],
      elbowL: [24, -16, 2],
      wristL: [24, 8, 4],
      hipL: [11, 1, 2],
      kneeL: [12, 36, 3],
      ankleL: [13, 69, 4],
      footL: [14, 85, 11],
    }),
  },

  plank_hold: {
    id: 'plank_hold',
    propKind: 'none',
    optimalAngle: 'side',
    tempoLabel: 'Hardstyle Isometric Brace • Pull Elbows to Toes',
    cueLabel: 'Posterior pelvic tuck • Ribcage stacked',
    startPose: {
      head: [0, 46, 52],
      neck: [0, 49, 38],
      thorax: [0, 52, 16],
      pelvis: [0, 56, -14],
      shoulderL: [18, 50, 32],
      shoulderR: [-18, 50, 32],
      elbowL: [19, 82, 32],
      elbowR: [-19, 82, 32],
      wristL: [16, 83, 52],
      wristR: [-16, 83, 52],
      hipL: [10, 57, -15],
      hipR: [-10, 57, -15],
      kneeL: [10, 68, -36],
      kneeR: [-10, 68, -36],
      ankleL: [10, 78, -56],
      ankleR: [-10, 78, -56],
      footL: [10, 85, -52],
      footR: [-10, 85, -52],
    },
    peakPose: {
      head: [0, 44, 52],
      neck: [0, 47, 38],
      thorax: [0, 49, 16],
      pelvis: [0, 53, -14],
      shoulderL: [18, 48, 32],
      shoulderR: [-18, 48, 32],
      elbowL: [19, 82, 32],
      elbowR: [-19, 82, 32],
      wristL: [16, 83, 52],
      wristR: [-16, 83, 52],
      hipL: [10, 54, -15],
      hipR: [-10, 54, -15],
      kneeL: [10, 66, -36],
      kneeR: [-10, 66, -36],
      ankleL: [10, 78, -56],
      ankleR: [-10, 78, -56],
      footL: [10, 85, -52],
      footR: [-10, 85, -52],
    },
  },

  hanging_leg_raise: {
    id: 'hanging_leg_raise',
    propKind: 'pullup_bar',
    optimalAngle: 'side',
    tempoLabel: 'Curl Pelvis Upward • 3s Anti-Swing Descent',
    cueLabel: 'Posteriorly curl tailbone toward sternum',
    startPose: symmetricStanding({
      head: [0, -38, 0],
      neck: [0, -23, 0],
      thorax: [0, 0, 0],
      pelvis: [0, 25, 2],
      shoulderL: [20, -18, 0],
      elbowL: [21, -46, 0],
      wristL: [21, -74, 0],
      hipL: [10, 27, 2],
      kneeL: [11, 56, 6],
      ankleL: [11, 82, 10],
      footL: [11, 84, 20],
    }),
    peakPose: symmetricStanding({
      head: [0, -38, -2],
      neck: [0, -23, -2],
      thorax: [0, -2, -2],
      pelvis: [0, 18, 12],
      shoulderL: [20, -18, -2],
      elbowL: [21, -46, 0],
      wristL: [21, -74, 0],
      hipL: [10, 18, 14],
      kneeL: [11, -2, 38],
      ankleL: [11, -12, 66],
      footL: [11, -18, 74],
    }),
  },

  crunch_twist: {
    id: 'crunch_twist',
    propKind: 'none',
    optimalAngle: 'side',
    tempoLabel: 'Exhale & Rotate Ribcage to Opposite Knee',
    cueLabel: 'Press lumbar into mat • Rotate shoulder blade',
    startPose: {
      head: [0, 62, -46],
      neck: [0, 67, -33],
      thorax: [0, 73, -12],
      pelvis: [0, 76, 14],
      shoulderL: [18, 70, -24],
      shoulderR: [-18, 70, -24],
      elbowL: [26, 60, -34],
      elbowR: [-26, 60, -34],
      wristL: [10, 58, -44],
      wristR: [-10, 58, -44],
      hipL: [10, 76, 16],
      hipR: [-10, 76, 16],
      kneeL: [12, 44, 20],
      kneeR: [-12, 44, 20],
      ankleL: [12, 46, 48],
      ankleR: [-12, 46, 48],
      footL: [12, 38, 54],
      footR: [-12, 38, 54],
    },
    peakPose: {
      head: [4, 38, -32],
      neck: [2, 50, -24],
      thorax: [0, 66, -8],
      pelvis: [0, 76, 14],
      shoulderL: [16, 54, -18],
      shoulderR: [-14, 46, -12],
      elbowL: [28, 52, -26],
      elbowR: [4, 38, 6],
      wristL: [12, 40, -32],
      wristR: [-4, 36, -24],
      hipL: [10, 76, 16],
      hipR: [-10, 76, 16],
      kneeL: [10, 38, 6],
      kneeR: [-12, 62, 44],
      ankleL: [10, 42, 32],
      ankleR: [-12, 68, 72],
      footL: [10, 34, 38],
      footR: [-12, 60, 78],
    },
  },

  burpee_jump: {
    id: 'burpee_jump',
    propKind: 'none',
    optimalAngle: 'three_quarter',
    tempoLabel: 'Crisp Sprawl Plank • Explosive Triple-Extension Jump',
    cueLabel: 'Braced sprawl • Soft midfoot landing',
    startPose: {
      head: [0, 26, 50],
      neck: [0, 32, 36],
      thorax: [0, 42, 14],
      pelvis: [0, 54, -14],
      shoulderL: [19, 36, 28],
      shoulderR: [-19, 36, 28],
      elbowL: [21, 60, 28],
      elbowR: [-21, 60, 28],
      wristL: [20, 83, 30],
      wristR: [-20, 83, 30],
      hipL: [10, 55, -15],
      hipR: [-10, 55, -15],
      kneeL: [11, 68, -36],
      kneeR: [-11, 68, -36],
      ankleL: [11, 78, -54],
      ankleR: [-11, 78, -54],
      footL: [11, 85, -50],
      footR: [-11, 85, -50],
    },
    peakPose: symmetricStanding({
      head: [0, -72, 2],
      neck: [0, -56, 1],
      thorax: [0, -32, 1],
      pelvis: [0, -7, 0],
      shoulderL: [20, -50, 0],
      elbowL: [22, -74, 4],
      wristL: [18, -94, 8],
      hipL: [11, -5, 0],
      kneeL: [12, 30, 2],
      ankleL: [12, 62, -2],
      footL: [13, 70, 8],
    }),
  },

  kettlebell_swing: {
    id: 'kettlebell_swing',
    propKind: 'kettlebell',
    optimalAngle: 'side',
    tempoLabel: 'Hike Between Thighs • Explosive Glute Lockout',
    cueLabel: 'Snap hips to standing plank — arms act as ropes',
    startPose: symmetricStanding({
      head: [0, -18, 38],
      neck: [0, -8, 25],
      thorax: [0, 4, 8],
      pelvis: [0, 18, -18],
      shoulderL: [20, -4, 18],
      elbowL: [14, 18, 4],
      wristL: [6, 36, -12],
      hipL: [12, 20, -18],
      kneeL: [15, 50, 0],
      ankleL: [16, 81, -2],
      footL: [18, 85, 10],
    }),
    peakPose: symmetricStanding({
      shoulderL: [20, -32, 0],
      elbowL: [16, -28, 24],
      wristL: [6, -26, 48],
      hipL: [12, 12, 0],
      kneeL: [15, 48, 1],
      ankleL: [16, 81, -1],
      footL: [18, 85, 11],
    }),
  },

  high_knees: {
    id: 'high_knees',
    propKind: 'none',
    optimalAngle: 'front',
    tempoLabel: '170+ spm Cadence • Tall Posture • Elastic Forefoot',
    cueLabel: 'Drive alternating knee to hip crease with 90° arm pump',
    startPose: {
      head: [0, -56, 2],
      neck: [0, -40, 1],
      thorax: [0, -16, 1],
      pelvis: [0, 9, 0],
      shoulderL: [20, -33, -2],
      elbowL: [24, -10, -14],
      wristL: [22, -6, 6],
      shoulderR: [-20, -33, 2],
      elbowR: [-24, -14, 14],
      wristR: [-18, -28, 24],
      hipL: [11, 11, 2],
      kneeL: [12, 6, 32],
      ankleL: [12, 40, 26],
      footL: [12, 46, 36],
      hipR: [-11, 12, 0],
      kneeR: [-11, 46, 1],
      ankleR: [-11, 79, -2],
      footR: [-11, 85, 10],
    },
    peakPose: {
      head: [0, -56, 2],
      neck: [0, -40, 1],
      thorax: [0, -16, 1],
      pelvis: [0, 9, 0],
      shoulderL: [20, -33, 2],
      elbowL: [24, -14, 14],
      wristL: [18, -28, 24],
      shoulderR: [-20, -33, -2],
      elbowR: [-24, -10, -14],
      wristR: [-22, -6, 6],
      hipL: [11, 12, 0],
      kneeL: [11, 46, 1],
      ankleL: [11, 79, -2],
      footL: [11, 85, 10],
      hipR: [-11, 11, 2],
      kneeR: [-12, 6, 32],
      ankleR: [-12, 40, 26],
      footR: [-12, 46, 36],
    },
  },
};
