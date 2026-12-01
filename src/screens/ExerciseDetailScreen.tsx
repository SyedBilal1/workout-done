import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useKeepAwake } from 'expo-keep-awake';
import type { RootStackParamList } from '@/navigation/types';
import { EXERCISES_BY_ID } from '@/data/exercises';
import { MUSCLES } from '@/data/muscles';
import { useAppTheme } from '@/theme/ThemeProvider';
import { useAppDataStore } from '@/state/appDataStore';
import { useSettingsStore } from '@/state/settingsStore';
import { formatWeight } from '@/utils/units';
import { TYPOGRAPHY } from '@/theme/tokens';
import { ScreenContainer } from '@/components/ScreenContainer';
import {
  Badge,
  NeumorphicButton,
  NeumorphicCard,
  NeumorphicInset,
} from '@/components/NeumorphicUI';
import { BodyMap } from '@/components/anatomy/BodyMap';
import { ExerciseAnimator } from '@/components/ExerciseAnimator';
import { IntervalTimer } from '@/components/IntervalTimer';
import { SetLogger } from '@/components/SetLogger';

export function ExerciseDetailScreen({
  route,
  navigation,
}: NativeStackScreenProps<RootStackParamList, 'ExerciseDetail'>): React.JSX.Element {
  useKeepAwake();
  const { theme } = useAppTheme();
  const profile = useAppDataStore((s) => s.profile);
  const recentSets = useAppDataStore((s) => s.recentSets);
  const units = useSettingsStore((s) => s.units);
  const previewGender = useSettingsStore((s) => s.anatomyPreviewGender);
  const setPreviewGender = useSettingsStore((s) => s.setAnatomyPreviewGender);

  const exercise = EXERCISES_BY_ID[route.params.exerciseId];
  if (!exercise) {
    return (
      <ScreenContainer padBottomForTabBar={false}>
        <Text style={[TYPOGRAPHY.h2, { color: theme.textPrimary }]}>Exercise not found.</Text>
        <NeumorphicButton label="Back" onPress={() => navigation.goBack()} />
      </ScreenContainer>
    );
  }

  const effectiveGender = previewGender ?? profile?.gender ?? 'male';
  const history = recentSets.filter((s) => s.exerciseId === exercise.id).slice(0, 8);

  return (
    <ScreenContainer padBottomForTabBar={false}>
      <View style={styles.topRow}>
        <NeumorphicButton
          label="← Back"
          variant="secondary"
          compact
          onPress={() => navigation.goBack()}
        />
        <Badge label={exercise.category} tone="emerald" />
      </View>

      <View style={{ gap: 6 }}>
        <Text style={[TYPOGRAPHY.h1, { color: theme.textPrimary }]}>{exercise.name}</Text>
        <View style={styles.badges}>
          <Badge label={exercise.difficulty} tone="cyan" />
          <Badge label={exercise.equipment} tone="neutral" />
          <Badge
            label={
              exercise.isTimed
                ? `${exercise.defaultSets} sets × ${exercise.defaultDurationSec ?? 40}s`
                : `${exercise.defaultSets} sets × ${exercise.defaultReps} reps`
            }
            tone="emerald"
          />
          <Badge label={`MET ${exercise.metValue}`} tone="amber" />
        </View>
      </View>

      {/* Multi-Frame 3D Human Execution Animator */}
      <NeumorphicCard>
        <View style={[styles.topRow, { marginBottom: 8 }]}>
          <Text style={[TYPOGRAPHY.h3, { color: theme.textPrimary, flex: 1 }]}>
            3D Human Execution & Multi-Angle Form
          </Text>
          <NeumorphicButton
            label="📷 Live AI Form Coach"
            compact
            onPress={() => navigation.navigate('LiveFormCoach', { exerciseId: exercise.id })}
          />
        </View>
        <ExerciseAnimator
          key={exercise.id}
          exerciseId={exercise.id}
          patternId={exercise.movementPattern}
          primaryMuscles={exercise.primaryMuscles}
          secondaryMuscles={exercise.secondaryMuscles}
          genderOverride={effectiveGender}
        />
      </NeumorphicCard>

      {/* Machine, Treadmill & Fit Massager Usage Guide (equipmentSetup) */}
      <NeumorphicCard>
        <View style={[styles.topRow, { marginBottom: 8 }]}>
          <Text style={[TYPOGRAPHY.h3, { color: theme.textPrimary }]}>
            Machine & Equipment Setup Guide
          </Text>
          <Badge label={exercise.equipment} tone="cyan" />
        </View>
        <View style={{ gap: 8 }}>
          <NeumorphicInset>
            <Text style={[TYPOGRAPHY.micro, { color: theme.accent }]}>
              1. SEAT & PAD ADJUSTMENT
            </Text>
            <Text style={[TYPOGRAPHY.body, { color: theme.textPrimary }]}>
              {exercise.equipmentSetup.seatAndPadAdjustment}
            </Text>
          </NeumorphicInset>
          <NeumorphicInset>
            <Text style={[TYPOGRAPHY.micro, { color: theme.cyan }]}>
              2. CONSOLE / INCLINE / SPEED / RESISTANCE
            </Text>
            <Text style={[TYPOGRAPHY.body, { color: theme.textPrimary }]}>
              {exercise.equipmentSetup.consoleOrResistanceConfig}
            </Text>
          </NeumorphicInset>
          <NeumorphicInset>
            <Text style={[TYPOGRAPHY.micro, { color: '#60A5FA' }]}>
              3. GRIP, STANCE & SPINAL ALIGNMENT
            </Text>
            <Text style={[TYPOGRAPHY.body, { color: theme.textPrimary }]}>
              {exercise.equipmentSetup.gripAndStanceCue}
            </Text>
          </NeumorphicInset>
          {exercise.equipmentSetup.safetyWarnings.map((warn, wi) => (
            <NeumorphicInset key={`warn-${wi}`}>
              <Text style={[TYPOGRAPHY.caption, { color: theme.warning, fontWeight: '700' }]}>
                ⚠ Safety Warning: {warn}
              </Text>
            </NeumorphicInset>
          ))}
        </View>
      </NeumorphicCard>

      {/* Gender-Matched Interactive Anatomical Muscle Map */}
      <NeumorphicCard>
        <Text style={[TYPOGRAPHY.h3, { color: theme.textPrimary, marginBottom: 8 }]}>
          Anatomical Muscle Recruitment
        </Text>
        <BodyMap
          gender={effectiveGender}
          onChangeGender={(g) => setPreviewGender(g)}
          primaryMuscles={exercise.primaryMuscles}
          secondaryMuscles={exercise.secondaryMuscles}
          height={295}
        />
        <View style={styles.muscleSummary}>
          <Text style={[TYPOGRAPHY.caption, { color: theme.textSecondary }]}>
            <Text style={{ color: theme.primaryMuscle, fontWeight: '800' }}>Primary Target: </Text>
            {exercise.primaryMuscles.map((m) => MUSCLES[m].name).join(', ')}
          </Text>
          {exercise.secondaryMuscles.length > 0 ? (
            <Text style={[TYPOGRAPHY.caption, { color: theme.textSecondary }]}>
              <Text style={{ color: theme.secondaryMuscle, fontWeight: '800' }}>
                Secondary Stabilizers:{' '}
              </Text>
              {exercise.secondaryMuscles.map((m) => MUSCLES[m].name).join(', ')}
            </Text>
          ) : null}
        </View>
      </NeumorphicCard>

      {/* Set / Rep / Weight & PR Logger */}
      <NeumorphicCard>
        <Text style={[TYPOGRAPHY.h3, { color: theme.textPrimary, marginBottom: 8 }]}>
          Log Set & Track Personal Records
        </Text>
        <SetLogger exercise={exercise} />
      </NeumorphicCard>

      {/* Built-in Rest & HIIT Timer */}
      <NeumorphicCard>
        <Text style={[TYPOGRAPHY.h3, { color: theme.textPrimary, marginBottom: 8 }]}>
          Rest & HIIT Interval Timer
        </Text>
        <IntervalTimer defaultRestSec={exercise.defaultRestSec} exerciseName={exercise.name} />
      </NeumorphicCard>

      {/* Step-by-Step Instructions, Breathing & Common Form Mistakes */}
      <NeumorphicCard>
        <Text style={[TYPOGRAPHY.h3, { color: theme.textPrimary, marginBottom: 8 }]}>
          Step-by-Step Coaching Cues
        </Text>
        <View style={{ gap: 8 }}>
          {exercise.steps.map((step, idx) => (
            <NeumorphicInset key={idx}>
              <Text style={[TYPOGRAPHY.body, { color: theme.textPrimary }]}>
                <Text style={{ color: theme.accent, fontWeight: '800' }}>{idx + 1}. </Text>
                {step}
              </Text>
            </NeumorphicInset>
          ))}
        </View>

        <NeumorphicInset style={{ marginTop: 10 }}>
          <Text style={[TYPOGRAPHY.micro, { color: theme.cyan }]}>BREATHING & BRACING</Text>
          <Text style={[TYPOGRAPHY.body, { color: theme.textSecondary, marginTop: 2 }]}>
            {exercise.breathingCue}
          </Text>
        </NeumorphicInset>

        <Text style={[TYPOGRAPHY.h3, { color: theme.primaryMuscle, marginTop: 14, marginBottom: 6 }]}>
          Common Form Mistakes to Avoid
        </Text>
        <View style={{ gap: 6 }}>
          {exercise.commonMistakes.map((err, idx) => (
            <Text key={idx} style={[TYPOGRAPHY.body, { color: theme.textSecondary }]}>
              <Text style={{ color: theme.primaryMuscle, fontWeight: '800' }}>✕ </Text>
              {err}
            </Text>
          ))}
        </View>
      </NeumorphicCard>

      {history.length > 0 ? (
        <NeumorphicCard>
          <Text style={[TYPOGRAPHY.h3, { color: theme.textPrimary, marginBottom: 8 }]}>
            Recent Logged Sets
          </Text>
          <View style={{ gap: 6 }}>
            {history.map((s) => (
              <NeumorphicInset key={s.id} style={styles.historyRow}>
                <Text style={[TYPOGRAPHY.caption, { color: theme.textSecondary }]}>
                  {s.completedAt.slice(0, 10)} • Set #{s.setNumber}
                </Text>
                <Text style={[TYPOGRAPHY.caption, { color: theme.textPrimary, fontWeight: '800' }]}>
                  {s.weightKg > 0 ? `${formatWeight(s.weightKg, units)} × ` : ''}
                  {s.durationSec > 0 ? `${s.durationSec}s` : `${s.reps} reps`}
                  {s.isPr ? '  🏆 PR' : ''}
                </Text>
              </NeumorphicInset>
            ))}
          </View>
        </NeumorphicCard>
      ) : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  muscleSummary: {
    gap: 4,
    marginTop: 6,
  },
  historyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});
