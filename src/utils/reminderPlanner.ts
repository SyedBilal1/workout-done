export type ReminderKind = 'workout' | 'meal' | 'hydration' | 'supplement';

export interface ReminderConfig {
  id: string;
  kind: ReminderKind;
  label: string;
  enabled: boolean;
  hour: number; // 0..23
  minute: number; // 0..59
  // ISO weekdays 1=Sunday .. 7=Saturday (matches expo-notifications WeeklyTriggerInput)
  weekdays?: number[];
  // For hydration window: hourly from startHour..endHour inclusive
  windowStartHour?: number;
  windowEndHour?: number;
  intervalHours?: number;
}

export interface PlannedNotification {
  reminderId: string;
  channelId: 'workouts' | 'meals' | 'hydration' | 'supplements';
  title: string;
  body: string;
  deepLinkTab: 'Dashboard' | 'Workouts' | 'Diet' | 'Profile';
  trigger:
    | { kind: 'daily'; hour: number; minute: number }
    | { kind: 'weekly'; weekday: number; hour: number; minute: number };
}

export const IOS_MAX_PENDING_NOTIFICATIONS = 60; // Safe margin below Apple's hard 64 cap

export const DEFAULT_REMINDERS: ReminderConfig[] = [
  {
    id: 'workout-main',
    kind: 'workout',
    label: 'Scheduled Workout Session',
    enabled: true,
    hour: 18,
    minute: 0,
    weekdays: [2, 4, 6], // Mon, Wed, Fri
  },
  {
    id: 'meal-breakfast',
    kind: 'meal',
    label: 'Breakfast & First Protein Bolus',
    enabled: true,
    hour: 8,
    minute: 0,
  },
  {
    id: 'meal-lunch',
    kind: 'meal',
    label: 'Lunch Whole-Food Macro Window',
    enabled: true,
    hour: 13,
    minute: 0,
  },
  {
    id: 'meal-postworkout',
    kind: 'meal',
    label: 'Post-Workout MPS Protein Window',
    enabled: false,
    hour: 19,
    minute: 30,
  },
  {
    id: 'meal-dinner',
    kind: 'meal',
    label: 'Dinner Recovery Meal',
    enabled: true,
    hour: 20,
    minute: 30,
  },
  {
    id: 'hydration-window',
    kind: 'hydration',
    label: 'Water Hydration Window',
    enabled: true,
    hour: 9,
    minute: 0,
    windowStartHour: 9,
    windowEndHour: 20,
    intervalHours: 2,
  },
  {
    id: 'supplement-daily',
    kind: 'supplement',
    label: 'Daily Vitamin D3 / Micronutrient Check',
    enabled: true,
    hour: 9,
    minute: 30,
  },
];

export function buildNotificationPlan(reminders: ReminderConfig[]): PlannedNotification[] {
  const planned: PlannedNotification[] = [];

  for (const r of reminders) {
    if (!r.enabled) continue;
    const hour = Math.min(23, Math.max(0, Math.floor(r.hour)));
    const minute = Math.min(59, Math.max(0, Math.floor(r.minute)));

    if (r.kind === 'workout') {
      const days = r.weekdays && r.weekdays.length > 0 ? r.weekdays : [2, 4, 6];
      for (const wd of days) {
        if (wd < 1 || wd > 7) continue;
        planned.push({
          reminderId: r.id,
          channelId: 'workouts',
          title: 'Time to Train — WorkOut Done',
          body: `${r.label}: warm up joints, track progressive overload, and chase a new PR.`,
          deepLinkTab: 'Workouts',
          trigger: { kind: 'weekly', weekday: wd, hour, minute },
        });
      }
    } else if (r.kind === 'hydration') {
      const start = Math.min(22, Math.max(5, r.windowStartHour ?? 9));
      const end = Math.min(23, Math.max(start, r.windowEndHour ?? 20));
      const step = Math.max(1, r.intervalHours ?? 1);
      for (let h = start; h <= end; h += step) {
        planned.push({
          reminderId: r.id,
          channelId: 'hydration',
          title: 'Hydration Check — 250 ml Glass',
          body: 'Drink a glass of water to keep cellular hydration and workout output optimal.',
          deepLinkTab: 'Profile',
          trigger: { kind: 'daily', hour: h, minute },
        });
      }
    } else if (r.kind === 'meal') {
      planned.push({
        reminderId: r.id,
        channelId: 'meals',
        title: r.label,
        body: 'Hit your protein & micronutrient target to fuel muscle protein synthesis.',
        deepLinkTab: 'Diet',
        trigger: { kind: 'daily', hour, minute },
      });
    } else {
      planned.push({
        reminderId: r.id,
        channelId: 'supplements',
        title: r.label,
        body: 'Log your vitamins & minerals with a fat-containing meal for optimal absorption.',
        deepLinkTab: 'Diet',
        trigger: { kind: 'daily', hour, minute },
      });
    }
  }

  return planned.slice(0, IOS_MAX_PENDING_NOTIFICATIONS);
}
