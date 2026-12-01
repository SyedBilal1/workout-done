import type { SqlDriver } from './driver';
import type { ActivityLevel, FitnessGoal, Gender } from '@/utils/biometrics';
import type { CuisineRegion } from '@/data/foods';
import type { MealSlot } from '@/data/mealTemplates';
import { evaluateSetForPRs, type PRType, type PersonalRecordRow } from '@/utils/prs';
import { DEFAULT_REMINDERS, type ReminderConfig, type ReminderKind } from '@/utils/reminderPlanner';

export interface StoredProfile {
  name: string;
  gender: Gender;
  age: number;
  heightCm: number;
  weightKg: number;
  startWeightKg: number;
  targetWeightKg: number;
  activityLevel: ActivityLevel;
  goal: FitnessGoal;
  preferredCuisine: CuisineRegion;
  createdAt: string;
  updatedAt: string;
}

interface ProfileDbRow {
  name: string;
  gender: Gender;
  age: number;
  height_cm: number;
  weight_kg: number;
  start_weight_kg: number;
  target_weight_kg: number;
  activity_level: ActivityLevel;
  goal: FitnessGoal;
  preferred_cuisine: CuisineRegion;
  created_at: string;
  updated_at: string;
}

export const profileRepo = {
  async get(db: SqlDriver): Promise<StoredProfile | null> {
    const row = await db.getFirst<ProfileDbRow>('SELECT * FROM user_profile WHERE id = 1');
    if (!row) return null;
    return {
      name: row.name,
      gender: row.gender,
      age: row.age,
      heightCm: row.height_cm,
      weightKg: row.weight_kg,
      startWeightKg: row.start_weight_kg,
      targetWeightKg: row.target_weight_kg,
      activityLevel: row.activity_level,
      goal: row.goal,
      preferredCuisine: row.preferred_cuisine,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  },

  async upsert(
    db: SqlDriver,
    profile: Omit<StoredProfile, 'createdAt' | 'updatedAt'>,
    isoDateForWeightLog?: string,
  ): Promise<StoredProfile> {
    const existing = await this.get(db);
    const now = new Date().toISOString();
    const createdAt = existing?.createdAt ?? now;
    const startWeightKg = existing?.startWeightKg ?? profile.startWeightKg;

    await db.run(
      `INSERT INTO user_profile (
        id, name, gender, age, height_cm, weight_kg, start_weight_kg, target_weight_kg,
        activity_level, goal, preferred_cuisine, created_at, updated_at
      ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        name = excluded.name,
        gender = excluded.gender,
        age = excluded.age,
        height_cm = excluded.height_cm,
        weight_kg = excluded.weight_kg,
        target_weight_kg = excluded.target_weight_kg,
        activity_level = excluded.activity_level,
        goal = excluded.goal,
        preferred_cuisine = excluded.preferred_cuisine,
        updated_at = excluded.updated_at`,
      [
        profile.name.trim() || 'Athlete',
        profile.gender,
        Math.round(profile.age),
        profile.heightCm,
        profile.weightKg,
        startWeightKg,
        profile.targetWeightKg,
        profile.activityLevel,
        profile.goal,
        profile.preferredCuisine,
        createdAt,
        now,
      ],
    );

    if (isoDateForWeightLog) {
      await weightRepo.upsert(db, isoDateForWeightLog, profile.weightKg, null);
    }

    return {
      ...profile,
      name: profile.name.trim() || 'Athlete',
      startWeightKg,
      createdAt,
      updatedAt: now,
    };
  },
};

export interface WeightLogItem {
  id: number;
  loggedOn: string;
  weightKg: number;
  note: string | null;
}

export const weightRepo = {
  async list(db: SqlDriver, limit = 90): Promise<WeightLogItem[]> {
    const rows = await db.getAll<{
      id: number;
      logged_on: string;
      weight_kg: number;
      note: string | null;
    }>('SELECT id, logged_on, weight_kg, note FROM weight_logs ORDER BY logged_on ASC LIMIT ?', [
      limit,
    ]);
    return rows.map((r) => ({
      id: r.id,
      loggedOn: r.logged_on,
      weightKg: r.weight_kg,
      note: r.note,
    }));
  },

  async upsert(
    db: SqlDriver,
    loggedOn: string,
    weightKg: number,
    note: string | null = null,
  ): Promise<void> {
    await db.run(
      `INSERT INTO weight_logs (logged_on, weight_kg, note)
       VALUES (?, ?, ?)
       ON CONFLICT(logged_on) DO UPDATE SET weight_kg = excluded.weight_kg, note = COALESCE(excluded.note, weight_logs.note)`,
      [loggedOn, weightKg, note],
    );
    await db.run('UPDATE user_profile SET weight_kg = ?, updated_at = ? WHERE id = 1', [
      weightKg,
      new Date().toISOString(),
    ]);
  },
};

export interface WorkoutSetRow {
  id: number;
  sessionId: number | null;
  exerciseId: string;
  setNumber: number;
  weightKg: number;
  reps: number;
  durationSec: number;
  isPr: boolean;
  completedAt: string;
}

export const workoutRepo = {
  async startSession(db: SqlDriver, title: string, category: string): Promise<number> {
    const res = await db.run(
      'INSERT INTO workout_sessions (title, category, started_at) VALUES (?, ?, ?)',
      [title, category, new Date().toISOString()],
    );
    return res.lastInsertRowId;
  },

  async finishSession(db: SqlDriver, sessionId: number, notes: string | null = null): Promise<void> {
    await db.run('UPDATE workout_sessions SET ended_at = ?, notes = ? WHERE id = ?', [
      new Date().toISOString(),
      notes,
      sessionId,
    ]);
  },

  async logSet(
    db: SqlDriver,
    input: {
      sessionId: number | null;
      exerciseId: string;
      setNumber: number;
      weightKg: number;
      reps: number;
      durationSec?: number;
      completedAt?: string;
    },
  ): Promise<{ setId: number; brokenPRs: PersonalRecordRow[] }> {
    const completedAt = input.completedAt ?? new Date().toISOString();
    const existingPRs = await this.getPRsForExercise(db, input.exerciseId);
    const brokenPRs = evaluateSetForPRs(
      {
        exerciseId: input.exerciseId,
        weightKg: input.weightKg,
        reps: input.reps,
        completedAt,
      },
      existingPRs,
    );

    const res = await db.run(
      `INSERT INTO workout_sets (session_id, exercise_id, set_number, weight_kg, reps, duration_sec, is_pr, completed_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        input.sessionId,
        input.exerciseId,
        input.setNumber,
        input.weightKg,
        input.reps,
        input.durationSec ?? 0,
        brokenPRs.length > 0 ? 1 : 0,
        completedAt,
      ],
    );

    for (const pr of brokenPRs) {
      await db.run(
        `INSERT INTO personal_records (exercise_id, record_type, value, weight_kg, reps, achieved_at)
         VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT(exercise_id, record_type) DO UPDATE SET
           value = excluded.value,
           weight_kg = excluded.weight_kg,
           reps = excluded.reps,
           achieved_at = excluded.achieved_at`,
        [pr.exerciseId, pr.recordType, pr.value, pr.weightKg, pr.reps, pr.achievedAt],
      );
    }

    return { setId: res.lastInsertRowId, brokenPRs };
  },

  async getPRsForExercise(db: SqlDriver, exerciseId: string): Promise<PersonalRecordRow[]> {
    const rows = await db.getAll<{
      exercise_id: string;
      record_type: PRType;
      value: number;
      weight_kg: number;
      reps: number;
      achieved_at: string;
    }>('SELECT * FROM personal_records WHERE exercise_id = ?', [exerciseId]);
    return rows.map((r) => ({
      exerciseId: r.exercise_id,
      recordType: r.record_type,
      value: r.value,
      weightKg: r.weight_kg,
      reps: r.reps,
      achievedAt: r.achieved_at,
    }));
  },

  async getAllPRs(db: SqlDriver): Promise<PersonalRecordRow[]> {
    const rows = await db.getAll<{
      exercise_id: string;
      record_type: PRType;
      value: number;
      weight_kg: number;
      reps: number;
      achieved_at: string;
    }>('SELECT * FROM personal_records ORDER BY achieved_at DESC');
    return rows.map((r) => ({
      exerciseId: r.exercise_id,
      recordType: r.record_type,
      value: r.value,
      weightKg: r.weight_kg,
      reps: r.reps,
      achievedAt: r.achieved_at,
    }));
  },

  async listRecentSets(db: SqlDriver, sinceIsoDate: string): Promise<WorkoutSetRow[]> {
    const rows = await db.getAll<{
      id: number;
      session_id: number | null;
      exercise_id: string;
      set_number: number;
      weight_kg: number;
      reps: number;
      duration_sec: number;
      is_pr: number;
      completed_at: string;
    }>('SELECT * FROM workout_sets WHERE completed_at >= ? ORDER BY completed_at DESC', [
      sinceIsoDate,
    ]);
    return rows.map((r) => ({
      id: r.id,
      sessionId: r.session_id,
      exerciseId: r.exercise_id,
      setNumber: r.set_number,
      weightKg: r.weight_kg,
      reps: r.reps,
      durationSec: r.duration_sec,
      isPr: r.is_pr === 1,
      completedAt: r.completed_at,
    }));
  },

  async listSetsForExercise(db: SqlDriver, exerciseId: string, limit = 25): Promise<WorkoutSetRow[]> {
    const rows = await db.getAll<{
      id: number;
      session_id: number | null;
      exercise_id: string;
      set_number: number;
      weight_kg: number;
      reps: number;
      duration_sec: number;
      is_pr: number;
      completed_at: string;
    }>('SELECT * FROM workout_sets WHERE exercise_id = ? ORDER BY completed_at DESC LIMIT ?', [
      exerciseId,
      limit,
    ]);
    return rows.map((r) => ({
      id: r.id,
      sessionId: r.session_id,
      exerciseId: r.exercise_id,
      setNumber: r.set_number,
      weightKg: r.weight_kg,
      reps: r.reps,
      durationSec: r.duration_sec,
      isPr: r.is_pr === 1,
      completedAt: r.completed_at,
    }));
  },
};

export interface MealLogRow {
  id: number;
  loggedOn: string;
  slot: MealSlot;
  foodId: string;
  grams: number;
  loggedAt: string;
}

export const nutritionRepo = {
  async logFood(
    db: SqlDriver,
    loggedOn: string,
    slot: MealSlot,
    foodId: string,
    grams: number,
  ): Promise<number> {
    const res = await db.run(
      'INSERT INTO meal_logs (logged_on, slot, food_id, grams, logged_at) VALUES (?, ?, ?, ?, ?)',
      [loggedOn, slot, foodId, grams, new Date().toISOString()],
    );
    return res.lastInsertRowId;
  },

  async removeLog(db: SqlDriver, id: number): Promise<void> {
    await db.run('DELETE FROM meal_logs WHERE id = ?', [id]);
  },

  async listForDate(db: SqlDriver, loggedOn: string): Promise<MealLogRow[]> {
    const rows = await db.getAll<{
      id: number;
      logged_on: string;
      slot: MealSlot;
      food_id: string;
      grams: number;
      logged_at: string;
    }>('SELECT * FROM meal_logs WHERE logged_on = ? ORDER BY id ASC', [loggedOn]);
    return rows.map((r) => ({
      id: r.id,
      loggedOn: r.logged_on,
      slot: r.slot,
      foodId: r.food_id,
      grams: r.grams,
      loggedAt: r.logged_at,
    }));
  },

  async listSince(db: SqlDriver, sinceIsoDate: string): Promise<MealLogRow[]> {
    const rows = await db.getAll<{
      id: number;
      logged_on: string;
      slot: MealSlot;
      food_id: string;
      grams: number;
      logged_at: string;
    }>('SELECT * FROM meal_logs WHERE logged_on >= ? ORDER BY logged_on ASC', [sinceIsoDate]);
    return rows.map((r) => ({
      id: r.id,
      loggedOn: r.logged_on,
      slot: r.slot,
      foodId: r.food_id,
      grams: r.grams,
      loggedAt: r.logged_at,
    }));
  },

  async saveCustomDiet(
    db: SqlDriver,
    items: { foodId: string; preferredGrams: number; adjustedGrams: number }[],
  ): Promise<void> {
    await db.withTransaction(async () => {
      await db.exec('DELETE FROM custom_diet_items;');
      for (const it of items) {
        await db.run(
          'INSERT INTO custom_diet_items (food_id, preferred_grams, adjusted_grams) VALUES (?, ?, ?)',
          [it.foodId, it.preferredGrams, it.adjustedGrams],
        );
      }
    });
  },

  async getCustomDiet(
    db: SqlDriver,
  ): Promise<{ foodId: string; preferredGrams: number; adjustedGrams: number }[]> {
    const rows = await db.getAll<{
      food_id: string;
      preferred_grams: number;
      adjusted_grams: number;
    }>('SELECT food_id, preferred_grams, adjusted_grams FROM custom_diet_items ORDER BY id ASC');
    return rows.map((r) => ({
      foodId: r.food_id,
      preferredGrams: r.preferred_grams,
      adjustedGrams: r.adjusted_grams,
    }));
  },
};

export const hydrationRepo = {
  async getForDate(db: SqlDriver, loggedOn: string): Promise<number> {
    const row = await db.getFirst<{ ml: number }>(
      'SELECT ml FROM water_intake WHERE logged_on = ?',
      [loggedOn],
    );
    return row?.ml ?? 0;
  },

  async setForDate(db: SqlDriver, loggedOn: string, ml: number): Promise<number> {
    const clamped = Math.max(0, Math.min(8000, Math.round(ml)));
    await db.run(
      `INSERT INTO water_intake (logged_on, ml, updated_at)
       VALUES (?, ?, ?)
       ON CONFLICT(logged_on) DO UPDATE SET ml = excluded.ml, updated_at = excluded.updated_at`,
      [loggedOn, clamped, new Date().toISOString()],
    );
    return clamped;
  },
};

export const remindersRepo = {
  async getAll(db: SqlDriver): Promise<ReminderConfig[]> {
    const rows = await db.getAll<{
      id: string;
      kind: ReminderKind;
      label: string;
      enabled: number;
      hour: number;
      minute: number;
      weekdays_json: string | null;
      window_start_hour: number | null;
      window_end_hour: number | null;
      interval_hours: number | null;
    }>('SELECT * FROM reminders_config ORDER BY rowid ASC');

    if (rows.length === 0) {
      for (const r of DEFAULT_REMINDERS) {
        await this.upsert(db, r);
      }
      return DEFAULT_REMINDERS.map((r) => ({ ...r }));
    }

    return rows.map((r) => ({
      id: r.id,
      kind: r.kind,
      label: r.label,
      enabled: r.enabled === 1,
      hour: r.hour,
      minute: r.minute,
      weekdays: r.weekdays_json ? (JSON.parse(r.weekdays_json) as number[]) : undefined,
      windowStartHour: r.window_start_hour ?? undefined,
      windowEndHour: r.window_end_hour ?? undefined,
      intervalHours: r.interval_hours ?? undefined,
    }));
  },

  async upsert(db: SqlDriver, config: ReminderConfig, notificationIds: string[] = []): Promise<void> {
    await db.run(
      `INSERT INTO reminders_config (
        id, kind, label, enabled, hour, minute, weekdays_json,
        window_start_hour, window_end_hour, interval_hours, notification_ids_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        label = excluded.label,
        enabled = excluded.enabled,
        hour = excluded.hour,
        minute = excluded.minute,
        weekdays_json = excluded.weekdays_json,
        window_start_hour = excluded.window_start_hour,
        window_end_hour = excluded.window_end_hour,
        interval_hours = excluded.interval_hours,
        notification_ids_json = excluded.notification_ids_json`,
      [
        config.id,
        config.kind,
        config.label,
        config.enabled ? 1 : 0,
        config.hour,
        config.minute,
        config.weekdays ? JSON.stringify(config.weekdays) : null,
        config.windowStartHour ?? null,
        config.windowEndHour ?? null,
        config.intervalHours ?? null,
        JSON.stringify(notificationIds),
      ],
    );
  },
};
