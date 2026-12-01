import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@/navigation/types';
import {
  EXERCISES,
  WORKOUT_CATEGORIES,
  type WorkoutCategory,
} from '@/data/exercises';
import { MUSCLES } from '@/data/muscles';
import { useAppTheme } from '@/theme/ThemeProvider';
import { useAppDataStore } from '@/state/appDataStore';
import { useSettingsStore } from '@/state/settingsStore';
import { RADII, TYPOGRAPHY } from '@/theme/tokens';
import { ScreenContainer } from '@/components/ScreenContainer';
import {
  Badge,
  NeumorphicButton,
  NeumorphicCard,
  NeumorphicInset,
} from '@/components/NeumorphicUI';
import { BodyMap } from '@/components/anatomy/BodyMap';
import { hapticSelection } from '@/utils/feedback';

export function WorkoutsScreen(): React.JSX.Element {
  const { theme } = useAppTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const profile = useAppDataStore((s) => s.profile);
  const allPRs = useAppDataStore((s) => s.allPRs);

  const previewGender = useSettingsStore((s) => s.anatomyPreviewGender);
  const setPreviewGender = useSettingsStore((s) => s.setAnatomyPreviewGender);

  const [selectedCategory, setSelectedCategory] = useState<WorkoutCategory>('Chest');
  const [search, setSearch] = useState('');

  const effectiveGender = previewGender ?? profile?.gender ?? 'male';

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return EXERCISES.filter((ex) => {
      if (ex.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        ex.name.toLowerCase().includes(q) ||
        ex.equipment.toLowerCase().includes(q) ||
        ex.primaryMuscles.some((m) => MUSCLES[m].name.toLowerCase().includes(q))
      );
    });
  }, [selectedCategory, search]);

  const categoryPrimaryUnion = useMemo(() => {
    const set = new Set<typeof EXERCISES[number]['primaryMuscles'][number]>();
    for (const ex of filtered) {
      for (const m of ex.primaryMuscles) set.add(m);
    }
    return Array.from(set);
  }, [filtered]);

  const categorySecondaryUnion = useMemo(() => {
    const set = new Set<typeof EXERCISES[number]['secondaryMuscles'][number]>();
    for (const ex of filtered) {
      for (const m of ex.secondaryMuscles) {
        if (!categoryPrimaryUnion.includes(m)) set.add(m);
      }
    }
    return Array.from(set);
  }, [filtered, categoryPrimaryUnion]);

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Text style={[TYPOGRAPHY.caption, { color: theme.accent }]}>
          {EXERCISES.length} BIOMECHANICAL WORKOUTS • {WORKOUT_CATEGORIES.length} CATEGORIES
        </Text>
        <Text style={[TYPOGRAPHY.h1, { color: theme.textPrimary }]}>
          Workouts, Machines & Recovery
        </Text>
      </View>

      <NeumorphicCard>
        <View style={styles.cardHeaderRow}>
          <View style={{ flex: 1, gap: 2 }}>
            <Badge label="SKINNED 3D HUMANOID + AI COACH" tone="cyan" />
            <Text style={[TYPOGRAPHY.h3, { color: theme.textPrimary, marginTop: 4 }]}>
              3D Biomechanics, Treadmill & Massager Studio
            </Text>
            <Text style={[TYPOGRAPHY.caption, { color: theme.textSecondary }]}>
              Organic Male/Female .glb rigs • UV muscle shader • Live AI camera form coach
            </Text>
          </View>
        </View>
        <View style={[styles.cardHeaderRow, { marginTop: 8 }]}>
          <NeumorphicButton
            label="Launch 3D Studio →"
            compact
            onPress={() => navigation.navigate('Exercise3DPlayer')}
          />
          <NeumorphicButton
            label="📷 Live AI Form Coach"
            variant="secondary"
            compact
            onPress={() => navigation.navigate('LiveFormCoach')}
          />
        </View>
      </NeumorphicCard>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ flexGrow: 0 }}
        contentContainerStyle={styles.catRow}
      >
        {WORKOUT_CATEGORIES.map((cat) => {
          const active = cat === selectedCategory;
          return (
            <Pressable
              key={cat}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              onPress={() => {
                void hapticSelection();
                setSelectedCategory(cat);
              }}
              style={[
                styles.catChip,
                {
                  backgroundColor: active ? theme.accent : theme.card,
                  borderColor: active ? theme.accent : theme.divider,
                },
              ]}
            >
              <Text
                style={[
                  TYPOGRAPHY.caption,
                  {
                    color: active ? '#04130E' : theme.textSecondary,
                    fontWeight: active ? '800' : '600',
                  },
                ]}
              >
                {cat}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Gender-Matched Interactive Category Anatomy Preview */}
      <NeumorphicCard>
        <View style={styles.cardHeaderRow}>
          <Text style={[TYPOGRAPHY.h3, { color: theme.textPrimary }]}>
            {selectedCategory} Muscle Impact Map
          </Text>
          <NeumorphicButton
            label={`Play ${selectedCategory}`}
            compact
            onPress={() =>
              navigation.navigate('WorkoutPlayer', {
                category: selectedCategory,
                exerciseIds: filtered.map((e) => e.id),
              })
            }
          />
        </View>
        <BodyMap
          gender={effectiveGender}
          onChangeGender={(g) => setPreviewGender(g)}
          primaryMuscles={categoryPrimaryUnion}
          secondaryMuscles={categorySecondaryUnion}
          height={275}
        />
      </NeumorphicCard>

      <NeumorphicInset style={styles.searchBox}>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder={`Filter ${selectedCategory} by name, muscle, or equipment...`}
          placeholderTextColor={theme.textMuted}
          style={[TYPOGRAPHY.body, { color: theme.textPrimary }]}
        />
      </NeumorphicInset>

      <View style={{ gap: 12 }}>
        {filtered.map((ex) => {
          const prCount = allPRs.filter((p) => p.exerciseId === ex.id).length;
          return (
            <Pressable
              key={ex.id}
              onPress={() => {
                void hapticSelection();
                navigation.navigate('ExerciseDetail', { exerciseId: ex.id });
              }}
            >
              <NeumorphicCard depth="sm">
                <View style={styles.cardHeaderRow}>
                  <Text style={[TYPOGRAPHY.h3, { color: theme.textPrimary, flex: 1 }]}>
                    {ex.name}
                  </Text>
                  <Badge
                    label={ex.difficulty}
                    tone={
                      ex.difficulty === 'Beginner'
                        ? 'emerald'
                        : ex.difficulty === 'Intermediate'
                          ? 'cyan'
                          : 'amber'
                    }
                  />
                </View>

                <View style={styles.tagsRow}>
                  <Badge label={ex.equipment} tone="neutral" />
                  <Badge
                    label={
                      ex.isTimed
                        ? `${ex.defaultSets} × ${ex.defaultDurationSec ?? 40}s`
                        : `${ex.defaultSets} × ${ex.defaultReps} reps`
                    }
                    tone="emerald"
                  />
                  {prCount > 0 ? <Badge label={`${prCount} PR`} tone="amber" /> : null}
                </View>

                <Text style={[TYPOGRAPHY.caption, { color: theme.textSecondary, marginTop: 8 }]}>
                  <Text style={{ color: theme.primaryMuscle, fontWeight: '700' }}>Primary: </Text>
                  {ex.primaryMuscles.map((m) => MUSCLES[m].name).join(', ')}
                  {ex.secondaryMuscles.length > 0 ? (
                    <>
                      {'  •  '}
                      <Text style={{ color: theme.secondaryMuscle, fontWeight: '700' }}>
                        Stabilizers:{' '}
                      </Text>
                      {ex.secondaryMuscles.map((m) => MUSCLES[m].name).join(', ')}
                    </>
                  ) : null}
                </Text>
              </NeumorphicCard>
            </Pressable>
          );
        })}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: 2,
  },
  catRow: {
    gap: 8,
    paddingVertical: 4,
  },
  catChip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 8,
  },
  searchBox: {
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
});
