import type { SqlDriver } from './driver';

export const LATEST_DB_VERSION = 1;

const MIGRATION_V1 = `
CREATE TABLE IF NOT EXISTS user_profile (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  name TEXT NOT NULL DEFAULT 'Athlete',
  gender TEXT NOT NULL CHECK (gender IN ('male', 'female')),
  age INTEGER NOT NULL,
  height_cm REAL NOT NULL,
  weight_kg REAL NOT NULL,
  start_weight_kg REAL NOT NULL,
  target_weight_kg REAL NOT NULL,
  activity_level TEXT NOT NULL,
  goal TEXT NOT NULL,
  preferred_cuisine TEXT NOT NULL DEFAULT 'global',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS weight_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  logged_on TEXT NOT NULL UNIQUE,
  weight_kg REAL NOT NULL,
  note TEXT
);
CREATE INDEX IF NOT EXISTS idx_weight_logs_date ON weight_logs(logged_on);

CREATE TABLE IF NOT EXISTS workout_sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  started_at TEXT NOT NULL,
  ended_at TEXT,
  notes TEXT
);

CREATE TABLE IF NOT EXISTS workout_sets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id INTEGER REFERENCES workout_sessions(id) ON DELETE CASCADE,
  exercise_id TEXT NOT NULL,
  set_number INTEGER NOT NULL,
  weight_kg REAL NOT NULL DEFAULT 0,
  reps INTEGER NOT NULL DEFAULT 0,
  duration_sec INTEGER NOT NULL DEFAULT 0,
  is_pr INTEGER NOT NULL DEFAULT 0,
  completed_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_workout_sets_exercise ON workout_sets(exercise_id);
CREATE INDEX IF NOT EXISTS idx_workout_sets_completed ON workout_sets(completed_at);

CREATE TABLE IF NOT EXISTS personal_records (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  exercise_id TEXT NOT NULL,
  record_type TEXT NOT NULL,
  value REAL NOT NULL,
  weight_kg REAL NOT NULL,
  reps INTEGER NOT NULL,
  achieved_at TEXT NOT NULL,
  UNIQUE(exercise_id, record_type)
);

CREATE TABLE IF NOT EXISTS meal_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  logged_on TEXT NOT NULL,
  slot TEXT NOT NULL,
  food_id TEXT NOT NULL,
  grams REAL NOT NULL,
  logged_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_meal_logs_date ON meal_logs(logged_on);

CREATE TABLE IF NOT EXISTS custom_diet_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  food_id TEXT NOT NULL UNIQUE,
  preferred_grams REAL NOT NULL,
  adjusted_grams REAL NOT NULL
);

CREATE TABLE IF NOT EXISTS water_intake (
  logged_on TEXT PRIMARY KEY NOT NULL,
  ml INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS reminders_config (
  id TEXT PRIMARY KEY NOT NULL,
  kind TEXT NOT NULL,
  label TEXT NOT NULL,
  enabled INTEGER NOT NULL DEFAULT 1,
  hour INTEGER NOT NULL,
  minute INTEGER NOT NULL,
  weekdays_json TEXT,
  window_start_hour INTEGER,
  window_end_hour INTEGER,
  interval_hours INTEGER,
  notification_ids_json TEXT
);
`;

export async function runMigrations(db: SqlDriver): Promise<number> {
  const versionRow = await db.getFirst<{ user_version: number }>('PRAGMA user_version');
  let currentVersion = versionRow?.user_version ?? 0;

  if (currentVersion < 1) {
    await db.withTransaction(async () => {
      await db.exec(MIGRATION_V1);
      await db.exec('PRAGMA user_version = 1;');
    });
    currentVersion = 1;
  }

  return currentVersion;
}

export async function resetAllUserData(db: SqlDriver): Promise<void> {
  await db.withTransaction(async () => {
    await db.exec(`
      DELETE FROM workout_sets;
      DELETE FROM workout_sessions;
      DELETE FROM personal_records;
      DELETE FROM meal_logs;
      DELETE FROM custom_diet_items;
      DELETE FROM water_intake;
      DELETE FROM weight_logs;
      DELETE FROM reminders_config;
      DELETE FROM user_profile;
    `);
  });
}
