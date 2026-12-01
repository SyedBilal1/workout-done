import type { MuscleId } from '@/data/muscles';

// All paths live in a 200 x 440 viewBox with midline at x = 100.
// Left-side regions (x <= 100) with `mirror: true` are automatically reflected across x = 100
// via `translate(200, 0) scale(-1, 1)` for deterministic anatomical symmetry.
export interface MuscleRegionPath {
  muscleId: MuscleId;
  d: string;
  mirror: boolean;
}

export interface AnatomicalSilhouette {
  headAndNeckD: string;
  halfSilhouetteLeftD: string;
  regions: MuscleRegionPath[];
}

export function mirrorPathAcrossX(d: string, axisWidth = 200): string {
  let coordIndex = 0;
  return d.replace(/-?\d+(\.\d+)?/g, (numStr) => {
    const val = Number(numStr);
    const out = coordIndex % 2 === 0 ? axisWidth - val : val;
    coordIndex += 1;
    return String(Math.round(out * 100) / 100);
  });
}

export const MALE_FRONT_ANATOMY: AnatomicalSilhouette = {
  headAndNeckD:
    'M 100 13 C 88 13 82 22 82 35 C 80 36 80 42 83 43 C 84 51 89 57 92 60 L 90 71 L 110 71 L 108 60 C 111 57 116 51 117 43 C 120 42 120 36 118 35 C 118 22 112 13 100 13 Z',
  halfSilhouetteLeftD:
    'M 100 70 C 92 70 76 74 61 80 C 48 85 43 97 44 113 C 43 128 39 144 37 156 C 33 172 30 192 28 212 C 25 220 24 232 29 235 C 34 237 39 229 41 215 C 46 196 52 174 56 155 C 59 142 61 130 62 122 C 63 140 66 158 69 178 C 70 192 67 206 65 224 C 60 254 60 288 66 318 C 67 326 67 332 65 340 C 61 360 63 384 68 406 C 66 414 63 423 66 427 C 72 430 84 429 86 423 C 87 416 84 409 84 404 C 87 382 88 358 85 336 C 85 328 86 320 88 312 C 91 286 95 256 98 236 L 100 234 Z',
  regions: [
    {
      muscleId: 'traps',
      d: 'M 90 66 L 68 78 L 84 82 L 95 72 Z',
      mirror: true,
    },
    {
      muscleId: 'front_delts',
      d: 'M 67 80 C 57 84 52 94 55 108 C 60 107 66 100 70 90 Z',
      mirror: true,
    },
    {
      muscleId: 'side_delts',
      d: 'M 57 83 C 47 89 44 102 47 116 C 52 114 55 106 56 94 Z',
      mirror: true,
    },
    {
      muscleId: 'chest_upper',
      d: 'M 98 76 L 70 81 L 67 93 L 98 94 Z',
      mirror: true,
    },
    {
      muscleId: 'chest_mid',
      d: 'M 98 95 L 66 94 C 64 109 68 120 80 122 L 98 119 Z',
      mirror: true,
    },
    {
      muscleId: 'lats',
      d: 'M 65 118 L 61 132 L 68 152 L 71 132 Z',
      mirror: true,
    },
    {
      muscleId: 'biceps',
      d: 'M 55 112 C 47 120 45 138 49 152 C 56 150 60 136 59 116 Z',
      mirror: true,
    },
    {
      muscleId: 'forearms',
      d: 'M 47 154 C 39 166 34 188 33 212 L 42 214 C 48 192 53 172 55 156 Z',
      mirror: true,
    },
    {
      muscleId: 'abs',
      d: 'M 98 122 L 83 124 L 82 196 L 98 202 Z',
      mirror: true,
    },
    {
      muscleId: 'obliques',
      d: 'M 81 128 L 70 134 L 71 194 L 81 196 Z',
      mirror: true,
    },
    {
      muscleId: 'hip_flexors',
      d: 'M 82 198 L 69 196 L 73 224 L 88 226 Z',
      mirror: true,
    },
    {
      muscleId: 'adductors',
      d: 'M 97 228 L 88 230 L 89 288 L 96 278 Z',
      mirror: true,
    },
    {
      muscleId: 'quads',
      d: 'M 86 226 L 67 222 C 61 252 61 286 67 316 L 87 314 C 89 284 89 252 86 226 Z',
      mirror: true,
    },
    {
      muscleId: 'calves',
      d: 'M 84 334 L 67 336 C 63 358 64 382 69 404 L 82 404 C 86 382 87 356 84 334 Z',
      mirror: true,
    },
    {
      muscleId: 'cardio_system',
      d: 'M 100 96 C 95 89 86 92 88 101 C 90 108 100 114 100 114 C 100 114 110 108 112 101 C 114 92 105 89 100 96 Z',
      mirror: false,
    },
  ],
};

