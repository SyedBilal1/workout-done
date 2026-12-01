import { Platform } from 'react-native';
import * as SQLite from 'expo-sqlite';
import type { SqlBindValue, SqlDriver, SqlRunResult } from './driver';

export const DATABASE_NAME = 'workout_done.db';

export async function openExpoSqlDriver(dbName = DATABASE_NAME): Promise<SqlDriver> {
  let db: SQLite.SQLiteDatabase;
  try {
    db = await SQLite.openDatabaseAsync(dbName);
    if (Platform.OS !== 'web') {
      await db.execAsync('PRAGMA journal_mode = WAL;');
    }
    await db.execAsync('PRAGMA foreign_keys = ON;');
  } catch (err) {
    if (Platform.OS === 'web') {
      db = await SQLite.openDatabaseAsync(':memory:');
      await db.execAsync('PRAGMA foreign_keys = ON;');
    } else {
      throw err;
    }
  }

  return {
    async exec(sql: string): Promise<void> {
      await db.execAsync(sql);
    },
    async run(sql: string, params: SqlBindValue[] = []): Promise<SqlRunResult> {
      const res = await db.runAsync(sql, params);
      return { lastInsertRowId: res.lastInsertRowId, changes: res.changes };
    },
    async getFirst<T>(sql: string, params: SqlBindValue[] = []): Promise<T | null> {
      return db.getFirstAsync<T>(sql, params);
    },
    async getAll<T>(sql: string, params: SqlBindValue[] = []): Promise<T[]> {
      return db.getAllAsync<T>(sql, params);
    },
    async withTransaction<T>(fn: () => Promise<T>): Promise<T> {
      let out!: T;
      await db.withTransactionAsync(async () => {
        out = await fn();
      });
      return out;
    },
  };
}
