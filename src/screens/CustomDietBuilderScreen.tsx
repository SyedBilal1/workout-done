import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@/navigation/types';
import { FOODS } from '@/data/foods';
import { useAppTheme } from '@/theme/ThemeProvider';
import { useSqlDriver } from '@/database/DatabaseProvider';
import { useAppDataStore } from '@/state/appDataStore';
import { adjustCustomDiet } from '@/utils/dietAdjuster';
import { RADII, TYPOGRAPHY } from '@/theme/tokens';
import { ScreenContainer } from '@/components/ScreenContainer';
import {
  Badge,
  GlassPanel,
  NeumorphicButton,
  NeumorphicCard,
  NeumorphicInset,
} from '@/components/NeumorphicUI';
import { hapticSelection, hapticSuccess } from '@/utils/feedback';

const INITIAL_PRESET_IDS = [
  'chicken-breast',
  'rolled-oats',
  'brown-rice-cooked',
  'whole-eggs',
  'broccoli-steamed',
  'olive-oil-evoo',
];

export function CustomDietBuilderScreen({
  navigation,
}: NativeStackScreenProps<RootStackParamList, 'CustomDietBuilder'>): React.JSX.Element {
  const { theme } = useAppTheme();
  const db = useSqlDriver();
  const profile = useAppDataStore((s) => s.profile);
  const biometrics = useAppDataStore((s) => s.biometrics);
  const savedCustom = useAppDataStore((s) => s.customDietSaved);
  const saveCustomDietPlan = useAppDataStore((s) => s.saveCustomDietPlan);
  const logPlannedMealBatch = useAppDataStore((s) => s.logPlannedMealBatch);

  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    savedCustom.length > 0 ? savedCustom.map((s) => s.foodId) : INITIAL_PRESET_IDS,
  );
  const [query, setQuery] = useState('');
  const [savedBanner, setSavedBanner] = useState(false);

  const result = useMemo(() => {
    if (!profile || !biometrics) return null;
    return adjustCustomDiet(
      selectedIds.map((foodId) => ({ foodId })),
      {
        calories: biometrics.dailyCalorieTarget,
        proteinG: biometrics.proteinGrams,
        fiberG: biometrics.fiberGrams,
        gender: profile.gender,
        age: profile.age,
      },
    );
  }, [selectedIds, profile, biometrics]);

  const filteredCatalog = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return FOODS;
    return FOODS.filter(
      (f) => f.name.toLowerCase().includes(q) || f.group.replace('_', ' ').includes(q),
    );
  }, [query]);

  const toggleFood = (id: string): void => {
    void hapticSelection();
    setSavedBanner(false);
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  if (!profile || !biometrics || !result) {
    return (
      <ScreenContainer padBottomForTabBar={false}>
        <NeumorphicButton label="← Back" onPress={() => navigation.goBack()} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer padBottomForTabBar={false}>
      <View style={styles.headerRow}>
        <NeumorphicButton
          label="← Back"
          variant="secondary"
          compact
          onPress={() => navigation.goBack()}
        />
        <Badge
          label={
            result.withinThreePercentMargin
              ? 'WITHIN ±3% TARGET'
              : `ERR ${result.calorieErrorPct}% / ${result.proteinErrorPct}%`
          }
          tone={result.withinThreePercentMargin ? 'emerald' : 'amber'}
        />
      </View>

      <Text style={[TYPOGRAPHY.h1, { color: theme.textPrimary }]}>
        Custom Diet Auto-Adjuster
      </Text>
      <Text style={[TYPOGRAPHY.caption, { color: theme.textSecondary }]}>
        Targets: {biometrics.dailyCalorieTarget} kcal • {biometrics.proteinGrams}g Protein •{' '}
        {biometrics.fiberGrams}g Fiber ({result.inferredDiet.toUpperCase()} inferred)
      </Text>

      {/* Solver Output Summary */}
      <GlassPanel>
        <View style={styles.beforeAfterRow}>
          <NeumorphicInset style={styles.col}>
            <Text style={[TYPOGRAPHY.micro, { color: theme.textMuted }]}>UNADJUSTED 1× SERVINGS</Text>
            <Text style={[TYPOGRAPHY.h3, { color: theme.textSecondary }]}>
              {result.beforeTotals.calories} kcal
            </Text>
            <Text style={[TYPOGRAPHY.caption, { color: theme.textMuted }]}>
              {result.beforeTotals.proteinG}g P • {result.beforeTotals.fiberG}g Fiber
            </Text>
          </NeumorphicInset>

          <NeumorphicInset style={styles.col}>
            <Text style={[TYPOGRAPHY.micro, { color: theme.accent }]}>SOLVER AUTO-SCALED</Text>
            <Text style={[TYPOGRAPHY.h3, { color: theme.textPrimary }]}>
              {result.afterTotals.calories} kcal ({result.calorieErrorPct >= 0 ? '+' : ''}
              {result.calorieErrorPct}%)
            </Text>
            <Text style={[TYPOGRAPHY.caption, { color: theme.accent }]}>
              {result.afterTotals.proteinG}g P ({result.proteinErrorPct >= 0 ? '+' : ''}
              {result.proteinErrorPct}%) • {result.afterTotals.fiberG}g Fiber
            </Text>
          </NeumorphicInset>
        </View>

        {result.summaryNotes.map((note, idx) => (
          <Text key={idx} style={[TYPOGRAPHY.caption, { color: theme.textSecondary, marginTop: 6 }]}>
            • {note}
          </Text>
        ))}

        <View style={styles.actionRow}>
          <NeumorphicButton
            label="Save Custom Plan"
            onPress={() => {
              const payload = result.portions.map((p) => ({
                foodId: p.food.id,
                preferredGrams: p.originalGrams || p.food.servingGrams,
                adjustedGrams: p.adjustedGrams,
              }));
              void saveCustomDietPlan(db, payload).then(() => {
                setSavedBanner(true);
                void hapticSuccess();
              });
            }}
            style={styles.flex}
          />
          <NeumorphicButton
            label="Log All Today"
            variant="cyan"
            onPress={() => {
              void logPlannedMealBatch(
                db,
                'lunch',
                result.portions.map((p) => ({ foodId: p.food.id, grams: p.adjustedGrams })),
              ).then(() => {
                void hapticSuccess();
                navigation.goBack();
              });
            }}
            style={styles.flex}
          />
        </View>
        {savedBanner ? (
          <Text style={[TYPOGRAPHY.caption, { color: theme.accent, marginTop: 6 }]}>
            ✓ Custom auto-scaled plan saved offline to SQLite.
          </Text>
        ) : null}
      </GlassPanel>

      {/* Auto-Scaled Portions Breakdown */}
      <NeumorphicCard>
        <Text style={[TYPOGRAPHY.h3, { color: theme.textPrimary, marginBottom: 8 }]}>
          Auto-Scaled Daily Portions ({result.portions.length} foods)
        </Text>
        <View style={{ gap: 8 }}>
          {result.portions.map((p) => (
            <NeumorphicInset key={p.food.id}>
              <View style={styles.headerRow}>
                <Text style={[TYPOGRAPHY.body, { color: theme.textPrimary, fontWeight: '700', flex: 1 }]}>
                  {p.food.name}
                </Text>
                <Badge
                  label={`${p.adjustedGrams}g (${p.servings}×)`}
                  tone={p.isComplementaryAddition ? 'crimson' : 'emerald'}
                />
              </View>
              <Text style={[TYPOGRAPHY.caption, { color: theme.textSecondary, marginTop: 2 }]}>
                {Math.round((p.food.per100g.calories * p.adjustedGrams) / 100)} kcal •{' '}
                {Math.round(((p.food.per100g.proteinG * p.adjustedGrams) / 100) * 10) / 10}g Protein
                {!p.isComplementaryAddition ? ` (from ${p.originalGrams}g default)` : ''}
              </Text>
              {p.reason ? (
                <Text style={[TYPOGRAPHY.micro, { color: theme.secondaryMuscle, marginTop: 3 }]}>
                  ★ Complementary Auto-Addition: {p.reason}
                </Text>
              ) : null}
            </NeumorphicInset>
          ))}
        </View>
      </NeumorphicCard>

      {/* Micronutrient / Vitamin Gap Boosters */}
      {result.micronutrientGaps.length > 0 ? (
        <NeumorphicCard>
          <Text style={[TYPOGRAPHY.h3, { color: theme.secondaryMuscle, marginBottom: 6 }]}>
            Vitamin & Mineral Gap Boosters (&lt;70% RDA)
          </Text>
          <View style={{ gap: 8 }}>
            {result.micronutrientGaps.map((gap) => (
              <NeumorphicInset key={gap.nutrientKey} style={{ gap: 4 }}>
                <View style={styles.headerRow}>
                  <Text style={[TYPOGRAPHY.body, { color: theme.textPrimary, fontWeight: '700' }]}>
                    {gap.nutrientName}
                  </Text>
                  <Badge label={`${gap.percentOfRda}% RDA`} tone="amber" />
                </View>
                <Text style={[TYPOGRAPHY.caption, { color: theme.textSecondary }]}>
                  Add <Text style={{ color: theme.accent, fontWeight: '800' }}>{gap.recommendedGrams}g {gap.recommendedFood.name}</Text> to close the shortfall ({gap.currentAmount} / {gap.rdaAmount} {gap.unit}).
                </Text>
                {gap.note ? (
                  <Text style={[TYPOGRAPHY.micro, { color: theme.textMuted }]}>{gap.note}</Text>
                ) : null}
                {!selectedIds.includes(gap.recommendedFood.id) ? (
                  <NeumorphicButton
                    label={`+ Include ${gap.recommendedFood.name}`}
                    variant="secondary"
                    compact
                    onPress={() => toggleFood(gap.recommendedFood.id)}
                  />
                ) : null}
              </NeumorphicInset>
            ))}
          </View>
        </NeumorphicCard>
      ) : null}

      {/* Food Selector Catalog */}
      <NeumorphicCard>
        <Text style={[TYPOGRAPHY.h3, { color: theme.textPrimary, marginBottom: 8 }]}>
          Select Your Preferred Whole Foods ({selectedIds.length} selected)
        </Text>
        <NeumorphicInset style={{ marginBottom: 10 }}>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search foods (e.g., salmon, lentils, oats, eggs)..."
            placeholderTextColor={theme.textMuted}
            style={[TYPOGRAPHY.body, { color: theme.textPrimary }]}
          />
        </NeumorphicInset>

        <View style={{ gap: 6 }}>
          {filteredCatalog.map((food) => {
            const checked = selectedIds.includes(food.id);
            return (
              <Pressable
                key={food.id}
                onPress={() => toggleFood(food.id)}
                style={[
                  styles.foodToggleRow,
                  {
                    backgroundColor: checked ? theme.accentSoft : theme.inset,
                    borderColor: checked ? theme.accent : theme.divider,
                  },
                ]}
              >
                <View style={styles.flex}>
                  <Text style={[TYPOGRAPHY.body, { color: theme.textPrimary, fontWeight: '700' }]}>
                    {checked ? '✓ ' : '+ '}
                    {food.name}
                  </Text>
                  <Text style={[TYPOGRAPHY.micro, { color: theme.textSecondary }]}>
                    {food.servingLabel} • {food.per100g.calories} kcal • {food.per100g.proteinG}g P / 100g
                  </Text>
                </View>
                <Badge label={food.diet} tone="neutral" />
              </Pressable>
            );
          })}
        </View>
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
  beforeAfterRow: {
    flexDirection: 'row',
    gap: 8,
  },
  col: {
    flex: 1,
    gap: 2,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  flex: { flex: 1 },
  foodToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 11,
    borderRadius: RADII.md,
    borderWidth: 1,
    gap: 8,
  },
});
