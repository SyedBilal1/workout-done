import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useKeepAwake } from 'expo-keep-awake';
import type { RootStackParamList } from '@/navigation/types';
import { EXERCISES_BY_ID, getExercisesByCategory } from '@/data/exercises';
import { useAppTheme } from '@/theme/ThemeProvider';
import { useSqlDriver } from '@/database/DatabaseProvider';
import { useAppDataStore } from '@/state/appDataStore';
import { useSettingsStore } from '@/state/settingsStore';
import { RADII, TYPOGRAPHY } from '@/theme/tokens';
import { ScreenContainer } from '@/components/ScreenContainer';
import {
  Badge,
  GlassPanel,
  NeumorphicButton,
  NeumorphicCard,
  ProgressBar,
} from '@/components/NeumorphicUI';
import { ExerciseAnimator } from '@/components/ExerciseAnimator';
import { BodyMap } from '@/components/anatomy/BodyMap';
import { SetLogger } from '@/components/SetLogger';
import { IntervalTimer } from '@/components/IntervalTimer';
import { hapticSelection, hapticSuccess } from '@/utils/feedback';

export function WorkoutPlayerScreen({
  route,
  navigation,
}: NativeStackScreenProps<RootStackParamList, 'WorkoutPlayer'>): React.JSX.Element {
  useKeepAwake();
  const { theme } = useAppTheme();
  const db = useSqlDriver();

  const profile = useAppDataStore((s) => s.profile);
  const startWorkoutSession = useAppDataStore((s) => s.startWorkoutSession);
  const finishWorkoutSession = useAppDataStore((s) => s.finishWorkoutSession);
  const previewGender = useSettingsStore((s) => s.anatomyPreviewGender);

  const exercises = useMemo(() => {
    if (route.params.exerciseIds && route.params.exerciseIds.length > 0) {
      return route.params.exerciseIds
        .map((id) => EXERCISES_BY_ID[id])
        .filter((x): x is NonNullable<typeof x> => Boolean(x));
    }
    return getExercisesByCategory(route.params.category);
  }, [route.params.category, route.params.exerciseIds]);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [setsLoggedInSession, setSetsLoggedInSession] = useState(0);

  useEffect(() => {
    if (exercises.length === 0) return;
    void startWorkoutSession(
      db,
      `${route.params.category} Hypertrophy Session`,
      route.params.category,
      exercises.map((e) => e.id),
    );
  }, [db, route.params.category, exercises, startWorkoutSession]);

  const current = exercises[currentIdx];
  if (!current) {
    return (
      <ScreenContainer padBottomForTabBar={false}>
        <Text style={[TYPOGRAPHY.h2, { color: theme.textPrimary }]}>No exercises queued.</Text>
        <NeumorphicButton label="Close" onPress={() => navigation.goBack()} />
      </ScreenContainer>
    );
  }

  const effectiveGender = previewGender ?? profile?.gender ?? 'male';

  return (
    <ScreenContainer padBottomForTabBar={false}>
      <View style={styles.headerRow}>
        <NeumorphicButton
          label="End Session"
          variant="secondary"
          compact
          onPress={() => {
            void finishWorkoutSession(db).then(() => {
              void hapticSuccess();
              navigation.goBack();
            });
          }}
        />
        <Badge
          label={`Exercise ${currentIdx + 1} / ${exercises.length} • ${setsLoggedInSession} sets`}
          tone="emerald"
        />
      </View>

      <ProgressBar progress={(currentIdx + 1) / exercises.length} color={theme.accent} />

      <GlassPanel>
        <Text style={[TYPOGRAPHY.caption, { color: theme.cyan }]}>{current.category}</Text>
        <Text style={[TYPOGRAPHY.h1, { color: theme.textPrimary }]}>{current.name}</Text>
        <Text style={[TYPOGRAPHY.caption, { color: theme.textSecondary, marginTop: 4 }]}>
          Target: {current.defaultSets} sets ×{' '}
          {current.isTimed ? `${current.defaultDurationSec ?? 40}s` : `${current.defaultReps} reps`}{' '}
          • Rest {current.defaultRestSec}s
        </Text>
      </GlassPanel>

      {/* Exercise switcher strip */}
      <View style={styles.pillStrip}>
        {exercises.map((ex, i) => {
          const active = i === currentIdx;
          return (
            <Pressable
              key={ex.id}
              onPress={() => {
                void hapticSelection();
                setCurrentIdx(i);
              }}
              style={[
                styles.stepDot,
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
                {i + 1}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <NeumorphicCard>
        <ExerciseAnimator
          key={current.id}
          exerciseId={current.id}
          patternId={current.movementPattern}
          primaryMuscles={current.primaryMuscles}
          secondaryMuscles={current.secondaryMuscles}
          genderOverride={effectiveGender}
        />
      </NeumorphicCard>

      <NeumorphicCard>
        <Text style={[TYPOGRAPHY.h3, { color: theme.textPrimary, marginBottom: 8 }]}>
          Log Working Set
        </Text>
        <SetLogger
          key={current.id}
          exercise={current}
          onSetLogged={() => setSetsLoggedInSession((n) => n + 1)}
        />
      </NeumorphicCard>

      <NeumorphicCard>
        <Text style={[TYPOGRAPHY.h3, { color: theme.textPrimary, marginBottom: 8 }]}>
          Inter-Set Rest & Interval Timer
        </Text>
        <IntervalTimer key={current.id} defaultRestSec={current.defaultRestSec} exerciseName={current.name} />
      </NeumorphicCard>

      <NeumorphicCard>
        <Text style={[TYPOGRAPHY.h3, { color: theme.textPrimary, marginBottom: 8 }]}>
          Target Muscle Activation
        </Text>
        <BodyMap
          gender={effectiveGender}
          primaryMuscles={current.primaryMuscles}
          secondaryMuscles={current.secondaryMuscles}
          height={240}
          showControls={false}
        />
      </NeumorphicCard>

      <View style={styles.navRow}>
        <NeumorphicButton
          label="← Prev"
          variant="secondary"
          disabled={currentIdx === 0}
          onPress={() => setCurrentIdx((i) => Math.max(0, i - 1))}
          style={styles.flex}
        />
        {currentIdx < exercises.length - 1 ? (
          <NeumorphicButton
            label="Next Exercise →"
            onPress={() => setCurrentIdx((i) => Math.min(exercises.length - 1, i + 1))}
            style={styles.flex}
          />
        ) : (
          <NeumorphicButton
            label="Finish Workout ✓"
            onPress={() => {
              void finishWorkoutSession(db).then(() => {
                void hapticSuccess();
                navigation.goBack();
              });
            }}
            style={styles.flex}
          />
        )}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pillStrip: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  stepDot: {
    width: 36,
    height: 36,
    borderRadius: RADII.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navRow: {
    flexDirection: 'row',
    gap: 10,
  },
  flex: { flex: 1 },
});
