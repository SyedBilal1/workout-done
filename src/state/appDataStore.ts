import { create } from 'zustand';
import type { SqlDriver } from '@/database/driver';
import {
  hydrationRepo,
  nutritionRepo,
  profileRepo,
  remindersRepo,
  weightRepo,
  workoutRepo,
  type MealLogRow,
  type StoredProfile,
  type WeightLogItem,
  type WorkoutSetRow,
} from '@/database/repositories';
import { resetAllUserData } from '@/database/migrations';
import { computeBiometrics, type BiometricReport } from '@/utils/biometrics';
import type { PersonalRecordRow } from '@/utils/prs';
import type { ReminderConfig } from '@/utils/reminderPlanner';
import { syncScheduledReminders } from '@/utils/notifications';
import type { MealSlot } from '@/data/mealTemplates';
import { todayIsoDate } from '@/utils/units';

interface ActiveWorkoutSession {
  sessionId: number;
  title: string;
  category: string;
  exerciseIds: string[];
  startedAt: string;
}

interface AppDataState {
  hydrated: boolean;
  profile: StoredProfile | null;
  biometrics: BiometricReport | null;
  weightLogs: WeightLogItem[];
  todayMeals: MealLogRow[];
  recentMeals: MealLogRow[];
  customDietSaved: { foodId: string; preferredGrams: number; adjustedGrams: number }[];
  recentSets: WorkoutSetRow[];
  allPRs: PersonalRecordRow[];
  todayWaterMl: number;
  reminders: ReminderConfig[];
  activeSession: ActiveWorkoutSession | null;

  hydrateAll: (db: SqlDriver) => Promise<void>;
  saveProfile: (
    db: SqlDriver,
    input: Omit<StoredProfile, 'createdAt' | 'updatedAt'>,
  ) => Promise<void>;
  logWeight: (db: SqlDriver, weightKg: number, loggedOn?: string, note?: string | null) => Promise<void>;
  logMealItem: (db: SqlDriver, slot: MealSlot, foodId: string, grams: number) => Promise<void>;
  logPlannedMealBatch: (
    db: SqlDriver,
    slot: MealSlot,
    items: { foodId: string; grams: number }[],
  ) => Promise<void>;
  deleteMealLog: (db: SqlDriver, id: number) => Promise<void>;
  saveCustomDietPlan: (
    db: SqlDriver,
    items: { foodId: string; preferredGrams: number; adjustedGrams: number }[],
  ) => Promise<void>;
  addWaterMl: (db: SqlDriver, deltaMl: number) => Promise<void>;
  startWorkoutSession: (
    db: SqlDriver,
    title: string,
    category: string,
    exerciseIds: string[],
  ) => Promise<number>;
  finishWorkoutSession: (db: SqlDriver, notes?: string) => Promise<void>;
  recordWorkoutSet: (
    db: SqlDriver,
    params: {
      exerciseId: string;
      setNumber: number;
      weightKg: number;
      reps: number;
      durationSec?: number;
    },
  ) => Promise<PersonalRecordRow[]>;
  updateReminder: (db: SqlDriver, reminder: ReminderConfig) => Promise<number>;
  wipeEverything: (db: SqlDriver) => Promise<void>;
}

function dateDaysAgoIso(days: number): string {
  const dt = new Date();
  dt.setDate(dt.getDate() - days);
  return todayIsoDate(dt);
}

