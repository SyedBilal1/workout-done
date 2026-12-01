import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@/navigation/types';
import { useAppTheme } from '@/theme/ThemeProvider';
import { useSqlDriver } from '@/database/DatabaseProvider';
import { useAppDataStore } from '@/state/appDataStore';
import { useSettingsStore } from '@/state/settingsStore';
import {
  ACTIVITY_LABELS,
  GOAL_LABELS,
  computeBiometrics,
  type ActivityLevel,
  type FitnessGoal,
  type Gender,
} from '@/utils/biometrics';
import {
  cmToFeetInches,
  displayWeightValue,
  feetInchesToCm,
  formatWeight,
  inputWeightToKg,
  type UnitSystem,
} from '@/utils/units';
import { requestNotificationPermission, syncScheduledReminders } from '@/utils/notifications';
import type { CuisineRegion } from '@/data/foods';
import { RADII, SPACING, TYPOGRAPHY } from '@/theme/tokens';
import { BmiArcGauge } from '@/components/BmiArcGauge';
import {
  Badge,
  NeumorphicButton,
  NeumorphicCard,
  NeumorphicInset,
  NumberStepper,
  SegmentedControl,
} from '@/components/NeumorphicUI';
import { ScreenContainer } from '@/components/ScreenContainer';
import { hapticSelection, hapticSuccess } from '@/utils/feedback';

