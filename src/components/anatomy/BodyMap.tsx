import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { MUSCLES, type AnatomicalView, type MuscleId } from '@/data/muscles';
import type { Gender } from '@/utils/biometrics';
import { useAppTheme } from '@/theme/ThemeProvider';
import { SEMANTIC_ACCENTS, TYPOGRAPHY } from '@/theme/tokens';
import {
  FEMALE_BACK_ANATOMY,
  FEMALE_FRONT_ANATOMY,
  MALE_BACK_ANATOMY,
  MALE_FRONT_ANATOMY,
  mirrorPathAcrossX,
  type AnatomicalSilhouette,
} from './anatomyPaths';
import { Badge, NeumorphicInset, SegmentedControl } from '../NeumorphicUI';
import { hapticSelection } from '@/utils/feedback';

function getSilhouette(gender: Gender, view: AnatomicalView): AnatomicalSilhouette {
  if (gender === 'female') {
    return view === 'front' ? FEMALE_FRONT_ANATOMY : FEMALE_BACK_ANATOMY;
  }
  return view === 'front' ? MALE_FRONT_ANATOMY : MALE_BACK_ANATOMY;
}

export function BodyMap({
  gender,
  onChangeGender,
  primaryMuscles,
  secondaryMuscles,
  initialView,
  height = 310,
  showControls = true,
}: {
  gender: Gender;
  onChangeGender?: (g: Gender) => void;
  primaryMuscles: MuscleId[];
  secondaryMuscles: MuscleId[];
  initialView?: AnatomicalView;
  height?: number;
  showControls?: boolean;
}): React.JSX.Element {
  const { theme } = useAppTheme();

  // Automatically select Anterior vs Posterior based on active primary muscles, while allowing manual toggle
  const muscleSig = `${initialView ?? 'auto'}:${primaryMuscles.join(',')}`;
  const inferredInitial: AnatomicalView = useMemo(() => {
    if (initialView) return initialView;
    const first = primaryMuscles[0];
    if (!first) return 'front';
    return MUSCLES[first].views[0] ?? 'front';
  }, [initialView, primaryMuscles]);

  const [manualState, setManualState] = useState<{
    sig: string;
    view?: AnatomicalView;
    inspected?: MuscleId | null;
  }>({ sig: muscleSig });

  const view: AnatomicalView =
    manualState.sig === muscleSig && manualState.view ? manualState.view : inferredInitial;
  const inspectedMuscle: MuscleId | null =
    manualState.sig === muscleSig && manualState.inspected !== undefined
      ? manualState.inspected
      : (primaryMuscles[0] ?? null);

  const setView = (nextView: AnatomicalView): void => {
    setManualState((prev) => ({
      sig: muscleSig,
      view: nextView,
      inspected: prev.sig === muscleSig ? prev.inspected : (primaryMuscles[0] ?? null),
    }));
  };

  const setInspectedMuscle = (nextMuscle: MuscleId): void => {
    setManualState((prev) => ({
      sig: muscleSig,
      view: prev.sig === muscleSig ? prev.view : inferredInitial,
      inspected: nextMuscle,
    }));
  };

  const primarySet = useMemo(() => new Set(primaryMuscles), [primaryMuscles]);
  const secondarySet = useMemo(() => new Set(secondaryMuscles), [secondaryMuscles]);

  const model = getSilhouette(gender, view);
  const svgWidth = Math.round((height * 200) / 440);

  const inspectedDef = inspectedMuscle ? MUSCLES[inspectedMuscle] : null;
  const inspectedRole = inspectedMuscle
    ? primarySet.has(inspectedMuscle)
      ? 'Primary Target Mover'
      : secondarySet.has(inspectedMuscle)
        ? 'Secondary Stabilizer'
        : 'Unloaded / Neutral'
    : null;

  return (
    <View style={styles.container}>
      {showControls ? (
        <View style={styles.controlsRow}>
          <View style={styles.flex}>
            <SegmentedControl<AnatomicalView>
              options={[
                { value: 'front', label: 'Anterior' },
                { value: 'back', label: 'Posterior' },
              ]}
              value={view}
              onChange={setView}
            />
          </View>
          {onChangeGender ? (
            <View style={styles.flex}>
              <SegmentedControl<Gender>
                options={[
                  { value: 'male', label: 'Male SVG' },
                  { value: 'female', label: 'Female SVG' },
                ]}
                value={gender}
                onChange={onChangeGender}
              />
            </View>
          ) : null}
        </View>
      ) : null}

      <View style={styles.svgStage}>
        <Svg width={svgWidth} height={height} viewBox="0 0 200 440">
          {/* Base anatomical silhouette (left + mirrored right + head/neck) */}
          <Path
            d={model.headAndNeckD}
            fill={theme.anatomyBase}
            stroke={theme.anatomyOutline}
            strokeWidth={1.3}
          />
          <Path
            d={model.halfSilhouetteLeftD}
            fill={theme.anatomyBase}
            stroke={theme.anatomyOutline}
            strokeWidth={1.3}
          />
          <Path
            d={mirrorPathAcrossX(model.halfSilhouetteLeftD)}
            fill={theme.anatomyBase}
            stroke={theme.anatomyOutline}
            strokeWidth={1.3}
          />

          {/* Muscle regions */}
          {model.regions.map((region) => {
            const isPrimary = primarySet.has(region.muscleId);
            const isSecondary = !isPrimary && secondarySet.has(region.muscleId);
            const isSelected = inspectedMuscle === region.muscleId;

            const fill = isPrimary
              ? SEMANTIC_ACCENTS.crimson
              : isSecondary
                ? SEMANTIC_ACCENTS.amber
                : theme.mode === 'dark'
                  ? '#334155'
                  : '#94A3B8';
            const fillOpacity = isPrimary ? 0.94 : isSecondary ? 0.88 : 0.42;
            const stroke = isSelected ? '#FFFFFF' : theme.anatomyOutline;
            const strokeW = isSelected ? 1.8 : 0.9;

            const handleTap = (): void => {
              void hapticSelection();
              setInspectedMuscle(region.muscleId);
            };

            return (
              <React.Fragment key={`${view}-${region.muscleId}`}>
                <Path
                  d={region.d}
                  fill={fill}
                  fillOpacity={fillOpacity}
                  stroke={stroke}
                  strokeWidth={strokeW}
                  onPress={handleTap}
                />
                {region.mirror ? (
                  <Path
                    d={mirrorPathAcrossX(region.d)}
                    fill={fill}
                    fillOpacity={fillOpacity}
                    stroke={stroke}
                    strokeWidth={strokeW}
                    onPress={handleTap}
                  />
                ) : null}
              </React.Fragment>
            );
          })}
        </Svg>
      </View>

      <View style={styles.legendRow}>
        <View style={styles.legendItem}>
          <View style={[styles.swatch, { backgroundColor: SEMANTIC_ACCENTS.crimson }]} />
          <Text style={[TYPOGRAPHY.caption, { color: theme.textSecondary }]}>
            Primary (#EF4444)
          </Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.swatch, { backgroundColor: SEMANTIC_ACCENTS.amber }]} />
          <Text style={[TYPOGRAPHY.caption, { color: theme.textSecondary }]}>
            Stabilizer (#F59E0B)
          </Text>
        </View>
      </View>

      {inspectedDef ? (
        <NeumorphicInset style={styles.inspectorBox}>
          <View style={styles.inspectorHeader}>
            <Text style={[TYPOGRAPHY.h3, { color: theme.textPrimary, flex: 1 }]}>
              {inspectedDef.name}
            </Text>
            <Badge
              label={inspectedRole ?? 'Muscle'}
              tone={
                inspectedMuscle && primarySet.has(inspectedMuscle)
                  ? 'crimson'
                  : inspectedMuscle && secondarySet.has(inspectedMuscle)
                    ? 'amber'
                    : 'neutral'
              }
            />
          </View>
          <Text style={[TYPOGRAPHY.micro, { color: theme.cyan, marginTop: 2 }]}>
            {inspectedDef.scientificName}
          </Text>
          <Text style={[TYPOGRAPHY.caption, { color: theme.textSecondary, marginTop: 4 }]}>
            {inspectedDef.roleSummary}
          </Text>
        </NeumorphicInset>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
  },
  controlsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  flex: {
    flex: 1,
  },
  svgStage: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 18,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  swatch: {
    width: 11,
    height: 11,
    borderRadius: 3,
  },
  inspectorBox: {
    marginTop: 2,
  },
  inspectorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
});
