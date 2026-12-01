import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@/navigation/types';
import { NUTRIENT_DEFINITIONS, getDailyRda } from '@/data/rda';
import { topFoodsForNutrient } from '@/data/foods';
import { useAppTheme } from '@/theme/ThemeProvider';
import { useSqlDriver } from '@/database/DatabaseProvider';
import { useAppDataStore } from '@/state/appDataStore';
import { TYPOGRAPHY } from '@/theme/tokens';
import { ScreenContainer } from '@/components/ScreenContainer';
import {
  Badge,
  GlassPanel,
  NeumorphicButton,
  NeumorphicCard,
  NeumorphicInset,
} from '@/components/NeumorphicUI';
import { hapticSuccess, openSafeExternalUrl } from '@/utils/feedback';

export function NutrientGuideScreen({
  route,
  navigation,
}: NativeStackScreenProps<RootStackParamList, 'NutrientGuide'>): React.JSX.Element {
  const { theme } = useAppTheme();
  const db = useSqlDriver();
  const profile = useAppDataStore((s) => s.profile);
  const logMealItem = useAppDataStore((s) => s.logMealItem);

  const def = NUTRIENT_DEFINITIONS.find((d) => d.key === route.params.nutrientKey);
  if (!def) {
    return (
      <ScreenContainer padBottomForTabBar={false}>
        <NeumorphicButton label="Close" onPress={() => navigation.goBack()} />
      </ScreenContainer>
    );
  }

  const rda = profile ? getDailyRda(profile.gender, profile.age)[def.key] : 15;
  const topFoods = topFoodsForNutrient(def.key, 6);

  return (
    <ScreenContainer padBottomForTabBar={false}>
      <View style={styles.headerRow}>
        <NeumorphicButton
          label="← Close"
          variant="secondary"
          compact
          onPress={() => navigation.goBack()}
        />
        <Badge label={`Daily Target: ${rda} ${def.unit}`} tone="emerald" />
      </View>

      <Text style={[TYPOGRAPHY.h1, { color: theme.textPrimary }]}>{def.name}</Text>

      <GlassPanel>
        <Text style={[TYPOGRAPHY.micro, { color: theme.cyan }]}>
          DAILY REQUIREMENT ({profile ? `${profile.gender.toUpperCase()}, AGE ${profile.age}` : 'ADULT'})
        </Text>
        <Text style={[TYPOGRAPHY.hero, { color: theme.accent, marginVertical: 4 }]}>
          {rda} {def.unit} / day
        </Text>
        <Text style={[TYPOGRAPHY.body, { color: theme.textSecondary }]}>{def.whyItMatters}</Text>

        <NeumorphicInset style={{ marginTop: 12 }}>
          <Text style={[TYPOGRAPHY.micro, { color: theme.secondaryMuscle }]}>
            BIOAVAILABILITY & ABSORPTION CUE
          </Text>
          <Text style={[TYPOGRAPHY.caption, { color: theme.textPrimary, marginTop: 2 }]}>
            {def.absorptionTip}
          </Text>
        </NeumorphicInset>

        {def.supplementNote ? (
          <Text style={[TYPOGRAPHY.caption, { color: theme.textMuted, marginTop: 8 }]}>
            Note: {def.supplementNote}
          </Text>
        ) : null}

        <NeumorphicButton
          label="Open NIH ODS Fact Sheet"
          variant="secondary"
          compact
          onPress={() => {
            void openSafeExternalUrl(def.nihFactSheetUrl);
          }}
          style={{ marginTop: 12 }}
        />
      </GlassPanel>

      <NeumorphicCard>
        <Text style={[TYPOGRAPHY.h3, { color: theme.textPrimary, marginBottom: 8 }]}>
          Top Whole-Food Sources in Database
        </Text>
        <View style={{ gap: 8 }}>
          {topFoods.map((food) => {
            const perServing =
              Math.round(((food.per100g[def.key] * food.servingGrams) / 100) * 10) / 10;
            const pctRda = rda > 0 ? Math.round((perServing / rda) * 100) : 0;

            return (
              <NeumorphicInset key={food.id} style={styles.foodRow}>
                <View style={{ flex: 1 }}>
                  <Text style={[TYPOGRAPHY.body, { color: theme.textPrimary, fontWeight: '700' }]}>
                    {food.name}
                  </Text>
                  <Text style={[TYPOGRAPHY.caption, { color: theme.accent }]}>
                    {perServing} {def.unit} per {food.servingLabel} ({pctRda}% RDA)
                  </Text>
                  <Text style={[TYPOGRAPHY.micro, { color: theme.textMuted }]}>
                    {Math.round((food.per100g.calories * food.servingGrams) / 100)} kcal •{' '}
                    {Math.round(((food.per100g.proteinG * food.servingGrams) / 100) * 10) / 10}g Protein
                  </Text>
                </View>
                <NeumorphicButton
                  label="+ Log"
                  compact
                  onPress={() => {
                    void logMealItem(db, 'lunch', food.id, food.servingGrams).then(() =>
                      hapticSuccess(),
                    );
                  }}
                />
              </NeumorphicInset>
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
  },
  foodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
});
