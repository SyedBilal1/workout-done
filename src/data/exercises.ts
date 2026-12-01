import {
  COMPLETE_WORKOUTS,
  COMPLETE_WORKOUTS_BY_ID,
  COMPREHENSIVE_WORKOUT_CATEGORIES,
  type CompleteWorkoutItem,
  type ComprehensiveWorkoutCategory,
  type DifficultyLevel as CompleteDifficultyLevel,
  type EquipmentTag as CompleteEquipmentTag,
} from './completeWorkouts';

export type WorkoutCategory = ComprehensiveWorkoutCategory | 'Cardio / HIIT';

export const WORKOUT_CATEGORIES: ComprehensiveWorkoutCategory[] =
  COMPREHENSIVE_WORKOUT_CATEGORIES;

export type DifficultyLevel = CompleteDifficultyLevel;
export type EquipmentTag = CompleteEquipmentTag;
export type ExerciseItem = CompleteWorkoutItem;

export const EXERCISES: ExerciseItem[] = COMPLETE_WORKOUTS;

export const EXERCISES_BY_ID: Record<string, ExerciseItem> = COMPLETE_WORKOUTS_BY_ID;

export function getExercisesByCategory(category: WorkoutCategory): ExerciseItem[] {
  const normalized: ComprehensiveWorkoutCategory =
    category === 'Cardio / HIIT' ? 'Cardio' : category;
  return COMPLETE_WORKOUTS.filter((e) => e.category === normalized);
}