export function ProfileSetupForm({
  mode,
  onCompleted,
}: {
  mode: 'onboarding' | 'edit';
  onCompleted: () => void;
}): React.JSX.Element {
  const { theme } = useAppTheme();
  const db = useSqlDriver();
  const existing = useAppDataStore((s) => s.profile);
  const saveProfile = useAppDataStore((s) => s.saveProfile);
  const reminders = useAppDataStore((s) => s.reminders);

  const units = useSettingsStore((s) => s.units);
  const setUnits = useSettingsStore((s) => s.setUnits);

  const [name, setName] = useState(existing?.name ?? '');
  const [gender, setGender] = useState<Gender>(existing?.gender ?? 'male');
  const [age, setAge] = useState<number>(existing?.age ?? 29);
  const [heightCm, setHeightCm] = useState<number>(existing?.heightCm ?? 176);
  const [weightKg, setWeightKg] = useState<number>(existing?.weightKg ?? 84);
  const [targetWeightKg, setTargetWeightKg] = useState<number>(existing?.targetWeightKg ?? 75);
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>(
    existing?.activityLevel ?? 'moderate',
  );
  const [goal, setGoal] = useState<FitnessGoal>(existing?.goal ?? 'recomp');
  const [cuisine, setCuisine] = useState<CuisineRegion>(existing?.preferredCuisine ?? 'global');
  const [enableAlerts, setEnableAlerts] = useState<boolean>(true);
  const [saving, setSaving] = useState(false);

  const ftIn = useMemo(() => cmToFeetInches(heightCm), [heightCm]);

  const preview = useMemo(
    () =>
      computeBiometrics({
        gender,
        age,
        heightCm,
        weightKg,
        targetWeightKg,
        activityLevel,
        goal,
      }),
    [gender, age, heightCm, weightKg, targetWeightKg, activityLevel, goal],
  );

  const handleSave = async (): Promise<void> => {
    if (saving) return;
    setSaving(true);
    try {
      await saveProfile(db, {
        name: name.trim() || 'Athlete',
        gender,
        age,
        heightCm: Math.round(heightCm * 10) / 10,
        weightKg: Math.round(weightKg * 10) / 10,
        startWeightKg: existing?.startWeightKg ?? Math.round(weightKg * 10) / 10,
        targetWeightKg: Math.round(targetWeightKg * 10) / 10,
        activityLevel,
        goal,
        preferredCuisine: cuisine,
      });

      if (mode === 'onboarding' && enableAlerts) {
        const granted = await requestNotificationPermission();
        if (granted) {
          await syncScheduledReminders(reminders);
        }
      }
      await hapticSuccess();
      onCompleted();
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScreenContainer padBottomForTabBar={false}>
      <View style={styles.headerBlock}>
        <Badge
          label={mode === 'onboarding' ? 'BIOMETRIC RECOMPOSITION SETUP' : 'EDIT ATHLETE PROFILE'}
          tone="emerald"
        />
        <Text style={[TYPOGRAPHY.hero, { color: theme.textPrimary, marginTop: 6 }]}>
          {mode === 'onboarding' ? 'WorkOut Done' : 'Update Biometrics'}
        </Text>
        <Text style={[TYPOGRAPHY.body, { color: theme.textSecondary }]}>
          Precision Mifflin-St Jeor metabolism, gender-matched anatomy, and auto-scaled whole-food nutrition.
        </Text>
      </View>

      <NeumorphicCard>
        <Text style={[TYPOGRAPHY.h3, { color: theme.textPrimary, marginBottom: 8 }]}>
          1. Athlete Identity & Units
        </Text>
        <NeumorphicInset style={styles.inputBox}>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Your Name (e.g., Alex)"
            placeholderTextColor={theme.textMuted}
            style={[TYPOGRAPHY.body, { color: theme.textPrimary }]}
            maxLength={32}
          />
        </NeumorphicInset>

        <View style={{ marginTop: 12 }}>
          <Text style={[TYPOGRAPHY.caption, { color: theme.textSecondary, marginBottom: 6 }]}>
            Measurement System
          </Text>
          <SegmentedControl<UnitSystem>
            options={[
              { value: 'metric', label: 'Metric (kg / cm)' },
              { value: 'imperial', label: 'Imperial (lb / ft-in)' },
            ]}
            value={units}
            onChange={setUnits}
          />
        </View>

        <View style={{ marginTop: 12 }}>
          <Text style={[TYPOGRAPHY.caption, { color: theme.textSecondary, marginBottom: 6 }]}>
            Biological Sex (drives BMR, RDA & Anatomical SVG Model)
          </Text>
          <SegmentedControl<Gender>
            options={[
              { value: 'male', label: 'Male Model' },
              { value: 'female', label: 'Female Model' },
            ]}
            value={gender}
            onChange={setGender}
          />
        </View>
      </NeumorphicCard>

      <NeumorphicCard>
        <Text style={[TYPOGRAPHY.h3, { color: theme.textPrimary, marginBottom: 10 }]}>
          2. Body Measurements
        </Text>
        <View style={styles.row}>
          <NumberStepper label="Age (yrs)" value={age} min={16} max={90} step={1} onChange={setAge} />
          {units === 'metric' ? (
            <NumberStepper
              label="Height (cm)"
              value={Math.round(heightCm)}
              min={130}
              max={225}
              step={1}
              onChange={setHeightCm}
            />
          ) : (
            <NumberStepper
              label="Height (ft)"
              value={ftIn.feet}
              min={4}
              max={7}
              step={1}
              onChange={(f) => setHeightCm(feetInchesToCm(f, ftIn.inches))}
            />
          )}
        </View>

        {units === 'imperial' ? (
          <View style={[styles.row, { marginTop: 10 }]}>
            <NumberStepper
              label="Height (in)"
              value={ftIn.inches}
              min={0}
              max={11}
              step={1}
              onChange={(inch) => setHeightCm(feetInchesToCm(ftIn.feet, inch))}
            />
          </View>
        ) : null}

        <View style={[styles.row, { marginTop: 10 }]}>
          <NumberStepper
            label={`Current (${units === 'imperial' ? 'lb' : 'kg'})`}
            value={displayWeightValue(weightKg, units)}
            min={units === 'imperial' ? 80 : 36}
            max={units === 'imperial' ? 520 : 240}
            step={units === 'imperial' ? 1 : 0.5}
            onChange={(v) => setWeightKg(inputWeightToKg(v, units))}
          />
          <NumberStepper
            label={`Target (${units === 'imperial' ? 'lb' : 'kg'})`}
            value={displayWeightValue(targetWeightKg, units)}
            min={units === 'imperial' ? 80 : 36}
            max={units === 'imperial' ? 500 : 230}
            step={units === 'imperial' ? 1 : 0.5}
            onChange={(v) => setTargetWeightKg(inputWeightToKg(v, units))}
          />
        </View>
        <Text style={[TYPOGRAPHY.caption, { color: theme.cyan, marginTop: 8 }]}>
          Healthy BMI Weight Window for your height:{' '}
          {formatWeight(preview.healthyWeightRangeKg.min, units)} –{' '}
          {formatWeight(preview.healthyWeightRangeKg.max, units)}
        </Text>
      </NeumorphicCard>

      <NeumorphicCard>
        <Text style={[TYPOGRAPHY.h3, { color: theme.textPrimary, marginBottom: 8 }]}>
          3. Activity Level
        </Text>
        <View style={styles.optionStack}>
          {(Object.keys(ACTIVITY_LABELS) as ActivityLevel[]).map((lvl) => {
            const sel = activityLevel === lvl;
            return (
              <Pressable
                key={lvl}
                onPress={() => {
                  void hapticSelection();
                  setActivityLevel(lvl);
                }}
                style={[
                  styles.choiceCard,
                  {
                    backgroundColor: sel ? theme.accentSoft : theme.inset,
                    borderColor: sel ? theme.accent : theme.divider,
                  },
                ]}
              >
                <Text style={[TYPOGRAPHY.body, { color: theme.textPrimary, fontWeight: '700' }]}>
                  {ACTIVITY_LABELS[lvl].title}
                </Text>
                <Text style={[TYPOGRAPHY.caption, { color: theme.textSecondary }]}>
                  {ACTIVITY_LABELS[lvl].subtitle}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </NeumorphicCard>

      <NeumorphicCard>
        <Text style={[TYPOGRAPHY.h3, { color: theme.textPrimary, marginBottom: 8 }]}>
          4. Primary Goal & Regional Meal Style
        </Text>
        <View style={styles.optionStack}>
          {(Object.keys(GOAL_LABELS) as FitnessGoal[]).map((g) => {
            const sel = goal === g;
            return (
              <Pressable
                key={g}
                onPress={() => {
                  void hapticSelection();
                  setGoal(g);
                }}
                style={[
                  styles.choiceCard,
                  {
                    backgroundColor: sel ? theme.accentSoft : theme.inset,
                    borderColor: sel ? theme.accent : theme.divider,
                  },
                ]}
              >
                <Text style={[TYPOGRAPHY.body, { color: theme.textPrimary, fontWeight: '700' }]}>
                  {GOAL_LABELS[g].title}
                </Text>
                <Text style={[TYPOGRAPHY.caption, { color: theme.textSecondary }]}>
                  {GOAL_LABELS[g].subtitle}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[TYPOGRAPHY.caption, { color: theme.textSecondary, marginTop: 12, marginBottom: 6 }]}>
          Preferred Whole-Food Meal Plan Style
        </Text>
        <View style={styles.cuisineWrap}>
          {(
            [
              { id: 'global', label: 'Global Balanced' },
              { id: 'mediterranean', label: 'Mediterranean' },
              { id: 'south_asian', label: 'South Asian' },
              { id: 'east_asian', label: 'East Asian' },
              { id: 'latin', label: 'Latin American' },
            ] as const
          ).map((c) => {
            const sel = cuisine === c.id;
            return (
              <Pressable
                key={c.id}
                onPress={() => {
                  void hapticSelection();
                  setCuisine(c.id);
                }}
                style={[
                  styles.cuisineChip,
                  {
                    backgroundColor: sel ? theme.cyanSoft : theme.inset,
                    borderColor: sel ? theme.cyan : theme.divider,
                  },
                ]}
              >
                <Text style={[TYPOGRAPHY.caption, { color: sel ? theme.cyan : theme.textSecondary }]}>
                  {c.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </NeumorphicCard>

      <NeumorphicCard>
        <Text style={[TYPOGRAPHY.h3, { color: theme.textPrimary, marginBottom: 6 }]}>
          Live Scientific Prescription Preview
        </Text>
        <BmiArcGauge bmi={preview.bmi} />
        <View style={styles.metricsGrid}>
          <NeumorphicInset style={styles.metricCell}>
            <Text style={[TYPOGRAPHY.micro, { color: theme.textMuted }]}>DAILY CALORIES</Text>
            <Text style={[TYPOGRAPHY.h2, { color: theme.accent }]}>
              {preview.dailyCalorieTarget} kcal
            </Text>
            <Text style={[TYPOGRAPHY.micro, { color: theme.textSecondary }]}>
              TDEE {preview.tdee} ({preview.calorieDeltaFromTdee >= 0 ? '+' : ''}
              {preview.calorieDeltaFromTdee})
            </Text>
          </NeumorphicInset>
          <NeumorphicInset style={styles.metricCell}>
            <Text style={[TYPOGRAPHY.micro, { color: theme.textMuted }]}>PROTEIN MPS</Text>
            <Text style={[TYPOGRAPHY.h2, { color: theme.primaryMuscle }]}>
              {preview.proteinGrams} g/day
            </Text>
            <Text style={[TYPOGRAPHY.micro, { color: theme.textSecondary }]}>
              {preview.proteinPerKgRef.toFixed(1)}g/kg lean-ref
            </Text>
          </NeumorphicInset>
        </View>
        <Text style={[TYPOGRAPHY.caption, { color: theme.textSecondary, marginTop: 10 }]}>
          {preview.calorieExplanation}
        </Text>

        {mode === 'onboarding' ? (
          <Pressable
            onPress={() => setEnableAlerts((e) => !e)}
            style={[styles.alertToggle, { borderColor: theme.divider }]}
          >
            <View
              style={[
                styles.checkbox,
                {
                  backgroundColor: enableAlerts ? theme.accent : theme.inset,
                  borderColor: theme.accent,
                },
              ]}
            />
            <Text style={[TYPOGRAPHY.caption, { color: theme.textSecondary, flex: 1 }]}>
              Enable local Workout, Meal Protein & Hydration smart reminders (no cloud account, 100% on-device).
            </Text>
          </Pressable>
        ) : null}

        <Text style={[TYPOGRAPHY.micro, { color: theme.textMuted, marginTop: 10 }]}>
          Wellness Notice: WorkOut Done provides evidence-based fitness and nutrition estimates for healthy adults and is not a substitute for personalized medical advice.
        </Text>

        <NeumorphicButton
          label={
            saving
              ? 'Saving Plan...'
              : mode === 'onboarding'
                ? 'Launch My Recomposition Plan'
                : 'Save Updated Profile'
          }
          onPress={() => {
            void handleSave();
          }}
          style={{ marginTop: 14 }}
        />
      </NeumorphicCard>
    </ScreenContainer>
  );
}

export function OnboardingScreen(
  _props: NativeStackScreenProps<RootStackParamList, 'Onboarding'>,
): React.JSX.Element {
  return <ProfileSetupForm mode="onboarding" onCompleted={() => undefined} />;
}

export function EditProfileScreen({
  navigation,
}: NativeStackScreenProps<RootStackParamList, 'EditProfile'>): React.JSX.Element {
  return <ProfileSetupForm mode="edit" onCompleted={() => navigation.goBack()} />;
}

const styles = StyleSheet.create({
  headerBlock: {
    gap: 4,
    paddingTop: SPACING.xs,
  },
  inputBox: {
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  optionStack: {
    gap: 8,
  },
  choiceCard: {
    padding: 12,
    borderRadius: RADII.md,
    borderWidth: 1,
    gap: 2,
  },
  cuisineWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  cuisineChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  metricsGrid: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  metricCell: {
    flex: 1,
    gap: 2,
  },
  alertToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
  },
});
