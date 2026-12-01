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
  const hydrateAll = useAppDataStore((s) => s.hydrateAll);

  useEffect(() => {
    let mounted = true;
    configureForegroundNotificationHandler();

    (async () => {
      const drv = await openExpoSqlDriver();
      await runMigrations(drv);
      await hydrateAll(drv);
      await ensureNotificationChannels().catch(() => undefined);
      const reminders = useAppDataStore.getState().reminders;
      await syncScheduledReminders(reminders).catch(() => undefined);
      if (mounted) {
        setDriver(drv);
        onReady?.();
      }
    })();

    return () => {
      mounted = false;
    };
  }, [hydrateAll, onReady]);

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
