import React, { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@/navigation/types';
import {
  FOODS,
  FOODS_BY_ID,
  sumNutrients,
  type CuisineRegion,
} from '@/data/foods';
import { MEAL_SLOT_SHARES, type MealSlot } from '@/data/mealTemplates';
import { NUTRIENT_DEFINITIONS, getDailyRda } from '@/data/rda';
import { useAppTheme } from '@/theme/ThemeProvider';
import { useSqlDriver } from '@/database/DatabaseProvider';
import { useAppDataStore } from '@/state/appDataStore';
import { useSettingsStore } from '@/state/settingsStore';
import { generateDailyMealPlan } from '@/utils/mealPlanner';
import { formatHeight, formatWeight, todayIsoDate } from '@/utils/units';
import { RADII, SEMANTIC_ACCENTS, TYPOGRAPHY } from '@/theme/tokens';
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
import { hapticLight, hapticSelection, hapticSuccess } from '@/utils/feedback';

export function DietScreen(): React.JSX.Element {
  const { theme } = useAppTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const db = useSqlDriver();

  const profile = useAppDataStore((s) => s.profile);
  const biometrics = useAppDataStore((s) => s.biometrics);
  const todayMeals = useAppDataStore((s) => s.todayMeals);
  const logPlannedMealBatch = useAppDataStore((s) => s.logPlannedMealBatch);
  const logMealItem = useAppDataStore((s) => s.logMealItem);
  const deleteMealLog = useAppDataStore((s) => s.deleteMealLog);
  const units = useSettingsStore((s) => s.units);

  const [cuisineOverride, setCuisineOverride] = useState<CuisineRegion | null>(null);
  const [quickAddModalOpen, setQuickAddModalOpen] = useState(false);
  const [foodQuery, setFoodQuery] = useState('');
  const [selectedFoodId, setSelectedFoodId] = useState<string>(FOODS[0]!.id);
  const [selectedGrams, setSelectedGrams] = useState<number>(FOODS[0]!.servingGrams);
  const [selectedSlot, setSelectedSlot] = useState<MealSlot>('lunch');

  const activeCuisine = cuisineOverride ?? profile?.preferredCuisine ?? 'global';

  const mealPlan = useMemo(() => {
    if (!profile || !biometrics) return null;
    return generateDailyMealPlan({
      isoDate: todayIsoDate(),
      calories: biometrics.dailyCalorieTarget,
      proteinG: biometrics.proteinGrams,
      fiberG: biometrics.fiberGrams,
      gender: profile.gender,
      age: profile.age,
      cuisine: activeCuisine,
    });
  }, [profile, biometrics, activeCuisine]);

  const loggedTotals = useMemo(() => {
    const valid = todayMeals
      .map((m) => {
        const food = FOODS_BY_ID[m.foodId];
        return food ? { food, grams: m.grams } : null;
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
    return sumNutrients(valid);
  }, [todayMeals]);

  const rda = useMemo(
    () => (profile ? getDailyRda(profile.gender, profile.age) : null),
    [profile],
  );

  // Use logged totals if meals have been logged today, otherwise preview the generated plan's vitamin coverage
  const activeVitaminSource = todayMeals.length > 0 ? loggedTotals : mealPlan?.dayTotals ?? loggedTotals;

  const filteredFoods = useMemo(() => {
    const q = foodQuery.trim().toLowerCase();
    if (!q) return FOODS.slice(0, 18);
    return FOODS.filter((f) => f.name.toLowerCase().includes(q)).slice(0, 18);
  }, [foodQuery]);

  if (!profile || !biometrics || !rda || !mealPlan) {
    return (
      <ScreenContainer>
        <Text style={[TYPOGRAPHY.h2, { color: theme.textPrimary }]}>Loading Diet Engine...</Text>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <View style={styles.topHeader}>
        <View style={styles.flex}>
          <Text style={[TYPOGRAPHY.caption, { color: theme.accent }]}>
            BMI SCIENCE • 65+ USDA FOODS • VITAMIN RDA
          </Text>
          <Text style={[TYPOGRAPHY.h1, { color: theme.textPrimary }]}>
            Diet, BMI & Vitamins
          </Text>
        </View>
        <NeumorphicButton
          label="Edit BMI"
          variant="secondary"
          compact
          onPress={() => navigation.navigate('EditProfile')}
        />
      </View>

      {/* Interactive BMI Gauge + Metabolic Biometrics */}
      <NeumorphicCard>
        <BmiArcGauge bmi={biometrics.bmi} />
        <View style={styles.bioGrid}>
          <NeumorphicInset style={styles.bioCell}>
            <Text style={[TYPOGRAPHY.micro, { color: theme.textMuted }]}>BMR (RESTING)</Text>
            <Text style={[TYPOGRAPHY.h3, { color: theme.textPrimary }]}>{biometrics.bmr} kcal</Text>
          </NeumorphicInset>
          <NeumorphicInset style={styles.bioCell}>
            <Text style={[TYPOGRAPHY.micro, { color: theme.textMuted }]}>TDEE (TOTAL)</Text>
            <Text style={[TYPOGRAPHY.h3, { color: theme.cyan }]}>{biometrics.tdee} kcal</Text>
          </NeumorphicInset>
          <NeumorphicInset style={styles.bioCell}>
            <Text style={[TYPOGRAPHY.micro, { color: theme.textMuted }]}>LEAN BODY MASS</Text>
            <Text style={[TYPOGRAPHY.h3, { color: theme.accent }]}>
              {formatWeight(biometrics.leanBodyMassKg, units)}
            </Text>
          </NeumorphicInset>
          <NeumorphicInset style={styles.bioCell}>
            <Text style={[TYPOGRAPHY.micro, { color: theme.textMuted }]}>IDEAL RANGE</Text>
            <Text style={[TYPOGRAPHY.caption, { color: theme.textPrimary, fontWeight: '700' }]}>
              {formatWeight(biometrics.healthyWeightRangeKg.min, units, 0)}–
              {formatWeight(biometrics.healthyWeightRangeKg.max, units, 0)}
            </Text>
          </NeumorphicInset>
        </View>
        <Text style={[TYPOGRAPHY.micro, { color: theme.textMuted, marginTop: 8, textAlign: 'center' }]}>
          Height {formatHeight(profile.heightCm, units)} • Weight {formatWeight(profile.weightKg, units)} • Est. Body Fat ~{biometrics.estimatedBodyFatPct}%
        </Text>
      </NeumorphicCard>

      {/* Custom Diet Auto-Adjuster CTA */}
      <GlassPanel>
        <Badge label="AUTO-ADJUSTMENT SOLVER (±3% PRECISION)" tone="emerald" />
        <Text style={[TYPOGRAPHY.h2, { color: theme.textPrimary, marginTop: 6 }]}>
          Build Your Own Custom Diet Plan
        </Text>
        <Text style={[TYPOGRAPHY.body, { color: theme.textSecondary, marginTop: 4 }]}>
          Pick the exact whole foods you enjoy eating. Our solver automatically scales gram portions to hit{' '}
          {biometrics.dailyCalorieTarget} kcal & {biometrics.proteinGrams}g protein and closes any vitamin gaps.
        </Text>
        <View style={styles.ctaRow}>
          <NeumorphicButton
            label="Open Custom Diet Solver"
            onPress={() => navigation.navigate('CustomDietBuilder')}
            style={styles.flex}
          />
          <NeumorphicButton
            label="+ Log Food"
            variant="secondary"
            onPress={() => setQuickAddModalOpen(true)}
          />
        </View>
      </GlassPanel>

      {/* Macro Rings */}
      <NeumorphicCard>
        <Text style={[TYPOGRAPHY.h3, { color: theme.textPrimary, marginBottom: 10 }]}>
          Today’s Logged Macros ({loggedTotals.calories} / {biometrics.dailyCalorieTarget} kcal)
        </Text>
        <View style={styles.ringsRow}>
          <AnimatedRing
            size={78}
            strokeWidth={8}
            progress={loggedTotals.proteinG / Math.max(1, biometrics.proteinGrams)}
            color={SEMANTIC_ACCENTS.crimson}
            valueText={`${Math.round(loggedTotals.proteinG)}g`}
            subLabel={`/${biometrics.proteinGrams}g`}
            label="Protein"
          />
          <AnimatedRing
            size={78}
            strokeWidth={8}
            progress={loggedTotals.carbsG / Math.max(1, biometrics.carbsGrams)}
            color={SEMANTIC_ACCENTS.cyan}
            valueText={`${Math.round(loggedTotals.carbsG)}g`}
            subLabel={`/${biometrics.carbsGrams}g`}
            label="Carbs"
          />
          <AnimatedRing
            size={78}
            strokeWidth={8}
            progress={loggedTotals.fatG / Math.max(1, biometrics.fatGrams)}
            color={SEMANTIC_ACCENTS.amber}
            valueText={`${Math.round(loggedTotals.fatG)}g`}
            subLabel={`/${biometrics.fatGrams}g`}
            label="Fats"
          />
          <AnimatedRing
            size={78}
            strokeWidth={8}
            progress={loggedTotals.fiberG / Math.max(1, biometrics.fiberGrams)}
            color={SEMANTIC_ACCENTS.emerald}
            valueText={`${Math.round(loggedTotals.fiberG)}g`}
            subLabel={`/${biometrics.fiberGrams}g`}
            label="Fiber"
          />
        </View>
      </NeumorphicCard>

      {/* BMI-Calibrated Daily Meal Plan */}
      <NeumorphicCard>
        <View style={styles.headerBetween}>
          <Text style={[TYPOGRAPHY.h3, { color: theme.textPrimary }]}>
            BMI-Calibrated Daily Meal Plan
          </Text>
          <Badge label={`${mealPlan.dayTotals.calories} kcal`} tone="emerald" />
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cuisineRow}>
          {(
            [
              { id: 'global', label: 'Global' },
              { id: 'mediterranean', label: 'Mediterranean' },
              { id: 'south_asian', label: 'South Asian' },
              { id: 'east_asian', label: 'East Asian' },
              { id: 'latin', label: 'Latin' },
            ] as const
          ).map((c) => {
            const active = activeCuisine === c.id;
            return (
              <Pressable
                key={c.id}
                onPress={() => {
                  void hapticSelection();
                  setCuisineOverride(c.id);
                }}
                style={[
                  styles.cuisineChip,
                  {
                    backgroundColor: active ? theme.accent : theme.inset,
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
                  {c.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={{ gap: 10, marginTop: 8 }}>
          {mealPlan.meals.map((meal) => (
            <NeumorphicInset key={meal.slot} style={{ gap: 6 }}>
              <View style={styles.headerBetween}>
                <View style={styles.flex}>
                  <Text style={[TYPOGRAPHY.micro, { color: theme.cyan }]}>
                    {meal.slotLabel.toUpperCase()} • {meal.totals.calories} kcal • {meal.totals.proteinG}g P
                  </Text>
                  <Text style={[TYPOGRAPHY.body, { color: theme.textPrimary, fontWeight: '700' }]}>
                    {meal.title}
                  </Text>
                </View>
                <NeumorphicButton
                  label="Log Meal"
                  compact
                  onPress={() => {
                    void logPlannedMealBatch(
                      db,
                      meal.slot,
                      meal.items.map((i) => ({ foodId: i.food.id, grams: i.grams })),
                    ).then(() => hapticSuccess());
                  }}
                />
              </View>
              {meal.items.map((it) => (
                <Text key={it.food.id} style={[TYPOGRAPHY.caption, { color: theme.textSecondary }]}>
                  • {it.grams}g {it.food.name} ({it.calories} kcal, {it.proteinG}g P)
                </Text>
              ))}
            </NeumorphicInset>
          ))}
        </View>
      </NeumorphicCard>

      {/* Vitamin & Mineral RDA Progress + Tap-to-Inspect Guide */}
      <NeumorphicCard>
        <Text style={[TYPOGRAPHY.h3, { color: theme.textPrimary }]}>
          Vitamin & Mineral RDA Tracker
        </Text>
        <Text style={[TYPOGRAPHY.caption, { color: theme.textMuted, marginBottom: 10 }]}>
          {todayMeals.length > 0
            ? 'Showing today’s logged intake vs. your age/sex NIH RDA. Tap any nutrient for full recovery guide & top foods.'
            : 'Previewing daily meal plan micronutrients vs. NIH RDA. Tap any nutrient for full guide.'}
        </Text>

        <View style={{ gap: 10 }}>
          {NUTRIENT_DEFINITIONS.map((def) => {
            const target = rda[def.key];
            const current = activeVitaminSource[def.key];
            const ratio = target > 0 ? current / target : 1;
            const barColor =
              ratio >= 0.85
                ? SEMANTIC_ACCENTS.emerald
                : ratio >= 0.55
                  ? SEMANTIC_ACCENTS.amber
                  : SEMANTIC_ACCENTS.crimson;

            return (
              <Pressable
                key={def.key}
                onPress={() => {
                  void hapticSelection();
                  navigation.navigate('NutrientGuide', { nutrientKey: def.key });
                }}
              >
                <NeumorphicInset style={{ gap: 6 }}>
                  <View style={styles.headerBetween}>
                    <Text style={[TYPOGRAPHY.body, { color: theme.textPrimary, fontWeight: '700' }]}>
                      {def.name}
                    </Text>
                    <Text style={[TYPOGRAPHY.caption, { color: barColor, fontWeight: '800' }]}>
                      {current} / {target} {def.unit} ({Math.round(ratio * 100)}%) →
                    </Text>
                  </View>
                  <ProgressBar progress={ratio} color={barColor} height={7} />
                </NeumorphicInset>
              </Pressable>
            );
          })}
        </View>
      </NeumorphicCard>

      {/* Today's Logged Foods List */}
      {todayMeals.length > 0 ? (
        <NeumorphicCard>
          <Text style={[TYPOGRAPHY.h3, { color: theme.textPrimary, marginBottom: 8 }]}>
            Today’s Logged Foods ({todayMeals.length})
          </Text>
          <View style={{ gap: 6 }}>
            {todayMeals.map((row) => {
              const f = FOODS_BY_ID[row.foodId];
              if (!f) return null;
              const kcal = Math.round((f.per100g.calories * row.grams) / 100);
              return (
                <NeumorphicInset key={row.id} style={styles.headerBetween}>
                  <View style={styles.flex}>
                    <Text style={[TYPOGRAPHY.caption, { color: theme.textPrimary, fontWeight: '700' }]}>
                      {row.grams}g {f.name}
                    </Text>
                    <Text style={[TYPOGRAPHY.micro, { color: theme.textMuted }]}>
                      {MEAL_SLOT_SHARES[row.slot].label} • {kcal} kcal
                    </Text>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Remove ${f.name}`}
                    onPress={() => {
                      void hapticLight();
                      void deleteMealLog(db, row.id);
                    }}
                    style={styles.removeBtn}
                  >
                    <Text style={[TYPOGRAPHY.caption, { color: theme.danger }]}>✕</Text>
                  </Pressable>
                </NeumorphicInset>
              );
            })}
          </View>
        </NeumorphicCard>
      ) : null}

      {/* Quick Food Logger Modal */}
      <Modal
        visible={quickAddModalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setQuickAddModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <NeumorphicCard style={styles.modalSheet}>
            <Text style={[TYPOGRAPHY.h2, { color: theme.textPrimary }]}>Log Whole Food</Text>
            <NeumorphicInset>
              <TextInput
                value={foodQuery}
                onChangeText={setFoodQuery}
                placeholder="Search 65+ foods (salmon, oats, paneer, tofu...)"
                placeholderTextColor={theme.textMuted}
                style={[TYPOGRAPHY.body, { color: theme.textPrimary }]}
              />
            </NeumorphicInset>

            <ScrollView style={{ maxHeight: 170 }} contentContainerStyle={{ gap: 6 }}>
              {filteredFoods.map((f) => {
                const active = f.id === selectedFoodId;
                return (
                  <Pressable
                    key={f.id}
                    onPress={() => {
                      setSelectedFoodId(f.id);
                      setSelectedGrams(f.servingGrams);
                    }}
                    style={[
                      styles.foodPickRow,
                      {
                        backgroundColor: active ? theme.accentSoft : theme.inset,
                        borderColor: active ? theme.accent : theme.divider,
                      },
                    ]}
                  >
                    <Text style={[TYPOGRAPHY.caption, { color: theme.textPrimary, fontWeight: '700' }]}>
                      {f.name}
                    </Text>
                    <Text style={[TYPOGRAPHY.micro, { color: theme.textSecondary }]}>
                      {f.servingLabel} • {f.per100g.calories} kcal / {f.per100g.proteinG}g P per 100g
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <NumberStepper
              label="Portion (grams)"
              value={selectedGrams}
              step={10}
              min={10}
              max={800}
              suffix="g"
              onChange={setSelectedGrams}
            />

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cuisineRow}>
              {(Object.keys(MEAL_SLOT_SHARES) as MealSlot[]).map((slot) => {
                const sel = selectedSlot === slot;
                return (
                  <Pressable
                    key={slot}
                    onPress={() => setSelectedSlot(slot)}
                    style={[
                      styles.cuisineChip,
                      {
                        backgroundColor: sel ? theme.cyan : theme.inset,
                        borderColor: sel ? theme.cyan : theme.divider,
                      },
                    ]}
                  >
                    <Text style={[TYPOGRAPHY.micro, { color: sel ? '#04130E' : theme.textSecondary }]}>
                      {MEAL_SLOT_SHARES[slot].label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <View style={styles.ctaRow}>
              <NeumorphicButton
                label="Cancel"
                variant="secondary"
                onPress={() => setQuickAddModalOpen(false)}
                style={styles.flex}
              />
              <NeumorphicButton
                label="Add to Today"
                onPress={() => {
                  void logMealItem(db, selectedSlot, selectedFoodId, selectedGrams).then(() =>
                    hapticSuccess(),
                  );
                  setQuickAddModalOpen(false);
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
  bioGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  bioCell: {
    width: '48%',
    flexGrow: 1,
    gap: 2,
  },
  ctaRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  ringsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  headerBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  cuisineRow: {
    gap: 6,
    paddingVertical: 6,
  },
  cuisineChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  removeBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(6, 9, 17, 0.78)',
    justifyContent: 'flex-end',
    padding: 14,
  },
  modalSheet: {
    gap: 10,
  },
  foodPickRow: {
    padding: 10,
    borderRadius: RADII.sm,
    borderWidth: 1,
  },
});
