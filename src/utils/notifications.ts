import { Platform } from 'react-native';
import {
  AndroidImportance,
  IosAuthorizationStatus,
  SchedulableTriggerInputTypes,
  cancelAllScheduledNotificationsAsync,
  cancelScheduledNotificationAsync,
  getPermissionsAsync,
  requestPermissionsAsync,
  scheduleNotificationAsync,
  setNotificationChannelAsync,
  setNotificationHandler,
  type NotificationTriggerInput,
} from 'expo-notifications';
import { buildNotificationPlan, type ReminderConfig } from './reminderPlanner';

let handlerConfigured = false;

export function configureForegroundNotificationHandler(): void {
  if (Platform.OS === 'web' || handlerConfigured) return;
  handlerConfigured = true;
  try {
    setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });
  } catch {
    // Ignore if notifications native module is not ready during cold start
  }
}

export async function ensureNotificationChannels(): Promise<void> {
  if (Platform.OS !== 'android') return;

  await setNotificationChannelAsync('workouts', {
    name: 'Workout Sessions',
    description: 'Scheduled strength & HIIT session alerts',
    importance: AndroidImportance.HIGH,
    lightColor: '#10B981',
    vibrationPattern: [0, 220, 120, 220],
    sound: 'timer_complete.wav',
  });

  await setNotificationChannelAsync('meals', {
    name: 'Meals & Protein Windows',
    description: 'Daily protein synthesis & whole-food meal reminders',
    importance: AndroidImportance.DEFAULT,
    lightColor: '#10B981',
  });

  await setNotificationChannelAsync('hydration', {
    name: 'Water Hydration',
    description: 'Daytime hydration glass reminders',
    importance: AndroidImportance.DEFAULT,
    lightColor: '#06B6D4',
  });

  await setNotificationChannelAsync('supplements', {
    name: 'Vitamins & Micronutrients',
    description: 'Daily vitamin & mineral intake reminders',
    importance: AndroidImportance.DEFAULT,
    lightColor: '#F59E0B',
  });

  await setNotificationChannelAsync('timer', {
    name: 'Rest & Interval Timer',
    description: 'Alerts when background rest or HIIT timer completes',
    importance: AndroidImportance.HIGH,
    lightColor: '#EF4444',
    vibrationPattern: [0, 300, 150, 300],
    sound: 'timer_complete.wav',
  });
}

export async function getNotificationPermissionState(): Promise<{
  granted: boolean;
  canAskAgain: boolean;
}> {
  if (Platform.OS === 'web') {
    return { granted: false, canAskAgain: false };
  }
  const settings = await getPermissionsAsync();
  const iosProvisional =
    settings.ios?.status === IosAuthorizationStatus.PROVISIONAL ||
    settings.ios?.status === IosAuthorizationStatus.AUTHORIZED;
  return {
    granted: Boolean(settings.granted || iosProvisional),
    canAskAgain: settings.canAskAgain,
  };
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  await ensureNotificationChannels().catch(() => undefined);
  const current = await getNotificationPermissionState();
  if (current.granted) return true;

  const res = await requestPermissionsAsync({
    ios: {
      allowAlert: true,
      allowSound: true,
      allowBadge: false,
    },
  });
  const iosOk =
    res.ios?.status === IosAuthorizationStatus.PROVISIONAL ||
    res.ios?.status === IosAuthorizationStatus.AUTHORIZED;
  return Boolean(res.granted || iosOk);
}

export async function syncScheduledReminders(reminders: ReminderConfig[]): Promise<number> {
  await ensureNotificationChannels();
  const perm = await getNotificationPermissionState();
  if (!perm.granted) return 0;

  await cancelAllScheduledNotificationsAsync();
  const plan = buildNotificationPlan(reminders);

  let scheduledCount = 0;
  for (const item of plan) {
    const trigger: NotificationTriggerInput =
      item.trigger.kind === 'weekly'
        ? {
            type: SchedulableTriggerInputTypes.WEEKLY,
            weekday: item.trigger.weekday,
            hour: item.trigger.hour,
            minute: item.trigger.minute,
            channelId: item.channelId,
          }
        : {
            type: SchedulableTriggerInputTypes.DAILY,
            hour: item.trigger.hour,
            minute: item.trigger.minute,
            channelId: item.channelId,
          };

    await scheduleNotificationAsync({
      content: {
        title: item.title,
        body: item.body,
        sound: item.channelId === 'workouts' ? 'timer_complete.wav' : 'default',
        color: '#10B981',
        data: { tab: item.deepLinkTab, reminderId: item.reminderId },
      },
      trigger,
    });
    scheduledCount += 1;
  }

  return scheduledCount;
}

export async function scheduleBackgroundTimerFinishNotification(
  secondsFromNow: number,
  label: string,
): Promise<string | null> {
  if (secondsFromNow < 2) return null;
  const perm = await getNotificationPermissionState();
  if (!perm.granted) return null;
  await ensureNotificationChannels();

  return scheduleNotificationAsync({
    content: {
      title: 'Timer Complete — Next Set Ready',
      body: label,
      sound: 'timer_complete.wav',
      color: '#EF4444',
      data: { tab: 'Workouts' },
    },
    trigger: {
      type: SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: Math.max(2, Math.round(secondsFromNow)),
      channelId: 'timer',
    },
  });
}

export async function cancelScheduledNotificationSafe(id: string | null): Promise<void> {
  if (!id || Platform.OS === 'web') return;
  await cancelScheduledNotificationAsync(id).catch(() => undefined);
}
