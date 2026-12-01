export type SqlBindValue = string | number | null;

export interface SqlRunResult {
  lastInsertRowId: number;
  changes: number;
}

export interface SqlDriver {
  exec(sql: string): Promise<void>;
  run(sql: string, params?: SqlBindValue[]): Promise<SqlRunResult>;
  getFirst<T>(sql: string, params?: SqlBindValue[]): Promise<T | null>;
  getAll<T>(sql: string, params?: SqlBindValue[]): Promise<T[]>;
  withTransaction<T>(fn: () => Promise<T>): Promise<T>;
}
