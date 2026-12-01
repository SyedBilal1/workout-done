import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@/navigation/types';
import type { MovementPatternId } from '@/data/movementPatterns';
import type { MuscleId } from '@/data/muscles';
import type { Gender } from '@/utils/biometrics';
import '@/data/completeWorkouts';
import { resolve3DExercise } from '@/data/anatomicalExercises3D';
import {
  ANATOMICAL_MUSCLE_META,
  type AnatomicalExercise3D,
  type AnatomicalMuscleId,
} from '@/types/biomechanics3D';
import { useAppTheme } from '@/theme/ThemeProvider';
import { useAppDataStore } from '@/state/appDataStore';
import { useSettingsStore } from '@/state/settingsStore';
import { RADII, TYPOGRAPHY } from '@/theme/tokens';
import { hapticSelection } from '@/utils/feedback';
import { ExerciseViewport3D } from './three/ExerciseViewport3D';

const CATALOG_MUSCLE_TO_3D: Record<MuscleId, AnatomicalMuscleId[]> = {
  chest_upper: ['pectorals', 'anteriorDeltoids'],
  chest_mid: ['pectorals'],
  front_delts: ['anteriorDeltoids'],
  side_delts: ['lateralDeltoids'],
  rear_delts: ['posteriorDeltoids'],
  traps: ['upperTraps'],
  lats: ['latissimusDorsi'],
  mid_back: ['upperTraps', 'latissimusDorsi'],
  lower_back: ['erectorSpinae'],
  biceps: ['biceps'],
  triceps: ['triceps'],
  forearms: ['forearms'],
  abs: ['rectusAbdominis'],
  obliques: ['obliques'],
  hip_flexors: ['hipFlexors'],
  glutes: ['glutes'],
  quads: ['quadriceps'],
  hamstrings: ['hamstrings'],
  adductors: ['quadriceps', 'hamstrings'],
  calves: ['calves'],
  cardio_system: ['rectusAbdominis', 'quadriceps', 'calves'],
};

function mapCatalogMuscles(ids: MuscleId[]): AnatomicalMuscleId[] {
  const out = new Set<AnatomicalMuscleId>();
  for (const id of ids) {
    const mapped = CATALOG_MUSCLE_TO_3D[id] ?? [];
    for (const m of mapped) out.add(m);
  }
  return Array.from(out);
}

export function ExerciseAnimator({
  exerciseId,
  patternId,
  primaryMuscles = [],
  secondaryMuscles = [],
  genderOverride,
}: {
  exerciseId?: string;
  patternId: MovementPatternId;
  primaryMuscles?: MuscleId[];
  secondaryMuscles?: MuscleId[];
  genderOverride?: Gender;
}): React.JSX.Element {
  const { theme } = useAppTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const profileGender = useAppDataStore((s) => s.profile?.gender);
  const previewGender = useSettingsStore((s) => s.anatomyPreviewGender);
  const setPreviewGender = useSettingsStore((s) => s.setAnatomyPreviewGender);

  const gender: Gender = genderOverride ?? previewGender ?? profileGender ?? 'male';
  const [selectedMuscle, setSelectedMuscle] = useState<AnatomicalMuscleId | null>(null);

  const baseExercise3D = useMemo(
    () => resolve3DExercise(exerciseId, patternId),
    [exerciseId, patternId],
  );

  const customizedExercise3D = useMemo<AnatomicalExercise3D>(() => {
    const mappedPrimary = mapCatalogMuscles(primaryMuscles);
    const mappedSecondary = mapCatalogMuscles(secondaryMuscles).filter(
      (m) => !mappedPrimary.includes(m),
    );
    return {
      ...baseExercise3D,
      primaryMuscles: mappedPrimary.length > 0 ? mappedPrimary : baseExercise3D.primaryMuscles,
      secondaryMuscles:
        mappedSecondary.length > 0 ? mappedSecondary : baseExercise3D.secondaryMuscles,
    };
  }, [baseExercise3D, primaryMuscles, secondaryMuscles]);

  const inspected = selectedMuscle ? ANATOMICAL_MUSCLE_META[selectedMuscle] : null;

  return (
    <View style={styles.root}>
      <View style={styles.topUtilityRow}>
        <View style={styles.genderToggle}>
          {(['male', 'female'] as const).map((g) => {
            const active = gender === g;
            return (
              <Pressable
                key={g}
                onPress={() => {
                  void hapticSelection();
                  setPreviewGender(g);
                }}
                style={[
                  styles.genderBtn,
                  {
                    backgroundColor: active ? '#3B82F6' : theme.inset,
                    borderColor: active ? '#3B82F6' : theme.divider,
                  },
                ]}
              >
                <Text
                  style={[
                    TYPOGRAPHY.micro,
                    { color: active ? '#FFFFFF' : theme.textSecondary, fontWeight: '800' },
                  ]}
                >
                  {g === 'male' ? '♂ Male 3D' : '♀ Female 3D'}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Pressable
          onPress={() => {
            void hapticSelection();
            navigation.navigate('Exercise3DPlayer', { exercise3DId: baseExercise3D.id });
          }}
          style={[
            styles.studioBtn,
            { borderColor: '#3B82F6', backgroundColor: 'rgba(59,130,246,0.16)' },
          ]}
        >
          <Text style={[TYPOGRAPHY.micro, { color: '#60A5FA', fontWeight: '800' }]}>
            Full 3D Studio ↗
          </Text>
        </Pressable>
      </View>

      <ExerciseViewport3D
        exercise={customizedExercise3D}
        gender={gender}
        selectedMuscle={selectedMuscle}
        onSelectMuscle={(m) => {
          void hapticSelection();
          setSelectedMuscle(m);
        }}
        height={360}
      />

      {inspected ? (
        <View
          style={[
            styles.inspectBanner,
            { backgroundColor: theme.inset, borderColor: '#3B82F6' },
          ]}
        >
          <Text style={[TYPOGRAPHY.caption, { color: theme.textPrimary, fontWeight: '800' }]}>
            {inspected.name}{' '}
            <Text style={{ color: '#60A5FA', fontWeight: '600' }}>
              ({inspected.scientificName})
            </Text>
          </Text>
          <Text style={[TYPOGRAPHY.micro, { color: theme.textSecondary }]}>
            {inspected.originInsertion} — {inspected.biomechanicalRole}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: 10,
  },
  topUtilityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  genderToggle: {
    flexDirection: 'row',
    gap: 6,
  },
  genderBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  studioBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  inspectBanner: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADII.md,
    borderWidth: 1,
    gap: 2,
  },
});
