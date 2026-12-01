import React, { useEffect, useState } from 'react';
import { Alert, Linking, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@/navigation/types';
import { useAppTheme } from '@/theme/ThemeProvider';
import type { ThemeMode } from '@/theme/tokens';
import { useSqlDriver } from '@/database/DatabaseProvider';
import { useAppDataStore } from '@/state/appDataStore';
import { useSettingsStore } from '@/state/settingsStore';
import {
  getNotificationPermissionState,
  requestNotificationPermission,
  syncScheduledReminders,
} from '@/utils/notifications';
import type { ReminderConfig } from '@/utils/reminderPlanner';
import { formatHeight, formatWeight, type UnitSystem } from '@/utils/units';
import { RADII, TYPOGRAPHY } from '@/theme/tokens';
import { ScreenContainer } from '@/components/ScreenContainer';
import {
  Badge,
  GlassPanel,
  NeumorphicButton,
  NeumorphicCard,
  NeumorphicInset,
  SegmentedControl,
} from '@/components/NeumorphicUI';
import { WaterGlassTracker } from '@/components/WaterGlassTracker';
import { hapticLight, hapticSelection, hapticSuccess } from '@/utils/feedback';

const WEEKDAY_CHIPS = [
  { day: 2, label: 'M' },
  { day: 3, label: 'T' },
  { day: 4, label: 'W' },
  { day: 5, label: 'T' },
  { day: 6, label: 'F' },
  { day: 7, label: 'S' },
  { day: 1, label: 'S' },
];

export function ProfileScreen(): React.JSX.Element {
  const { theme, mode, setMode } = useAppTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const db = useSqlDriver();

  const profile = useAppDataStore((s) => s.profile);
  const biometrics = useAppDataStore((s) => s.biometrics);
  const todayWaterMl = useAppDataStore((s) => s.todayWaterMl);
  const addWaterMl = useAppDataStore((s) => s.addWaterMl);
  const reminders = useAppDataStore((s) => s.reminders);
  const updateReminder = useAppDataStore((s) => s.updateReminder);
  const wipeEverything = useAppDataStore((s) => s.wipeEverything);

  const units = useSettingsStore((s) => s.units);
  const setUnits = useSettingsStore((s) => s.setUnits);
  const soundEnabled = useSettingsStore((s) => s.soundEnabled);
  const setSoundEnabled = useSettingsStore((s) => s.setSoundEnabled);
  const hapticsEnabled = useSettingsStore((s) => s.hapticsEnabled);
  const setHapticsEnabled = useSettingsStore((s) => s.setHapticsEnabled);

  const [permGranted, setPermGranted] = useState<boolean>(false);
  const [scheduledCount, setScheduledCount] = useState<number>(0);

  useEffect(() => {
    void getNotificationPermissionState().then((s) => setPermGranted(s.granted));
  }, []);

  const handleEnableNotifications = async (): Promise<void> => {
    const ok = await requestNotificationPermission();
    setPermGranted(ok);
    if (ok) {
      const count = await syncScheduledReminders(reminders);
      setScheduledCount(count);
      await hapticSuccess();
    } else {
      Alert.alert(
        'Notifications Disabled',
        'Enable notifications in your device system settings to receive local workout, protein, and hydration reminders.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Open Settings', onPress: () => void Linking.openSettings() },
        ],
      );
    }
  };

  const adjustTime = async (r: ReminderConfig, deltaMinutes: number): Promise<void> => {
    void hapticSelection();
    const total = (r.hour * 60 + r.minute + deltaMinutes + 1440) % 1440;
    const nextHour = Math.floor(total / 60);
    const nextMin = total % 60;
    const count = await updateReminder(db, { ...r, hour: nextHour, minute: nextMin });
    setScheduledCount(count);
  };

  const toggleWeekday = async (r: ReminderConfig, day: number): Promise<void> => {
    void hapticSelection();
    const current = r.weekdays ?? [2, 4, 6];
    const next = current.includes(day)
      ? current.length > 1
        ? current.filter((d) => d !== day)
        : current
      : [...current, day];
    const count = await updateReminder(db, { ...r, weekdays: next });
    setScheduledCount(count);
  };

  return (
    <ScreenContainer>
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Text style={[TYPOGRAPHY.caption, { color: theme.accent }]}>
            LOCAL PRIVACY • SMART ROUTINE ALERTS
          </Text>
          <Text style={[TYPOGRAPHY.h1, { color: theme.textPrimary }]}>
            Profile & Alerts
          </Text>
        </View>
        <NeumorphicButton
          label="Edit Profile"
          compact
          onPress={() => navigation.navigate('EditProfile')}
        />
      </View>

      {profile && biometrics ? (
        <GlassPanel>
          <View style={styles.headerRow}>
            <Text style={[TYPOGRAPHY.h2, { color: theme.textPrimary }]}>{profile.name}</Text>
            <Badge label={`BMI ${biometrics.bmi.toFixed(1)} (${biometrics.bmiZoneLabel})`} tone="emerald" />
          </View>
          <Text style={[TYPOGRAPHY.caption, { color: theme.textSecondary, marginTop: 4 }]}>
            {profile.gender.toUpperCase()} • {profile.age} yrs • {formatHeight(profile.heightCm, units)} •{' '}
            {formatWeight(profile.weightKg, units)} → Goal {formatWeight(profile.targetWeightKg, units)}
          </Text>
          <Text style={[TYPOGRAPHY.caption, { color: theme.cyan, marginTop: 2 }]}>
            Daily Targets: {biometrics.dailyCalorieTarget} kcal • {biometrics.proteinGrams}g Protein •{' '}
            {biometrics.waterTargetMl} ml Water
          </Text>
        </GlassPanel>
      ) : null}

      {/* Hydration Glass Counter */}
      <NeumorphicCard>
        <Text style={[TYPOGRAPHY.h3, { color: theme.textPrimary, marginBottom: 8 }]}>
          Hydration Glass Counter
        </Text>
        <WaterGlassTracker
          currentMl={todayWaterMl}
          targetMl={biometrics?.waterTargetMl ?? 2800}
          onAddMl={(delta) => {
            void hapticLight();
            void addWaterMl(db, delta);
          }}
        />
      </NeumorphicCard>

      {/* Theme, Units, Haptics & Audio */}
      <NeumorphicCard>
        <Text style={[TYPOGRAPHY.h3, { color: theme.textPrimary, marginBottom: 10 }]}>
          Appearance & Sensory Preferences
        </Text>

        <Text style={[TYPOGRAPHY.caption, { color: theme.textSecondary, marginBottom: 6 }]}>
          Visual Theme
        </Text>
        <SegmentedControl<ThemeMode>
          options={[
            { value: 'dark', label: 'Dark Neumorphic' },
            { value: 'light', label: 'Light Neumorphic' },
          ]}
          value={mode}
          onChange={setMode}
        />

        <Text style={[TYPOGRAPHY.caption, { color: theme.textSecondary, marginTop: 12, marginBottom: 6 }]}>
          Units
        </Text>
        <SegmentedControl<UnitSystem>
          options={[
            { value: 'metric', label: 'Metric (kg / cm)' },
            { value: 'imperial', label: 'Imperial (lb / ft-in)' },
          ]}
          value={units}
          onChange={setUnits}
        />

        <View style={[styles.switchRow, { marginTop: 12 }]}>
          <Text style={[TYPOGRAPHY.body, { color: theme.textPrimary }]}>
            Tactile Haptics (Sets, Timers, PRs)
          </Text>
          <Switch
            value={hapticsEnabled}
            onValueChange={setHapticsEnabled}
            trackColor={{ false: theme.inset, true: theme.accent }}
          />
        </View>
        <View style={styles.switchRow}>
          <Text style={[TYPOGRAPHY.body, { color: theme.textPrimary }]}>
            Interval Timer Audio Chimes
          </Text>
          <Switch
            value={soundEnabled}
            onValueChange={setSoundEnabled}
            trackColor={{ false: theme.inset, true: theme.accent }}
          />
        </View>
      </NeumorphicCard>

      {/* Smart Local Routine Notifications */}
      <NeumorphicCard>
        <View style={styles.headerRow}>
          <Text style={[TYPOGRAPHY.h3, { color: theme.textPrimary, flex: 1 }]}>
            Smart Routine Alerts
          </Text>
          <Badge
            label={permGranted ? `Active (${scheduledCount || 'Synced'})` : 'Permission Needed'}
            tone={permGranted ? 'emerald' : 'amber'}
          />
        </View>

        {!permGranted ? (
          <NeumorphicButton
            label="Grant Local Notification Permission"
            variant="cyan"
            onPress={() => {
              void handleEnableNotifications();
            }}
            style={{ marginVertical: 10 }}
          />
        ) : null}

        <View style={{ gap: 10, marginTop: 8 }}>
          {reminders.map((r) => {
            const timeLabel = `${String(r.hour).padStart(2, '0')}:${String(r.minute).padStart(2, '0')}`;
            return (
              <NeumorphicInset key={r.id} style={{ gap: 8 }}>
                <View style={styles.headerRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={[TYPOGRAPHY.body, { color: theme.textPrimary, fontWeight: '700' }]}>
                      {r.label}
                    </Text>
                    <Text style={[TYPOGRAPHY.micro, { color: theme.cyan }]}>
                      {r.kind === 'hydration'
                        ? `Every ${r.intervalHours ?? 2}h (${r.windowStartHour ?? 9}:00–${r.windowEndHour ?? 20}:00)`
                        : `Scheduled at ${timeLabel}`}
                    </Text>
                  </View>
                  <Switch
                    value={r.enabled}
                    onValueChange={async (val) => {
                      if (val && !permGranted) {
                        await handleEnableNotifications();
                      }
                      const count = await updateReminder(db, { ...r, enabled: val });
                      setScheduledCount(count);
                    }}
                    trackColor={{ false: theme.card, true: theme.accent }}
                  />
                </View>

                {r.kind !== 'hydration' ? (
                  <View style={styles.timeAdjustRow}>
                    <Pressable
                      onPress={() => void adjustTime(r, -30)}
                      style={[styles.smallBtn, { backgroundColor: theme.card, borderColor: theme.divider }]}
                    >
                      <Text style={[TYPOGRAPHY.caption, { color: theme.textSecondary }]}>−30m</Text>
                    </Pressable>
                    <Text style={[TYPOGRAPHY.h3, { color: theme.textPrimary }]}>{timeLabel}</Text>
                    <Pressable
                      onPress={() => void adjustTime(r, 30)}
                      style={[styles.smallBtn, { backgroundColor: theme.card, borderColor: theme.divider }]}
                    >
                      <Text style={[TYPOGRAPHY.caption, { color: theme.textSecondary }]}>+30m</Text>
                    </Pressable>
                  </View>
                ) : null}

                {r.kind === 'workout' ? (
                  <View style={styles.daysRow}>
                    {WEEKDAY_CHIPS.map((w) => {
                      const active = (r.weekdays ?? [2, 4, 6]).includes(w.day);
                      return (
                        <Pressable
                          key={w.day}
                          onPress={() => void toggleWeekday(r, w.day)}
                          style={[
                            styles.dayCircle,
                            {
                              backgroundColor: active ? theme.accent : theme.card,
                              borderColor: active ? theme.accent : theme.divider,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              TYPOGRAPHY.micro,
                              { color: active ? '#04130E' : theme.textSecondary },
                            ]}
                          >
                            {w.label}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                ) : null}
              </NeumorphicInset>
            );
          })}
        </View>
      </NeumorphicCard>

      {/* Privacy, Health Disclaimer & Reset */}
      <NeumorphicCard>
        <Text style={[TYPOGRAPHY.h3, { color: theme.textPrimary, marginBottom: 6 }]}>
          On-Device Privacy & Data Control
        </Text>
        <Text style={[TYPOGRAPHY.caption, { color: theme.textSecondary }]}>
          100% Offline-First Storage: Your body measurements, workouts, personal records, and meal logs are stored exclusively in local SQLite on your device. Zero health data is transmitted to external servers or analytics trackers.
        </Text>
        <Text style={[TYPOGRAPHY.micro, { color: theme.textMuted, marginTop: 6 }]}>
          Medical Disclaimer: Calculations use peer-reviewed equations (Mifflin-St Jeor, Boer, NIH ODS RDAs). Consult a licensed physician or registered dietitian before starting intensive training or dietary changes, especially if pregnant, nursing, or managing a medical condition.
        </Text>

        <NeumorphicButton
          label="Reset All Local App Data"
          variant="danger"
          onPress={() => {
            Alert.alert(
              'Reset All Data?',
              'This permanently deletes your local profile, weight history, PRs, and meal logs from SQLite.',
              [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Delete Everything',
                  style: 'destructive',
                  onPress: () => {
                    void wipeEverything(db);
                  },
                },
              ],
            );
          }}
          style={{ marginTop: 14 }}
        />
      </NeumorphicCard>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  timeAdjustRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  smallBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: RADII.sm,
    borderWidth: 1,
  },
  daysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dayCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
