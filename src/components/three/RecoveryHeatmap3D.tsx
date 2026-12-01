import React, { useMemo, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Unified3DCanvas } from './FiberCanvas';
import { AnatomicalBody3D } from './AnatomicalBody3D';
import type { AnatomicalMuscleId, JointId, Vec3Tuple } from '@/types/biomechanics3D';
import { ALL_JOINT_IDS } from '@/utils/biomechanicsEngine';
import {
  ALL_ANATOMICAL_MUSCLE_IDS,
  computeMuscleRecoveryReport,
  generateSmartFreshWorkout,
} from '@/utils/gamification';
import type { ComprehensiveWorkoutCategory } from '@/data/completeWorkouts';
import type { WorkoutSetRow } from '@/database/repositories';
import type { Gender } from '@/utils/biometrics';
import { useAppTheme } from '@/theme/ThemeProvider';
import { RADII, TYPOGRAPHY } from '@/theme/tokens';
import { Badge, NeumorphicButton, NeumorphicInset } from '@/components/NeumorphicUI';
import { hapticSelection, hapticSuccess } from '@/utils/feedback';

export interface RecoveryHeatmap3DProps {
  recentSets: WorkoutSetRow[];
  gender: Gender;
  onStartFreshWorkout?: (category: ComprehensiveWorkoutCategory, exerciseIds: string[]) => void;
}

const STANDING_ANATOMICAL_JOINTS: Record<JointId, Vec3Tuple> = (() => {
  const map = {} as Record<JointId, Vec3Tuple>;
  for (const j of ALL_JOINT_IDS) {
    map[j] = [0, 0, 0];
  }
  map.shoulderL = [0, 0, 0.22];
  map.shoulderR = [0, 0, -0.22];
  map.elbowL = [-0.15, 0, 0];
  map.elbowR = [-0.15, 0, 0];
  map.hipL = [0, 0, 0.05];
  map.hipR = [0, 0, -0.05];
  return map;
})();

