import type { NavigatorScreenParams } from '@react-navigation/native';
import type { WorkoutCategory } from '@/data/exercises';
import type { MicronutrientKey } from '@/data/rda';

export type MainTabParamList = {
  Dashboard: undefined;
  Workouts: { initialCategory?: WorkoutCategory } | undefined;
  Diet: undefined;
  Books: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Onboarding: undefined;
  MainTabs: NavigatorScreenParams<MainTabParamList>;
  ExerciseDetail: { exerciseId: string };
  WorkoutPlayer: { category: WorkoutCategory; exerciseIds?: string[] };
  Exercise3DPlayer: { exercise3DId?: string } | undefined;
  LiveFormCoach: { exerciseId?: string } | undefined;
  NutrientGuide: { nutrientKey: MicronutrientKey };
  CustomDietBuilder: undefined;
  BookDetail: { bookId: string };
  EditProfile: undefined;
};