export const MALE_BACK_ANATOMY: AnatomicalSilhouette = {
  headAndNeckD: MALE_FRONT_ANATOMY.headAndNeckD,
  halfSilhouetteLeftD: MALE_FRONT_ANATOMY.halfSilhouetteLeftD,
  regions: [
    {
      muscleId: 'traps',
      d: 'M 99 66 L 69 79 L 82 118 L 99 132 Z',
      mirror: true,
    },
    {
      muscleId: 'rear_delts',
      d: 'M 68 81 C 57 85 53 96 57 108 C 63 106 68 99 71 90 Z',
      mirror: true,
    },
    {
      muscleId: 'side_delts',
      d: 'M 56 84 C 47 90 44 102 47 115 C 52 113 55 104 56 93 Z',
      mirror: true,
    },
    {
      muscleId: 'mid_back',
      d: 'M 81 94 L 69 96 L 67 120 L 82 122 Z',
      mirror: true,
    },
    {
      muscleId: 'lats',
      d: 'M 83 124 L 65 121 C 62 144 68 168 84 182 L 96 174 L 94 134 Z',
      mirror: true,
    },
    {
      muscleId: 'lower_back',
      d: 'M 98 168 L 85 174 L 84 204 L 98 206 Z',
      mirror: true,
    },
    {
      muscleId: 'triceps',
      d: 'M 56 111 C 47 120 45 139 49 154 C 56 152 60 137 59 116 Z',
      mirror: true,
    },
    {
      muscleId: 'forearms',
      d: 'M 47 156 C 39 168 34 189 33 212 L 42 214 C 48 192 53 172 55 157 Z',
      mirror: true,
    },
    {
      muscleId: 'glutes',
      d: 'M 98 204 L 70 202 C 63 218 65 238 76 246 L 98 242 Z',
      mirror: true,
    },
    {
      muscleId: 'adductors',
      d: 'M 97 244 L 89 246 L 90 294 L 96 286 Z',
      mirror: true,
    },
    {
      muscleId: 'hamstrings',
      d: 'M 87 246 L 68 244 C 63 272 64 298 69 320 L 86 318 C 88 294 88 270 87 246 Z',
      mirror: true,
    },
    {
      muscleId: 'calves',
      d: 'M 85 332 L 66 334 C 62 356 63 382 69 404 L 82 404 C 87 380 88 354 85 332 Z',
      mirror: true,
    },
  ],
};

