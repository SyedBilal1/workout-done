import initSqlJs, { type Database } from 'sql.js';
import type { SqlBindValue, SqlDriver, SqlRunResult } from '@/database/driver';
import { LATEST_DB_VERSION, resetAllUserData, runMigrations } from '@/database/migrations';
import {
  hydrationRepo,
  nutritionRepo,
  profileRepo,
  remindersRepo,
  weightRepo,
  workoutRepo,
} from '@/database/repositories';

function createSqlJsDriver(db: Database): SqlDriver {
  return {
    async exec(sql: string): Promise<void> {
      db.run(sql);
    },
    async run(sql: string, params: SqlBindValue[] = []): Promise<SqlRunResult> {
      db.run(sql, params);
      const rowIdRes = db.exec('SELECT last_insert_rowid() AS id');
      const lastInsertRowId = Number(rowIdRes[0]?.values[0]?.[0] ?? 0);
      return { lastInsertRowId, changes: db.getRowsModified() };
    },
    async getFirst<T>(sql: string, params: SqlBindValue[] = []): Promise<T | null> {
      const stmt = db.prepare(sql);
      try {
        stmt.bind(params);
        if (!stmt.step()) return null;
        return stmt.getAsObject() as T;
      } finally {
        stmt.free();
      }
    },
    async getAll<T>(sql: string, params: SqlBindValue[] = []): Promise<T[]> {
      const stmt = db.prepare(sql);
      const out: T[] = [];
      try {
        stmt.bind(params);
        while (stmt.step()) {
          out.push(stmt.getAsObject() as T);
        }
        return out;
      } finally {
        stmt.free();
      }
    },
    async withTransaction<T>(fn: () => Promise<T>): Promise<T> {
      db.run('BEGIN TRANSACTION;');
      try {
        const res = await fn();
        db.run('COMMIT;');
        return res;
      } catch (e) {
        db.run('ROLLBACK;');
        throw e;
      }
    },
  };
}

describe('SQLite Schema Migrations & Offline Repositories', () => {
  let rawDb: Database;
  let driver: SqlDriver;

  beforeEach(async () => {
    const SQL = await initSqlJs();
    rawDb = new SQL.Database();
    driver = createSqlJsDriver(rawDb);
    const v = await runMigrations(driver);
    expect(v).toBe(LATEST_DB_VERSION);
  });

  afterEach(() => {
    rawDb.close();
  });

  test('migrations are idempotent and persist profile, weights, workouts, PRs, meals, hydration & reminders', async () => {
    // Idempotent second run
    expect(await runMigrations(driver)).toBe(LATEST_DB_VERSION);

    await profileRepo.upsert(
      driver,
      {
        name: 'Bilal',
        gender: 'male',
        age: 31,
        heightCm: 178,
        weightKg: 86,
        startWeightKg: 86,
        targetWeightKg: 76,
        activityLevel: 'moderate',
        goal: 'recomp',
        preferredCuisine: 'south_asian',
      },
      '2026-11-30',
    );

    const prof = await profileRepo.get(driver);
    expect(prof?.name).toBe('Bilal');
    expect(prof?.preferredCuisine).toBe('south_asian');

    const weights = await weightRepo.list(driver);
    expect(weights).toHaveLength(1);
    expect(weights[0]!.weightKg).toBe(86);

    const sessionId = await workoutRepo.startSession(driver, 'Chest Day', 'Chest');
    const firstSet = await workoutRepo.logSet(driver, {
      sessionId,
      exerciseId: 'barbell-bench-press',
      setNumber: 1,
      weightKg: 80,
      reps: 8,
    });
    expect(firstSet.brokenPRs.length).toBeGreaterThanOrEqual(3);

    const secondSet = await workoutRepo.logSet(driver, {
      sessionId,
      exerciseId: 'barbell-bench-press',
      setNumber: 2,
      weightKg: 85,
      reps: 8,
    });
    expect(secondSet.brokenPRs.some((p) => p.recordType === 'heaviest_weight')).toBe(true);
    await workoutRepo.finishSession(driver, sessionId);

    await nutritionRepo.logFood(driver, '2026-11-30', 'lunch', 'chicken-breast', 180);
    const meals = await nutritionRepo.listForDate(driver, '2026-11-30');
    expect(meals).toHaveLength(1);
    expect(meals[0]!.grams).toBe(180);

    await hydrationRepo.setForDate(driver, '2026-11-30', 1750);
    expect(await hydrationRepo.getForDate(driver, '2026-11-30')).toBe(1750);

    const reminders = await remindersRepo.getAll(driver);
    expect(reminders.length).toBeGreaterThanOrEqual(6);

    await resetAllUserData(driver);
    expect(await profileRepo.get(driver)).toBeNull();
  });
});
