import React, { createContext, useContext, useEffect, useState } from 'react';
import type { SqlDriver } from './driver';
import { openExpoSqlDriver } from './expoDriver';
import { runMigrations } from './migrations';
import { useAppDataStore } from '@/state/appDataStore';
import {
  configureForegroundNotificationHandler,
  ensureNotificationChannels,
  syncScheduledReminders,
} from '@/utils/notifications';

const DbContext = createContext<SqlDriver | null>(null);

export function DatabaseProvider({
  children,
  onReady,
}: {
  children: React.ReactNode;
  onReady?: () => void;
}): React.JSX.Element | null {
  const [driver, setDriver] = useState<SqlDriver | null>(null);
  const [initError, setInitError] = useState<Error | null>(null);
  const hydrateAll = useAppDataStore((s) => s.hydrateAll);

  useEffect(() => {
    let mounted = true;
    configureForegroundNotificationHandler();

    (async () => {
      try {
        const drv = await openExpoSqlDriver();
        await runMigrations(drv);
        await hydrateAll(drv);
        if (mounted) setDriver(drv);
        // Notification setup must never block startup (e.g. Android 13 permission/channel errors).
        void (async () => {
          await ensureNotificationChannels();
          await syncScheduledReminders(useAppDataStore.getState().reminders);
        })().catch(() => undefined);
      } catch (err) {
        if (mounted) setInitError(err instanceof Error ? err : new Error(String(err)));
      } finally {
        if (mounted) onReady?.();
      }
    })();

    return () => {
      mounted = false;
    };
  }, [hydrateAll, onReady]);

  if (initError) throw initError;
  if (!driver) return null;

  return <DbContext.Provider value={driver}>{children}</DbContext.Provider>;
}

export function useSqlDriver(): SqlDriver {
  const ctx = useContext(DbContext);
  if (!ctx) {
    throw new Error('useSqlDriver must be called inside DatabaseProvider');
  }
  return ctx;
}
