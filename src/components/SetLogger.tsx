import React, { useState } from 'react';
import { Share, StyleSheet, Text, View } from 'react-native';
import type { ExerciseItem } from '@/data/exercises';
import { useAppTheme } from '@/theme/ThemeProvider';
import { useSettingsStore } from '@/state/settingsStore';
import { useAppDataStore } from '@/state/appDataStore';
import { useSqlDriver } from '@/database/DatabaseProvider';
import { TYPOGRAPHY } from '@/theme/tokens';
import { displayWeightValue, formatWeight, inputWeightToKg } from '@/utils/units';
import { estimateOneRepMax, type PersonalRecordRow } from '@/utils/prs';
import { buildPRCelebrationCard } from '@/utils/gamification';
import { hapticPR, hapticSuccess } from '@/utils/feedback';
import {
  Badge,
  GlassPanel,
  NeumorphicButton,
  NeumorphicInset,
  NumberStepper,
} from './NeumorphicUI';

export function SetLogger({
  exercise,
  onSetLogged,
}: {
  exercise: ExerciseItem;
  onSetLogged?: () => void;
}): React.JSX.Element {
  const { theme } = useAppTheme();
  const db = useSqlDriver();
  const units = useSettingsStore((s) => s.units);
  const recordWorkoutSet = useAppDataStore((s) => s.recordWorkoutSet);
  const allPRs = useAppDataStore((s) => s.allPRs);
  const recentSets = useAppDataStore((s) => s.recentSets);

  const exerciseSets = recentSets.filter((s) => s.exerciseId === exercise.id);
  const exercisePRs = allPRs.filter((p) => p.exerciseId === exercise.id);
  const lastSet = exerciseSets[0];

  const defaultDisplayWeight = lastSet
    ? displayWeightValue(lastSet.weightKg, units)
    : exercise.equipment === 'Bodyweight'
      ? 0
      : units === 'imperial'
        ? 95
        : 40;

  const [weightInput, setWeightInput] = useState<number>(defaultDisplayWeight);
  const [repsInput, setRepsInput] = useState<number>(lastSet?.reps ?? exercise.defaultReps);
  const [durationSec, setDurationSec] = useState<number>(exercise.defaultDurationSec ?? 40);
  const [celebratedPRs, setCelebratedPRs] = useState<PersonalRecordRow[]>([]);

  const nextSetNum =
    exerciseSets.filter((s) => s.completedAt.slice(0, 10) === new Date().toISOString().slice(0, 10))
      .length + 1;

  const weightKgPreview = inputWeightToKg(weightInput, units);
  const e1rmPreview = estimateOneRepMax(weightKgPreview, repsInput);

  const handleLogSet = async (): Promise<void> => {
    const kg = inputWeightToKg(weightInput, units);
    const broken = await recordWorkoutSet(db, {
      exerciseId: exercise.id,
      setNumber: nextSetNum,
      weightKg: Math.round(kg * 100) / 100,
      reps: repsInput,
      durationSec: exercise.isTimed ? durationSec : 0,
    });
    if (broken.length > 0) {
      setCelebratedPRs(broken);
      await hapticPR();
    } else {
      setCelebratedPRs([]);
      await hapticSuccess();
    }
    onSetLogged?.();
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.steppersRow}>
        <NumberStepper
          label={`Load (${units === 'imperial' ? 'lb' : 'kg'})`}
          value={weightInput}
          step={units === 'imperial' ? 5 : 2.5}
          min={0}
          max={units === 'imperial' ? 1100 : 500}
          onChange={setWeightInput}
        />
        {exercise.isTimed ? (
          <NumberStepper
            label="Duration (s)"
            value={durationSec}
            step={5}
            min={10}
            max={600}
            onChange={setDurationSec}
          />
        ) : (
          <NumberStepper
            label="Reps"
            value={repsInput}
            step={1}
            min={1}
            max={100}
            onChange={setRepsInput}
          />
        )}
      </View>

      {weightKgPreview > 0 && !exercise.isTimed ? (
        <Text style={[TYPOGRAPHY.caption, { color: theme.textMuted }]}>
          Est. 1-Rep Max (Epley):{' '}
          <Text style={{ color: theme.cyan, fontWeight: '700' }}>
            {formatWeight(e1rmPreview, units)}
          </Text>
        </Text>
      ) : null}

      <NeumorphicButton
        label={`Complete Set #${nextSetNum}`}
        onPress={() => {
          void handleLogSet();
        }}
      />

      {celebratedPRs.length > 0 ? (
        <GlassPanel>
          {(() => {
            const card = buildPRCelebrationCard(exercise.id, celebratedPRs);
            if (!card) return null;
            return (
              <View style={{ gap: 8 }}>
                <View style={styles.prHeaderRow}>
                  <Text style={[TYPOGRAPHY.h3, { color: theme.secondaryMuscle, flex: 1 }]}>
                    🏆 {card.headline}
                  </Text>
                  <Badge label={`+${card.xpAwarded} XP`} tone="emerald" />
                </View>
                <Text style={[TYPOGRAPHY.body, { color: theme.textPrimary, fontWeight: '700' }]}>
                  {card.exerciseName}
                </Text>
                <View style={styles.prRow}>
                  {card.recordBadges.map((b, i) => (
                    <Badge key={i} label={b} tone="amber" />
                  ))}
                </View>
                <NeumorphicInset>
                  <Text style={[TYPOGRAPHY.caption, { color: theme.textSecondary }]}>
                    {card.shareMessage}
                  </Text>
                </NeumorphicInset>
                <NeumorphicButton
                  label="Share PR Achievement Card ↗"
                  variant="secondary"
                  compact
                  onPress={() => {
                    void Share.share({ message: card.shareMessage }).catch(() => {});
                  }}
                />
              </View>
            );
          })()}
        </GlassPanel>
      ) : null}

      {exercisePRs.length > 0 ? (
        <View style={styles.prRow}>
          {exercisePRs.map((pr) => (
            <Badge
              key={pr.recordType}
              tone="amber"
              label={
                pr.recordType === 'heaviest_weight'
                  ? `Best Load: ${formatWeight(pr.weightKg, units)}`
                  : pr.recordType === 'best_e1rm'
                    ? `e1RM: ${formatWeight(pr.value, units)}`
                    : pr.recordType === 'max_reps'
                      ? `Max Reps: ${pr.value}`
                      : `Top Vol: ${Math.round(pr.value)} kg`
              }
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 10,
  },
  steppersRow: {
    flexDirection: 'row',
    gap: 10,
  },
  prBanner: {
    borderWidth: 1.5,
  },
  prHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  prRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
});