export function RecoveryHeatmap3D({
  recentSets,
  gender,
  onStartFreshWorkout,
}: RecoveryHeatmap3DProps): React.JSX.Element {
  const { theme } = useAppTheme();
  const isDark = theme.mode === 'dark';

  const [yawDeg, setYawDeg] = useState<number>(22); // Default 3/4 anterior view
  const [selectedMuscle, setSelectedMuscle] = useState<AnatomicalMuscleId>('pectorals');
  const [enable3DCanvas, setEnable3DCanvas] = useState<boolean>(Platform.OS === 'web');

  const report = useMemo(() => computeMuscleRecoveryReport(recentSets), [recentSets]);
  const smartWorkout = useMemo(() => generateSmartFreshWorkout(recentSets), [recentSets]);

  const inspected = report.byMuscle[selectedMuscle];
  const rootRotRad: Vec3Tuple = [0, (yawDeg * Math.PI) / 180, 0];

  return (
    <View style={styles.root}>
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Text style={[TYPOGRAPHY.h3, { color: theme.textPrimary }]}>
            3D Muscle Recovery & Readiness Map
          </Text>
          <Text style={[TYPOGRAPHY.caption, { color: theme.textSecondary }]}>
            48–72h physiological recovery • Tap any muscle to inspect
          </Text>
        </View>
        <Badge label={`${report.averageReadinessPct}% Ready`} tone="emerald" />
      </View>

      {Platform.OS !== 'web' ? (
        <Pressable
          onPress={() => {
            void hapticSelection();
            setEnable3DCanvas((v) => !v);
          }}
          style={[
            styles.angleChip,
            {
              backgroundColor: enable3DCanvas ? theme.accentSoft : theme.inset,
              borderColor: enable3DCanvas ? theme.accent : theme.divider,
            },
          ]}
        >
          <Text style={[TYPOGRAPHY.micro, { color: theme.accent, fontWeight: '800' }]}>
            {enable3DCanvas
              ? '✓ 3D WebGL Recovery Model Active (Tap to Collapse)'
              : '🧊 Tap to Open Interactive 3D WebGL Recovery Model'}
          </Text>
        </Pressable>
      ) : null}

      {/* Interactive 17-Muscle Color-Coded Readiness Pills */}
      <View style={styles.angleRow}>
        {ALL_ANATOMICAL_MUSCLE_IDS.map((mId) => {
          const item = report.byMuscle[mId];
          const isSel = selectedMuscle === mId;
          return (
            <Pressable
              key={mId}
              onPress={() => {
                void hapticSelection();
                setSelectedMuscle(mId);
              }}
              style={[
                styles.angleChip,
                {
                  backgroundColor: isSel ? `${item.hexColor}33` : theme.inset,
                  borderColor: isSel ? item.hexColor : theme.divider,
                },
              ]}
            >
              <Text
                numberOfLines={1}
                style={[
                  TYPOGRAPHY.micro,
                  { color: item.hexColor, fontSize: 10, fontWeight: '800' },
                ]}
              >
                ● {item.name.split(' ')[0]} {item.recoveryPct}%
              </Text>
            </Pressable>
          );
        })}
      </View>

      {enable3DCanvas ? (
        <>
          {/* View Angle Switcher */}
          <View style={styles.angleRow}>
            {[
              { label: 'Front (0°)', yaw: 0 },
              { label: '3/4 Front (25°)', yaw: 25 },
              { label: 'Side (90°)', yaw: 90 },
              { label: 'Back (180°)', yaw: 180 },
            ].map((v) => {
              const active = Math.abs(yawDeg - v.yaw) < 5;
              return (
                <Pressable
                  key={v.label}
                  onPress={() => {
                    void hapticSelection();
                    setYawDeg(v.yaw);
                  }}
                  style={[
                    styles.angleChip,
                    {
                      backgroundColor: active ? theme.accentSoft : theme.inset,
                      borderColor: active ? theme.accent : theme.divider,
                    },
                  ]}
                >
                  <Text
                    style={[
                      TYPOGRAPHY.micro,
                      { color: active ? theme.accent : theme.textSecondary, fontSize: 10 },
                    ]}
                  >
                    {v.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* 3D WebGL Recovery Heatmap Viewport */}
          <View
            style={[
              styles.viewport,
              {
                backgroundColor: isDark ? '#0F172A' : '#E2E8F0',
                borderColor: theme.divider,
              },
            ]}
          >
            <Unified3DCanvas style={styles.flex} cameraPosition={[0, 1.02, 2.28]} fov={38}>
              <color attach="background" args={[isDark ? '#0F172A' : '#E2E8F0']} />
              <ambientLight intensity={isDark ? 0.72 : 0.85} />
              <directionalLight position={[2.2, 3.4, 2.6]} intensity={1.25} color="#F8FAFC" />
              <directionalLight position={[-2.4, 2.0, -2.0]} intensity={0.75} color="#93C5FD" />
              <AnatomicalBody3D
                gender={gender}
                rootPosition={[0, 0.88, 0]}
                rootRotationRad={rootRotRad}
                jointAnglesRad={STANDING_ANATOMICAL_JOINTS}
                primaryMuscles={[]}
                secondaryMuscles={[]}
                contractionIntensity={0.45}
                selectedMuscle={selectedMuscle}
                onSelectMuscle={(m) => {
                  void hapticSelection();
                  setSelectedMuscle(m);
                }}
                heatmapMuscleColors={report.heatmapColors}
              />
            </Unified3DCanvas>

            {/* Legend Pill */}
            <View style={styles.legendBar} pointerEvents="none">
              <View style={styles.legendItem}>
                <View style={[styles.dot, { backgroundColor: '#10B981' }]} />
                <Text style={styles.legendText}>100% Ready ({report.freshMuscles.length})</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.dot, { backgroundColor: '#F59E0B' }]} />
                <Text style={styles.legendText}>Recovering ({report.recoveringMuscles.length})</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.dot, { backgroundColor: '#EF4444' }]} />
                <Text style={styles.legendText}>Fatigued — Rest ({report.fatiguedMuscles.length})</Text>
              </View>
            </View>
          </View>
        </>
      ) : null}

      {/* Inspected Muscle Status */}
      <NeumorphicInset style={{ gap: 4 }}>
        <View style={styles.headerRow}>
          <Text style={[TYPOGRAPHY.h3, { color: theme.textPrimary, flex: 1 }]}>
            {inspected.name}
          </Text>
          <View
            style={[
              styles.tierPill,
              {
                backgroundColor: `${inspected.hexColor}22`,
                borderColor: inspected.hexColor,
              },
            ]}
          >
            <Text style={[TYPOGRAPHY.micro, { color: inspected.hexColor, fontWeight: '800' }]}>
              {inspected.statusLabel}
            </Text>
          </View>
        </View>
        <Text style={[TYPOGRAPHY.caption, { color: theme.textSecondary }]}>
          {inspected.hoursSinceLastTrained !== null
            ? `Last trained ${inspected.hoursSinceLastTrained}h ago • ${inspected.fatigueLoadSets} working sets in window`
            : 'No fatigue logged in past 72 hours — 100% primed for peak hypertrophy output.'}
        </Text>
      </NeumorphicInset>

      {/* One-Tap Smart Fresh Muscle Workout Generator */}
      {onStartFreshWorkout ? (
        <NeumorphicButton
          label={`⚡ Train Today's Fresh Muscles: ${smartWorkout.headline}`}
          onPress={() => {
            void hapticSuccess();
            onStartFreshWorkout(smartWorkout.category, smartWorkout.exerciseIds);
          }}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: 10,
  },
  flex: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  angleRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  angleChip: {
    flexGrow: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADII.pill,
    borderWidth: 1,
    alignItems: 'center',
  },
  viewport: {
    height: 265,
    borderRadius: RADII.lg,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  legendBar: {
    position: 'absolute',
    bottom: 8,
    left: 10,
    right: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(15, 23, 42, 0.84)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADII.pill,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    color: '#CBD5E1',
    fontSize: 10,
    fontWeight: '700',
  },
  tierPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
});