export const useAppDataStore = create<AppDataState>((set, get) => ({
  hydrated: false,
  profile: null,
  biometrics: null,
  weightLogs: [],
  todayMeals: [],
  recentMeals: [],
  customDietSaved: [],
  recentSets: [],
  allPRs: [],
  todayWaterMl: 0,
  reminders: [],
  activeSession: null,

  async hydrateAll(db) {
    const today = todayIsoDate();
    const thirtyDaysAgo = dateDaysAgoIso(35);

    const [
      profile,
      weightLogs,
      todayMeals,
      recentMeals,
      customDietSaved,
      recentSets,
      allPRs,
      todayWaterMl,
      reminders,
    ] = await Promise.all([
      profileRepo.get(db),
      weightRepo.list(db, 120),
      nutritionRepo.listForDate(db, today),
      nutritionRepo.listSince(db, thirtyDaysAgo),
      nutritionRepo.getCustomDiet(db),
      workoutRepo.listRecentSets(db, thirtyDaysAgo),
      workoutRepo.getAllPRs(db),
      hydrationRepo.getForDate(db, today),
      remindersRepo.getAll(db),
    ]);

    const biometrics = profile ? computeBiometrics(profile) : null;
    set({
      hydrated: true,
      profile,
      biometrics,
      weightLogs,
      todayMeals,
      recentMeals,
      customDietSaved,
      recentSets,
      allPRs,
      todayWaterMl,
      reminders,
    });
  },

  async saveProfile(db, input) {
    const today = todayIsoDate();
    const saved = await profileRepo.upsert(db, input, today);
    const weightLogs = await weightRepo.list(db, 120);
    set({
      profile: saved,
      biometrics: computeBiometrics(saved),
      weightLogs,
    });
  },

  async logWeight(db, weightKg, loggedOn, note = null) {
    const date = loggedOn ?? todayIsoDate();
    await weightRepo.upsert(db, date, weightKg, note);
    const [profile, weightLogs] = await Promise.all([
      profileRepo.get(db),
      weightRepo.list(db, 120),
    ]);
    set({
      profile,
      biometrics: profile ? computeBiometrics(profile) : null,
      weightLogs,
    });
  },

  async logMealItem(db, slot, foodId, grams) {
    const today = todayIsoDate();
    await nutritionRepo.logFood(db, today, slot, foodId, grams);
    const thirtyDaysAgo = dateDaysAgoIso(35);
    const [todayMeals, recentMeals] = await Promise.all([
      nutritionRepo.listForDate(db, today),
      nutritionRepo.listSince(db, thirtyDaysAgo),
    ]);
    set({ todayMeals, recentMeals });
  },

  async logPlannedMealBatch(db, slot, items) {
    const today = todayIsoDate();
    await db.withTransaction(async () => {
      for (const it of items) {
        await nutritionRepo.logFood(db, today, slot, it.foodId, it.grams);
      }
    });
    const thirtyDaysAgo = dateDaysAgoIso(35);
    const [todayMeals, recentMeals] = await Promise.all([
      nutritionRepo.listForDate(db, today),
      nutritionRepo.listSince(db, thirtyDaysAgo),
    ]);
    set({ todayMeals, recentMeals });
  },

  async deleteMealLog(db, id) {
    const today = todayIsoDate();
    await nutritionRepo.removeLog(db, id);
    const thirtyDaysAgo = dateDaysAgoIso(35);
    const [todayMeals, recentMeals] = await Promise.all([
      nutritionRepo.listForDate(db, today),
      nutritionRepo.listSince(db, thirtyDaysAgo),
    ]);
    set({ todayMeals, recentMeals });
  },

  async saveCustomDietPlan(db, items) {
    await nutritionRepo.saveCustomDiet(db, items);
    set({ customDietSaved: items });
  },

  async addWaterMl(db, deltaMl) {
    const today = todayIsoDate();
    const next = Math.max(0, get().todayWaterMl + deltaMl);
    const saved = await hydrationRepo.setForDate(db, today, next);
    set({ todayWaterMl: saved });
  },

  async startWorkoutSession(db, title, category, exerciseIds) {
    const sessionId = await workoutRepo.startSession(db, title, category);
    set({
      activeSession: {
        sessionId,
        title,
        category,
        exerciseIds,
        startedAt: new Date().toISOString(),
      },
    });
    return sessionId;
  },

  async finishWorkoutSession(db, notes) {
    const current = get().activeSession;
    if (current) {
      await workoutRepo.finishSession(db, current.sessionId, notes ?? null);
    }
    set({ activeSession: null });
  },

  async recordWorkoutSet(db, params) {
    const sessionId = get().activeSession?.sessionId ?? null;
    const { brokenPRs } = await workoutRepo.logSet(db, {
      sessionId,
      exerciseId: params.exerciseId,
      setNumber: params.setNumber,
      weightKg: params.weightKg,
      reps: params.reps,
      durationSec: params.durationSec ?? 0,
    });
    const thirtyDaysAgo = dateDaysAgoIso(35);
    const [recentSets, allPRs] = await Promise.all([
      workoutRepo.listRecentSets(db, thirtyDaysAgo),
      workoutRepo.getAllPRs(db),
    ]);
    set({ recentSets, allPRs });
    return brokenPRs;
  },

  async updateReminder(db, reminder) {
    await remindersRepo.upsert(db, reminder);
    const updatedList = await remindersRepo.getAll(db);
    set({ reminders: updatedList });
    return syncScheduledReminders(updatedList);
  },

  async wipeEverything(db) {
    await resetAllUserData(db);
    const reminders = await remindersRepo.getAll(db);
    await syncScheduledReminders([]);
    set({
      profile: null,
      biometrics: null,
      weightLogs: [],
      todayMeals: [],
      recentMeals: [],
      customDietSaved: [],
      recentSets: [],
      allPRs: [],
      todayWaterMl: 0,
      reminders,
      activeSession: null,
    });
  },
}));