// Athletic Female Vector Model — anatomical narrower biacromial shoulder span, tapered waist, wider pelvic/glute-femoral contour
export const FEMALE_FRONT_ANATOMY: AnatomicalSilhouette = {
  headAndNeckD:
    'M 100 15 C 89 15 83 24 84 36 C 82 37 82 43 84 44 C 85 51 89 56 92 59 L 91 71 L 109 71 L 108 59 C 111 56 115 51 116 44 C 118 43 118 37 116 36 C 117 24 111 15 100 15 Z',
  halfSilhouetteLeftD:
    'M 100 71 C 93 71 79 75 66 81 C 56 86 52 96 52 112 C 51 127 48 143 46 154 C 42 170 39 190 37 210 C 34 218 34 228 38 231 C 43 233 47 225 49 212 C 53 194 57 173 60 155 C 63 141 65 130 66 123 C 68 140 72 156 75 174 C 75 188 67 202 64 218 C 58 248 60 286 67 316 C 68 325 68 331 67 339 C 64 359 65 383 70 404 C 68 413 66 422 69 426 C 74 429 84 428 86 422 C 87 415 84 408 84 403 C 87 381 88 357 85 335 C 85 327 86 319 88 311 C 91 285 95 254 98 234 L 100 231 Z',
  regions: [
    {
      muscleId: 'traps',
      d: 'M 91 68 L 72 79 L 85 83 L 95 73 Z',
      mirror: true,
    },
    {
      muscleId: 'front_delts',
      d: 'M 71 81 C 62 85 58 94 60 107 C 65 106 70 99 73 90 Z',
      mirror: true,
    },
    {
      muscleId: 'side_delts',
      d: 'M 62 84 C 54 90 52 101 54 114 C 58 112 61 104 62 94 Z',
      mirror: true,
    },
    {
      muscleId: 'chest_upper',
      d: 'M 98 78 L 74 82 L 71 94 L 98 95 Z',
      mirror: true,
    },
    {
      muscleId: 'chest_mid',
      d: 'M 98 96 L 70 95 C 68 109 72 120 83 121 L 98 118 Z',
      mirror: true,
    },
    {
      muscleId: 'lats',
      d: 'M 70 118 L 67 132 L 73 150 L 75 132 Z',
      mirror: true,
    },
    {
      muscleId: 'biceps',
      d: 'M 60 112 C 53 120 51 137 54 150 C 60 148 64 135 63 116 Z',
      mirror: true,
    },
    {
      muscleId: 'forearms',
      d: 'M 53 152 C 46 164 42 186 40 210 L 48 212 C 53 190 57 170 59 155 Z',
      mirror: true,
    },
    {
      muscleId: 'abs',
      d: 'M 98 122 L 85 124 L 84 192 L 98 198 Z',
      mirror: true,
    },
    {
      muscleId: 'obliques',
      d: 'M 84 128 L 75 134 L 74 188 L 83 192 Z',
      mirror: true,
    },
    {
      muscleId: 'hip_flexors',
      d: 'M 83 194 L 68 192 L 71 222 L 87 224 Z',
      mirror: true,
    },
    {
      muscleId: 'adductors',
      d: 'M 97 226 L 87 228 L 89 286 L 96 276 Z',
      mirror: true,
    },
    {
      muscleId: 'quads',
      d: 'M 86 224 L 65 218 C 59 250 61 286 68 316 L 87 314 C 89 284 89 252 86 224 Z',
      mirror: true,
    },
    {
      muscleId: 'calves',
      d: 'M 84 334 L 68 336 C 65 358 66 382 71 404 L 82 404 C 86 382 87 356 84 334 Z',
      mirror: true,
    },
    {
      muscleId: 'cardio_system',
      d: 'M 100 97 C 95 90 87 93 89 101 C 91 108 100 113 100 113 C 100 113 109 108 111 101 C 113 93 105 90 100 97 Z',
      mirror: false,
    },
  ],
};

export const FEMALE_BACK_ANATOMY: AnatomicalSilhouette = {
  headAndNeckD: FEMALE_FRONT_ANATOMY.headAndNeckD,
  halfSilhouetteLeftD: FEMALE_FRONT_ANATOMY.halfSilhouetteLeftD,
  regions: [
    {
      muscleId: 'traps',
      d: 'M 99 68 L 73 80 L 84 116 L 99 130 Z',
      mirror: true,
    },
    {
      muscleId: 'rear_delts',
      d: 'M 72 82 C 62 86 58 96 61 107 C 66 105 71 98 74 90 Z',
      mirror: true,
    },
    {
      muscleId: 'side_delts',
      d: 'M 61 85 C 54 91 52 102 54 113 C 58 111 61 103 61 93 Z',
      mirror: true,
    },
    {
      muscleId: 'mid_back',
      d: 'M 83 95 L 72 97 L 71 120 L 84 122 Z',
      mirror: true,
    },
    {
      muscleId: 'lats',
      d: 'M 85 124 L 70 121 C 68 142 73 164 85 178 L 96 172 L 94 134 Z',
      mirror: true,
    },
    {
      muscleId: 'lower_back',
      d: 'M 98 166 L 86 172 L 85 198 L 98 200 Z',
      mirror: true,
    },
    {
      muscleId: 'triceps',
      d: 'M 60 111 C 53 120 51 138 54 152 C 60 150 64 136 63 116 Z',
      mirror: true,
    },
    {
      muscleId: 'forearms',
      d: 'M 53 154 C 46 166 42 187 40 210 L 48 212 C 53 190 57 170 59 156 Z',
      mirror: true,
    },
    {
      muscleId: 'glutes',
      d: 'M 98 198 L 68 196 C 59 216 61 240 75 248 L 98 244 Z',
      mirror: true,
    },
    {
      muscleId: 'adductors',
      d: 'M 97 246 L 88 248 L 90 294 L 96 286 Z',
      mirror: true,
    },
    {
      muscleId: 'hamstrings',
      d: 'M 87 248 L 67 246 C 62 272 64 298 69 320 L 86 318 C 88 294 88 270 87 248 Z',
      mirror: true,
    },
    {
      muscleId: 'calves',
      d: 'M 85 332 L 68 334 C 64 356 65 382 71 404 L 82 404 C 87 380 87 354 85 332 Z',
      mirror: true,
    },
  ],
};
