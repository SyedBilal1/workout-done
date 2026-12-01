import React, { useMemo, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@/navigation/types';
import { useAppTheme } from '@/theme/ThemeProvider';
import { useSqlDriver } from '@/database/DatabaseProvider';
import { useAppDataStore } from '@/state/appDataStore';
import { useSettingsStore } from '@/state/settingsStore';
import { FOODS_BY_ID, sumNutrients } from '@/data/foods';
import {
  computeGoalProgressPct,
  computeLast7DaysVolume,
  computeNutritionAdherenceStreak,
  computeWeightMovingAverage,
  type DailyMacroSummary,
} from '@/utils/analytics';
import {
  displayWeightValue,
  formatWeight,
  inputWeightToKg,
  todayIsoDate,
} from '@/utils/units';
import { SEMANTIC_ACCENTS, TYPOGRAPHY } from '@/theme/tokens';
import { ScreenContainer } from '@/components/ScreenContainer';
import {
  Badge,
  GlassPanel,
  NeumorphicButton,
  NeumorphicCard,
  NeumorphicInset,
  NumberStepper,
  ProgressBar,
} from '@/components/NeumorphicUI';
import { AnimatedRing } from '@/components/AnimatedRing';
import { BmiArcGauge } from '@/components/BmiArcGauge';
import { WeeklyVolumeChart, WeightTrendChart } from '@/components/Charts';
import { WaterGlassTracker } from '@/components/WaterGlassTracker';
import { RecoveryHeatmap3D } from '@/components/three/RecoveryHeatmap3D';
import { computeGamificationSummary } from '@/utils/gamification';
import { hapticLight, hapticSuccess } from '@/utils/feedback';

export function DashboardScreen(): React.JSX.Element {
  const { theme, mode, toggleTheme } = useAppTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const db = useSqlDriver();

  const profile = useAppDataStore((s) => s.profile);
  const biometrics = useAppDataStore((s) => s.biometrics);
  const todayMeals = useAppDataStore((s) => s.todayMeals);
  const recentMeals = useAppDataStore((s) => s.recentMeals);
  const weightLogs = useAppDataStore((s) => s.weightLogs);
  const recentSets = useAppDataStore((s) => s.recentSets);
  const allPRs = useAppDataStore((s) => s.allPRs);
  const todayWaterMl = useAppDataStore((s) => s.todayWaterMl);
  const addWaterMl = useAppDataStore((s) => s.addWaterMl);
  const logWeight = useAppDataStore((s) => s.logWeight);

  const units = useSettingsStore((s) => s.units);

  const [weightModalOpen, setWeightModalOpen] = useState(false);
  const [weightInput, setWeightInput] = useState<number>(() =>
    displayWeightValue(profile?.weightKg ?? 75, units),
  );

  const todayTotals = useMemo(() => {
    const items = todayMeals
      .map((m) => {
        const food = FOODS_BY_ID[m.foodId];
        return food ? { food, grams: m.grams } : null;
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
    return sumNutrients(items);
  }, [todayMeals]);

  const adherenceStreak = useMemo(() => {
    if (!biometrics) return 0;
    const byDate = new Map<string, { food: NonNullable<(typeof FOODS_BY_ID)[string]>; grams: number }[]>();
    for (const row of recentMeals) {
      const food = FOODS_BY_ID[row.foodId];
      if (!food) continue;
      const arr = byDate.get(row.loggedOn) ?? [];
      arr.push({ food, grams: row.grams });
      byDate.set(row.loggedOn, arr);
    }
    const summaries: DailyMacroSummary[] = Array.from(byDate.entries()).map(([loggedOn, list]) => {
      const t = sumNutrients(list);
      return { loggedOn, calories: t.calories, proteinG: t.proteinG };
    });
    return computeNutritionAdherenceStreak(
      summaries,
      biometrics.dailyCalorieTarget,
      biometrics.proteinGrams,
      todayIsoDate(),
    );
  }, [recentMeals, biometrics]);

  const weightTrend = useMemo(() => computeWeightMovingAverage(weightLogs, 7), [weightLogs]);
  const volumeBars = useMemo(
    () => computeLast7DaysVolume(recentSets, todayIsoDate()),
    [recentSets],
  );
  const gamification = useMemo(
    () =>
      computeGamificationSummary({
        recentSets,
        allPRs,
        nutritionStreakDays: adherenceStreak,
        todayIso: todayIsoDate(),
      }),
    [recentSets, allPRs, adherenceStreak],
  );

  if (!profile || !biometrics) {
    return (
      <ScreenContainer>
        <Text style={[TYPOGRAPHY.h2, { color: theme.textPrimary }]}>Loading Athlete Profile...</Text>
      </ScreenContainer>
    );
  }

  const goalPct = computeGoalProgressPct(
    profile.startWeightKg,
    profile.weightKg,
    profile.targetWeightKg,
  );

  return (
    <ScreenContainer>
      <View style={styles.topHeader}>
        <View style={styles.flex}>
          <Text style={[TYPOGRAPHY.caption, { color: theme.accent }]}>
            OFFLINE RECOMPOSITION ENGINE
          </Text>
          <Text style={[TYPOGRAPHY.h1, { color: theme.textPrimary }]}>
            Ready, {profile.name}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Toggle dark and light theme"
          onPress={() => {
            void hapticLight();
            toggleTheme();
          }}
          style={[styles.themeChip, { backgroundColor: theme.card, borderColor: theme.divider }]}
        >
          <Text style={[TYPOGRAPHY.caption, { color: theme.textPrimary }]}>
            {mode === 'dark' ? '☀ Light' : '☾ Dark'}
          </Text>
        </Pressable>
      </View>

      {/* Daily Macro & Hydration Rings */}
      <NeumorphicCard>
        <View style={styles.cardTitleRow}>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={[TYPOGRAPHY.h3, { color: theme.textPrimary }]}>
              3D Biomechanics & AI Form Studio
            </Text>
            <Text style={[TYPOGRAPHY.caption, { color: theme.textSecondary }]}>
              130+ rigged 3D workouts • Skinned humanoids • Treadmill & Fit Massager
            </Text>
          </View>
        </View>
        <View style={[styles.cardTitleRow, { marginTop: 10 }]}>
          <NeumorphicButton
            label="Open 3D Studio"
            compact
            onPress={() => navigation.navigate('Exercise3DPlayer')}
            style={styles.flex}
          />
          <NeumorphicButton
            label="📷 Live AI Form Coach"
            variant="secondary"
            compact
            onPress={() => navigation.navigate('LiveFormCoach')}
            style={styles.flex}
          />
        </View>
      </NeumorphicCard>

      {/* Gamified XP, Athlete Level, Streak Freeze Shields & Milestone Badges */}
      <GlassPanel>
        <View style={styles.cardTitleRow}>
          <View style={{ flex: 1 }}>
            <Text style={[TYPOGRAPHY.micro, { color: theme.cyan }]}>
              LEVEL {gamification.level} • {gamification.totalXp} TOTAL XP
            </Text>
            <Text style={[TYPOGRAPHY.h3, { color: theme.textPrimary }]}>
              {gamification.levelTitle}
            </Text>
          </View>
          <Badge
            label={`🛡 ${gamification.streakFreezeShields} Streak Shields`}
            tone="cyan"
          />
        </View>
        <View style={{ marginVertical: 8 }}>
          <ProgressBar
            progress={gamification.currentLevelXp / gamification.nextLevelXp}
            color={theme.accent}
          />
          <Text style={[TYPOGRAPHY.micro, { color: theme.textSecondary, marginTop: 4 }]}>
            {gamification.currentLevelXp} / {gamification.nextLevelXp} XP to Level{' '}
            {gamification.level + 1} • Workout Streak: {gamification.workoutStreakDays}d •
            Nutrition Streak: {gamification.nutritionStreakDays}d
          </Text>
        </View>
        <View style={styles.badgesGrid}>
          {gamification.badges.map((b) => (
            <NeumorphicInset
              key={b.id}
              style={{
                flex: 1,
                minWidth: 135,
                borderColor: b.unlocked ? theme.accent : theme.divider,
                borderWidth: 1,
              }}
            >
              <Text style={[TYPOGRAPHY.caption, { color: theme.textPrimary, fontWeight: '800' }]}>
                {b.icon} {b.title}
              </Text>
              <Text style={[TYPOGRAPHY.micro, { color: b.unlocked ? theme.accent : theme.textMuted }]}>
                {b.unlocked ? '✓ UNLOCKED' : b.progressText}
              </Text>
            </NeumorphicInset>
          ))}
        </View>
      </GlassPanel>

      {/* 3D Muscle Recovery & Fatigue Heatmap + Smart Fresh Muscle Generator */}
      <NeumorphicCard>
        <RecoveryHeatmap3D
          recentSets={recentSets}
          gender={profile.gender}
          onStartFreshWorkout={(category, exerciseIds) => {
            navigation.navigate('WorkoutPlayer', { category, exerciseIds });
          }}
        />
      </NeumorphicCard>

      <NeumorphicCard>
        <View style={styles.cardTitleRow}>
          <Text style={[TYPOGRAPHY.h3, { color: theme.textPrimary }]}>Today’s Intake Rings</Text>
          <Badge label={`🔥 ${adherenceStreak}d Streak`} tone="amber" />
        </View>
        <View style={styles.ringsRow}>
          <AnimatedRing
            progress={todayTotals.calories / Math.max(1, biometrics.dailyCalorieTarget)}
            color={SEMANTIC_ACCENTS.emerald}
            valueText={`${todayTotals.calories}`}
            subLabel={`/ ${biometrics.dailyCalorieTarget}`}
            label="kcal"
          />
          <AnimatedRing
            progress={todayTotals.proteinG / Math.max(1, biometrics.proteinGrams)}
            color={SEMANTIC_ACCENTS.crimson}
            valueText={`${Math.round(todayTotals.proteinG)}g`}
            subLabel={`/ ${biometrics.proteinGrams}g`}
            label="Protein"
          />
          <AnimatedRing
            progress={todayWaterMl / Math.max(1, biometrics.waterTargetMl)}
            color={SEMANTIC_ACCENTS.cyan}
            valueText={`${(todayWaterMl / 1000).toFixed(1)}L`}
            subLabel={`/ ${(biometrics.waterTargetMl / 1000).toFixed(1)}L`}
            label="Water"
          />
        </View>
      </NeumorphicCard>

      {/* Actionable BMI & Recomp Guidance Card */}
      <GlassPanel>
        <View style={styles.bmiSplit}>
          <BmiArcGauge bmi={biometrics.bmi} compact />
          <View style={styles.bmiMetricsCol}>
            <Badge label={biometrics.bmiZoneLabel} tone="emerald" />
            <Text style={[TYPOGRAPHY.caption, { color: theme.textSecondary, marginTop: 4 }]}>
              Current: <Text style={{ color: theme.textPrimary, fontWeight: '800' }}>{formatWeight(profile.weightKg, units)}</Text>
            </Text>
            <Text style={[TYPOGRAPHY.caption, { color: theme.textSecondary }]}>
              Target: <Text style={{ color: theme.accent, fontWeight: '800' }}>{formatWeight(profile.targetWeightKg, units)}</Text>
            </Text>
            <Text style={[TYPOGRAPHY.caption, { color: theme.textSecondary }]}>
              Lean Mass: <Text style={{ color: theme.cyan, fontWeight: '700' }}>{formatWeight(biometrics.leanBodyMassKg, units)}</Text>
            </Text>
            <NeumorphicButton
              label="Log Today's Weight"
              variant="secondary"
              compact
              onPress={() => {
                setWeightInput(displayWeightValue(profile.weightKg, units));
                setWeightModalOpen(true);
              }}
              style={{ marginTop: 8 }}
            />
          </View>
        </View>

        <View style={[styles.divider, { backgroundColor: theme.divider }]} />
        <Text style={[TYPOGRAPHY.h3, { color: theme.accent }]}>{biometrics.headline}</Text>
        <Text style={[TYPOGRAPHY.caption, { color: theme.textSecondary, marginTop: 4 }]}>
          1. {biometrics.calorieExplanation}
        </Text>
        <Text style={[TYPOGRAPHY.caption, { color: theme.textSecondary, marginTop: 4 }]}>
          2. {biometrics.proteinExplanation}
        </Text>
        <Text style={[TYPOGRAPHY.caption, { color: theme.textSecondary, marginTop: 4 }]}>
          3. {biometrics.projectionExplanation}
        </Text>
      </GlassPanel>

      {/* Quick Hydration */}
      <NeumorphicCard>
        <Text style={[TYPOGRAPHY.h3, { color: theme.textPrimary, marginBottom: 8 }]}>
          Daily Hydration Counter
        </Text>
        <WaterGlassTracker
          currentMl={todayWaterMl}
          targetMl={biometrics.waterTargetMl}
          onAddMl={(delta) => {
            void hapticLight();
            void addWaterMl(db, delta);
          }}
        />
      </NeumorphicCard>

      {/* Weekly Workout Volume Chart */}
      <NeumorphicCard>
        <View style={styles.cardTitleRow}>
          <Text style={[TYPOGRAPHY.h3, { color: theme.textPrimary }]}>
            7-Day Training Volume
          </Text>
          <Badge label={`${allPRs.length} PRs`} tone="crimson" />
        </View>
        <WeeklyVolumeChart bars={volumeBars} />
        <NeumorphicButton
          label="Start Guided Workout Session"
          onPress={() =>
            navigation.navigate('WorkoutPlayer', { category: 'Chest' })
          }
          style={{ marginTop: 8 }}
        />
      </NeumorphicCard>

      {/* Weight Trend Line Chart */}
      <NeumorphicCard>
        <View style={styles.cardTitleRow}>
          <Text style={[TYPOGRAPHY.h3, { color: theme.textPrimary }]}>
            Weight & 7-Day Moving Average
          </Text>
          <Text style={[TYPOGRAPHY.caption, { color: theme.accent }]}>{goalPct}% to goal</Text>
        </View>
        <ProgressBar progress={goalPct / 100} color={theme.accent} />
        <View style={{ marginTop: 10 }}>
          <WeightTrendChart
            points={weightTrend}
            targetWeightKg={profile.targetWeightKg}
            units={units}
          />
        </View>
      </NeumorphicCard>

      {/* Action Milestones */}
      <NeumorphicCard>
        <Text style={[TYPOGRAPHY.h3, { color: theme.textPrimary, marginBottom: 8 }]}>
          Step-by-Step Recomposition Milestones
        </Text>
        <View style={{ gap: 8 }}>
          {biometrics.milestones.map((m) => (
            <NeumorphicInset key={m.order}>
              <View style={styles.cardTitleRow}>
                <Text style={[TYPOGRAPHY.body, { color: theme.textPrimary, fontWeight: '700', flex: 1 }]}>
                  {m.order}. {m.title}
                </Text>
                <Badge label={`~Wk ${m.estimatedWeek}`} tone="cyan" />
              </View>
              <Text style={[TYPOGRAPHY.caption, { color: theme.accent, marginTop: 2 }]}>
                Checkpoint Weight: {formatWeight(m.targetWeightKg, units)}
              </Text>
              <Text style={[TYPOGRAPHY.caption, { color: theme.textSecondary, marginTop: 2 }]}>
                {m.detail}
              </Text>
            </NeumorphicInset>
          ))}
        </View>
      </NeumorphicCard>

      {/* Weight Log Modal */}
      <Modal
        visible={weightModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setWeightModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <NeumorphicCard style={styles.modalCard}>
            <Text style={[TYPOGRAPHY.h2, { color: theme.textPrimary, marginBottom: 10 }]}>
              Log Today’s Weigh-In
            </Text>
            <NumberStepper
              label={`Body Weight (${units === 'imperial' ? 'lb' : 'kg'})`}
              value={weightInput}
              step={units === 'imperial' ? 0.5 : 0.2}
              min={units === 'imperial' ? 80 : 36}
              max={units === 'imperial' ? 520 : 240}
              onChange={setWeightInput}
            />
            <View style={styles.modalBtnRow}>
              <NeumorphicButton
                label="Cancel"
                variant="secondary"
                onPress={() => setWeightModalOpen(false)}
                style={styles.flex}
              />
              <NeumorphicButton
                label="Save Weigh-In"
                onPress={() => {
                  const kg = Math.round(inputWeightToKg(weightInput, units) * 100) / 100;
                  void logWeight(db, kg).then(() => hapticSuccess());
                  setWeightModalOpen(false);
                }}
                style={styles.flex}
              />
            </View>
          </NeumorphicCard>
        </View>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  flex: { flex: 1 },
  themeChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    gap: 8,
  },
  badgesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  ringsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 4,
  },
  bmiSplit: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  bmiMetricsCol: {
    flex: 1,
    minWidth: 120,
    gap: 2,
  },
  divider: {
    height: 1,
    marginVertical: 12,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(6, 9, 17, 0.75)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    gap: 10,
  },
  modalBtnRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
});
