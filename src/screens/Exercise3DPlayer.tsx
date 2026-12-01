import React, { useEffect, useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type {
  NativeStackNavigationProp,
  NativeStackScreenProps,
} from '@react-navigation/native-stack';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import type { RootStackParamList } from '@/navigation/types';
import '@/data/completeWorkouts';
import {
  ANATOMICAL_EXERCISES_3D,
  ANATOMICAL_EXERCISES_3D_BY_ID,
  EXERCISE_3D_CATEGORIES,
} from '@/data/anatomicalExercises3D';
import { voiceCoach } from '@/utils/voiceCoach';
import {
  ANATOMICAL_MUSCLE_META,
  type AnatomicalMuscleId,
  type Exercise3DCategory,
} from '@/types/biomechanics3D';
import type { Gender } from '@/utils/biometrics';
import { useAppTheme } from '@/theme/ThemeProvider';
import { useAppDataStore } from '@/state/appDataStore';
import { useSettingsStore } from '@/state/settingsStore';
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
import { ExerciseViewport3D } from '@/components/three/ExerciseViewport3D';
import { hapticSelection } from '@/utils/feedback';

export function Exercise3DPlayer({
  initialExerciseId,
  onClose,
}: {
  initialExerciseId?: string;
  onClose?: () => void;
}): React.JSX.Element {
  useEffect(() => {
    if (Platform.OS === 'web') return;
    const tag = 'exercise-3d-player';
    void activateKeepAwakeAsync(tag).catch(() => {});
    return () => {
      void deactivateKeepAwake(tag).catch(() => {});
    };
  }, []);
  const { theme } = useAppTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const profileGender = useAppDataStore((s) => s.profile?.gender);
  const previewGender = useSettingsStore((s) => s.anatomyPreviewGender);
  const setPreviewGender = useSettingsStore((s) => s.setAnatomyPreviewGender);

  const gender: Gender = previewGender ?? profileGender ?? 'male';

  const [selectedCategory, setSelectedCategory] = useState<'All' | Exercise3DCategory>('All');
  const [selectedId, setSelectedId] = useState<string>(
    initialExerciseId && ANATOMICAL_EXERCISES_3D_BY_ID[initialExerciseId]
      ? initialExerciseId
      : ANATOMICAL_EXERCISES_3D[0]!.id,
  );
  const [inspectedMuscle, setInspectedMuscle] = useState<AnatomicalMuscleId | null>(null);
  const [voicePacing, setVoicePacing] = useState<boolean>(false);
  const [lastSpokenCue, setLastSpokenCue] = useState<string>('');

  useEffect(() => {
    return () => {
      voiceCoach.stopAll();
    };
  }, []);

  const filteredList = useMemo(() => {
    if (selectedCategory === 'All') return ANATOMICAL_EXERCISES_3D;
    return ANATOMICAL_EXERCISES_3D.filter((e) => e.category === selectedCategory);
  }, [selectedCategory]);

  const activeExercise = useMemo(
    () => ANATOMICAL_EXERCISES_3D_BY_ID[selectedId] ?? filteredList[0] ?? ANATOMICAL_EXERCISES_3D[0]!,
    [selectedId, filteredList],
  );

  const activeInspectedId: AnatomicalMuscleId =
    inspectedMuscle &&
    (activeExercise.primaryMuscles.includes(inspectedMuscle) ||
      activeExercise.secondaryMuscles.includes(inspectedMuscle) ||
      ANATOMICAL_MUSCLE_META[inspectedMuscle])
      ? inspectedMuscle
      : activeExercise.primaryMuscles[0]!;

  const inspectedMeta = ANATOMICAL_MUSCLE_META[activeInspectedId];
  const isPrimaryInspected = activeExercise.primaryMuscles.includes(activeInspectedId);
  const isSecondaryInspected =
    !isPrimaryInspected && activeExercise.secondaryMuscles.includes(activeInspectedId);

  return (
    <ScreenContainer padBottomForTabBar={false}>
      {/* Top Bar */}
      <View style={styles.topRow}>
        {onClose ? (
          <NeumorphicButton label="← Back" variant="secondary" compact onPress={onClose} />
        ) : null}
        <Badge label={`${ANATOMICAL_EXERCISES_3D.length} 3D RIGGED EXERCISES`} tone="cyan" />
      </View>

      <View style={{ gap: 4 }}>
        <Text style={[TYPOGRAPHY.h1, { color: theme.textPrimary }]}>
          3D Biomechanics & Muscle Studio
        </Text>
        <Text style={[TYPOGRAPHY.caption, { color: theme.textSecondary }]}>
          Real-time WebGL sculpted anatomy • Exact equipment contact • Tap any 3D muscle to inspect
        </Text>
      </View>

      {/* Male / Female 3D Model Toggle */}
      <SegmentedControl<Gender>
        options={[
          { value: 'male', label: 'Male 3D Model' },
          { value: 'female', label: 'Female 3D Model' },
        ]}
        value={gender}
        onChange={(g) => setPreviewGender(g)}
      />

      {/* Category Filter Strip */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ flexGrow: 0 }}
        contentContainerStyle={styles.catRow}
      >
        {(['All', ...EXERCISE_3D_CATEGORIES] as const).map((cat) => {
          const active = cat === selectedCategory;
          return (
            <Pressable
              key={cat}
              onPress={() => {
                void hapticSelection();
                setSelectedCategory(cat);
                const list =
                  cat === 'All'
                    ? ANATOMICAL_EXERCISES_3D
                    : ANATOMICAL_EXERCISES_3D.filter((e) => e.category === cat);
                if (list[0] && !list.some((x) => x.id === selectedId)) {
                  setSelectedId(list[0].id);
                  setInspectedMuscle(null);
                }
              }}
              style={[
                styles.catChip,
                {
                  backgroundColor: active ? '#3B82F6' : theme.card,
                  borderColor: active ? '#3B82F6' : theme.divider,
                },
              ]}
            >
              <Text
                style={[
                  TYPOGRAPHY.caption,
                  { color: active ? '#FFFFFF' : theme.textSecondary, fontWeight: active ? '800' : '600' },
                ]}
              >
                {cat}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Horizontal Exercise Selector Pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ flexGrow: 0 }}
        contentContainerStyle={styles.exPickerRow}
      >
        {filteredList.map((ex, i) => {
          const sel = ex.id === activeExercise.id;
          return (
            <Pressable
              key={ex.id}
              onPress={() => {
                void hapticSelection();
                setSelectedId(ex.id);
                setInspectedMuscle(null);
              }}
              style={[
                styles.exCardChip,
                {
                  backgroundColor: sel ? 'rgba(59, 130, 246, 0.20)' : theme.inset,
                  borderColor: sel ? '#3B82F6' : theme.divider,
                },
              ]}
            >
              <Text style={[TYPOGRAPHY.micro, { color: sel ? '#60A5FA' : theme.textMuted }]}>
                #{i + 1} • {ex.category}
              </Text>
              <Text
                numberOfLines={1}
                style={[
                  TYPOGRAPHY.caption,
                  { color: theme.textPrimary, fontWeight: sel ? '800' : '600' },
                ]}
              >
                {ex.name}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Active Exercise Header + Real-Time 3D Viewport */}
      <NeumorphicCard>
        <View style={{ marginBottom: 10, gap: 2 }}>
          <Text style={[TYPOGRAPHY.h2, { color: theme.textPrimary }]}>{activeExercise.name}</Text>
          <Text style={[TYPOGRAPHY.caption, { color: theme.cyan }]}>{activeExercise.subtitle}</Text>
        </View>

        <ExerciseViewport3D
          exercise={activeExercise}
          gender={gender}
          selectedMuscle={activeInspectedId}
          onSelectMuscle={(m) => {
            void hapticSelection();
            setInspectedMuscle(m);
          }}
          height={380}
        />

        {/* Voice Coach Tempo Pacer + Live Camera AI Form Coach Bar */}
        <View style={[styles.topRow, { marginTop: 10 }]}>
          <NeumorphicButton
            label={voicePacing ? '🔇 Stop Voice Pacer' : '🔊 Start Voice Tempo Coach'}
            variant={voicePacing ? 'danger' : 'secondary'}
            compact
            onPress={() => {
              void hapticSelection();
              if (voicePacing) {
                voiceCoach.stopAll();
                setVoicePacing(false);
                setLastSpokenCue('');
              } else {
                setVoicePacing(true);
                voiceCoach.startTempoCadenceLoop({
                  exerciseName: activeExercise.name,
                  targetReps: 10,
                  onTick: (cue) => setLastSpokenCue(cue),
                });
              }
            }}
          />
          <NeumorphicButton
            label="📷 Live AI Form Coach"
            compact
            onPress={() => {
              voiceCoach.stopAll();
              setVoicePacing(false);
              navigation.navigate('LiveFormCoach', { exerciseId: activeExercise.id });
            }}
          />
        </View>
        {lastSpokenCue ? (
          <Text
            style={[
              TYPOGRAPHY.caption,
              { color: theme.cyan, fontWeight: '800', marginTop: 6, textAlign: 'center' },
            ]}
          >
            🎙 Voice Coach: “{lastSpokenCue}”
          </Text>
        ) : null}
      </NeumorphicCard>

      {/* Machine, Treadmill & Fit Massager Usage Guide (equipmentSetup) */}
      {activeExercise.equipmentSetup ? (
        <NeumorphicCard>
          <View style={[styles.topRow, { marginBottom: 8 }]}>
            <Text style={[TYPOGRAPHY.h3, { color: theme.textPrimary }]}>
              Machine & Equipment Setup Guide
            </Text>
            <Badge label="STEP-BY-STEP SETUP" tone="emerald" />
          </View>
          <View style={{ gap: 8 }}>
            <NeumorphicInset>
              <Text style={[TYPOGRAPHY.micro, { color: theme.accent }]}>
                1. SEAT & PAD ADJUSTMENT
              </Text>
              <Text style={[TYPOGRAPHY.body, { color: theme.textPrimary }]}>
                {activeExercise.equipmentSetup.seatAndPadAdjustment}
              </Text>
            </NeumorphicInset>
            <NeumorphicInset>
              <Text style={[TYPOGRAPHY.micro, { color: theme.cyan }]}>
                2. CONSOLE / INCLINE / RESISTANCE CONFIG
              </Text>
              <Text style={[TYPOGRAPHY.body, { color: theme.textPrimary }]}>
                {activeExercise.equipmentSetup.consoleOrResistanceConfig}
              </Text>
            </NeumorphicInset>
            <NeumorphicInset>
              <Text style={[TYPOGRAPHY.micro, { color: '#60A5FA' }]}>
                3. GRIP, STANCE & SPINAL ALIGNMENT
              </Text>
              <Text style={[TYPOGRAPHY.body, { color: theme.textPrimary }]}>
                {activeExercise.equipmentSetup.gripAndStanceCue}
              </Text>
            </NeumorphicInset>
            {activeExercise.equipmentSetup.safetyWarnings.map((warn, wi) => (
              <NeumorphicInset key={`warn-${wi}`}>
                <Text style={[TYPOGRAPHY.caption, { color: theme.warning, fontWeight: '700' }]}>
                  ⚠ Safety Cue: {warn}
                </Text>
              </NeumorphicInset>
            ))}
          </View>
        </NeumorphicCard>
      ) : null}

      {/* Interactive Muscle Tap-to-Inspect Card */}
      <GlassPanel>
        <Text style={[TYPOGRAPHY.h3, { color: theme.textPrimary, marginBottom: 8 }]}>
          Active 3D Muscle Recruitment (Tap 3D Mesh or Tag)
        </Text>

        <View style={styles.muscleTagsWrap}>
          {activeExercise.primaryMuscles.map((m) => {
            const active = activeInspectedId === m;
            return (
              <Pressable
                key={m}
                onPress={() => {
                  void hapticSelection();
                  setInspectedMuscle(m);
                }}
                style={[
                  styles.muscleTag,
                  {
                    backgroundColor: active ? '#2563EB' : 'rgba(59, 130, 246, 0.18)',
                    borderColor: '#3B82F6',
                  },
                ]}
              >
                <Text
                  style={[
                    TYPOGRAPHY.micro,
                    { color: active ? '#FFFFFF' : '#60A5FA', fontWeight: '800' },
                  ]}
                >
                  ● {ANATOMICAL_MUSCLE_META[m].name}
                </Text>
              </Pressable>
            );
          })}
          {activeExercise.secondaryMuscles.map((m) => {
            const active = activeInspectedId === m;
            return (
              <Pressable
                key={m}
                onPress={() => {
                  void hapticSelection();
                  setInspectedMuscle(m);
                }}
                style={[
                  styles.muscleTag,
                  {
                    backgroundColor: active ? '#6366F1' : 'rgba(129, 140, 248, 0.16)',
                    borderColor: '#818CF8',
                  },
                ]}
              >
                <Text
                  style={[
                    TYPOGRAPHY.micro,
                    { color: active ? '#FFFFFF' : '#A5B4FC', fontWeight: '700' },
                  ]}
                >
                  ○ {ANATOMICAL_MUSCLE_META[m].name}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <NeumorphicInset style={{ marginTop: 10, gap: 4 }}>
          <View style={styles.topRow}>
            <Text style={[TYPOGRAPHY.h3, { color: theme.textPrimary, flex: 1 }]}>
              {inspectedMeta.name}
            </Text>
            <View
              style={[
                styles.rolePill,
                {
                  backgroundColor: isPrimaryInspected
                    ? 'rgba(59, 130, 246, 0.22)'
                    : isSecondaryInspected
                      ? 'rgba(129, 140, 248, 0.22)'
                      : theme.card,
                  borderColor: isPrimaryInspected
                    ? '#3B82F6'
                    : isSecondaryInspected
                      ? '#818CF8'
                      : theme.divider,
                },
              ]}
            >
              <Text
                style={[
                  TYPOGRAPHY.micro,
                  {
                    color: isPrimaryInspected
                      ? '#60A5FA'
                      : isSecondaryInspected
                        ? '#A5B4FC'
                        : theme.textSecondary,
                  },
                ]}
              >
                {isPrimaryInspected
                  ? 'PRIMARY TARGET (#3B82F6)'
                  : isSecondaryInspected
                    ? 'SECONDARY STABILIZER (#818CF8)'
                    : 'ANATOMICAL SYNERGIST'}
              </Text>
            </View>
          </View>
          <Text style={[TYPOGRAPHY.micro, { color: theme.cyan }]}>
            {inspectedMeta.scientificName} • {inspectedMeta.originInsertion}
          </Text>
          <Text style={[TYPOGRAPHY.caption, { color: theme.textSecondary }]}>
            {inspectedMeta.biomechanicalRole}
          </Text>
        </NeumorphicInset>
      </GlassPanel>

      {/* Step-by-Step Biomechanical Form Cues */}
      <NeumorphicCard>
        <Text style={[TYPOGRAPHY.h3, { color: theme.textPrimary, marginBottom: 8 }]}>
          Biomechanical Execution Cues
        </Text>
        <View style={{ gap: 8 }}>
          {activeExercise.formCues.map((cue, idx) => (
            <NeumorphicInset key={idx}>
              <Text style={[TYPOGRAPHY.body, { color: theme.textPrimary }]}>
                <Text style={{ color: '#3B82F6', fontWeight: '800' }}>{idx + 1}. </Text>
                {cue}
              </Text>
            </NeumorphicInset>
          ))}
        </View>
      </NeumorphicCard>
    </ScreenContainer>
  );
}

export function Exercise3DPlayerScreen({
  route,
  navigation,
}: NativeStackScreenProps<RootStackParamList, 'Exercise3DPlayer'>): React.JSX.Element {
  return (
    <Exercise3DPlayer
      initialExerciseId={route.params?.exercise3DId}
      onClose={() => navigation.goBack()}
    />
  );
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  catRow: {
    gap: 8,
    paddingVertical: 2,
  },
  catChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  exPickerRow: {
    gap: 8,
    paddingVertical: 2,
  },
  exCardChip: {
    width: 196,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADII.md,
    borderWidth: 1,
    gap: 2,
  },
  muscleTagsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  muscleTag: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  rolePill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
});
