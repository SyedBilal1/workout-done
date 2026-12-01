import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type GestureResponderEvent,
  type LayoutChangeEvent,
} from 'react-native';
import * as THREE from 'three';
import { Unified3DCanvas, useFrame, useThree } from './FiberCanvas';
import { AnatomicalBody3D } from './AnatomicalBody3D';
import { GymEquipment3D } from './GymEquipment3D';
import { JointProtractor3D } from './JointProtractor3D';
import type {
  AnatomicalExercise3D,
  AnatomicalMuscleId,
  CameraOrbitTarget,
  CameraPresetKey,
} from '@/types/biomechanics3D';
import type { Gender } from '@/utils/biometrics';
import {
  REP_TIMELINE,
  computeOrbitCameraPosition,
  evaluateExerciseFrame,
  resolveCameraPreset,
  type EvaluatedBiomechanicsFrame,
} from '@/utils/biomechanicsEngine';
import { useAppTheme } from '@/theme/ThemeProvider';
import { RADII, TYPOGRAPHY } from '@/theme/tokens';
import { hapticSelection } from '@/utils/feedback';

export type PlaybackSpeed = 0.25 | 0.5 | 1.0;

export interface ExerciseViewport3DProps {
  exercise: AnatomicalExercise3D;
  gender: Gender;
  selectedMuscle?: AnatomicalMuscleId | null;
  onSelectMuscle?: (muscle: AnatomicalMuscleId) => void;
  height?: number;
  compactControls?: boolean;
}

interface FloatingBadgeCoords {
  x: number;
  y: number;
  visible: boolean;
}

const CAMERA_PRESETS: { key: CameraPresetKey; label: string }[] = [
  { key: 'optimal', label: 'Optimal Form' },
  { key: 'side', label: 'Side (90°)' },
  { key: 'three_quarter', label: '3/4 (45°)' },
  { key: 'front', label: 'Front (0°)' },
  { key: 'rear', label: 'Rear (180°)' },
];

const SPEEDS: PlaybackSpeed[] = [0.25, 0.5, 1.0];

// Internal R3F scene controller driving smooth 60fps camera orbit damping + 3D-to-2D protractor projection
function SceneCameraAndLightingController({
  desiredOrbitRef,
  badgeWorldPos,
  viewportSize,
  onProjectBadge,
  isDark,
}: {
  desiredOrbitRef: React.RefObject<CameraOrbitTarget>;
  badgeWorldPos: [number, number, number];
  viewportSize: { width: number; height: number };
  onProjectBadge: (coords: FloatingBadgeCoords) => void;
  isDark: boolean;
}): React.JSX.Element {
  const { camera } = useThree();
  const currentOrbitRef = useRef<CameraOrbitTarget | null>(null);
  const lastBadgePushRef = useRef<{ x: number; y: number; t: number }>({ x: -999, y: -999, t: 0 });

  useFrame((_, delta) => {
    const target = desiredOrbitRef.current;
    if (!currentOrbitRef.current) {
      currentOrbitRef.current = {
        ...target,
        target: [...target.target],
      };
    }
    const cur = currentOrbitRef.current;
    const damp = 1 - Math.exp(-9 * Math.min(0.1, delta));

    // Shortest-arc azimuth wrap
    let azDiff = ((target.azimuthDeg - cur.azimuthDeg + 540) % 360) - 180;
    if (Math.abs(azDiff) < 0.05) azDiff = 0;

    cur.azimuthDeg += azDiff * damp;
    cur.polarDeg += (target.polarDeg - cur.polarDeg) * damp;
    cur.distance += (target.distance - cur.distance) * damp;
    cur.target = [
      cur.target[0] + (target.target[0] - cur.target[0]) * damp,
      cur.target[1] + (target.target[1] - cur.target[1]) * damp,
      cur.target[2] + (target.target[2] - cur.target[2]) * damp,
    ];

    const camPos = computeOrbitCameraPosition(cur, 0.12);
    camera.position.set(camPos[0], camPos[1], camPos[2]);
    camera.lookAt(cur.target[0], cur.target[1], cur.target[2]);

    // Project 3D protractor label anchor into 2D HUD space
    if (viewportSize.width > 10 && viewportSize.height > 10) {
      const v = new THREE.Vector3(badgeWorldPos[0], badgeWorldPos[1], badgeWorldPos[2]);
      v.project(camera);
      const px = Math.round(((v.x + 1) * 0.5) * viewportSize.width);
      const py = Math.round(((1 - v.y) * 0.5) * viewportSize.height);
      const visible = v.z >= -1 && v.z <= 1;

      const now = Date.now();
      if (
        now - lastBadgePushRef.current.t > 45 &&
        (Math.abs(px - lastBadgePushRef.current.x) > 2 ||
          Math.abs(py - lastBadgePushRef.current.y) > 2)
      ) {
        lastBadgePushRef.current = { x: px, y: py, t: now };
        onProjectBadge({ x: px, y: py, visible });
      }
    }
  });

  return (
    <>
      <color attach="background" args={[isDark ? '#0F172A' : '#E2E8F0']} />
      <ambientLight intensity={isDark ? 0.68 : 0.82} />
      <hemisphereLight
        args={[isDark ? '#E2E8F0' : '#FFFFFF', isDark ? '#1E293B' : '#94A3B8', 0.55]}
      />
      {/* Key Studio Directional Light */}
      <directionalLight position={[2.6, 3.8, 2.8]} intensity={1.35} color="#F8FAFC" />
      {/* Cool Anatomical Rim Light */}
      <directionalLight position={[-2.8, 2.4, -2.4]} intensity={0.85} color="#93C5FD" />
      {/* Subtle Anterior Fill Light */}
      <directionalLight position={[0, 1.2, 3.2]} intensity={0.42} color="#E2E8F0" />
    </>
  );
}

export function ExerciseViewport3D({
  exercise,
  gender,
  selectedMuscle,
  onSelectMuscle,
  height = 360,
  compactControls = false,
}: ExerciseViewport3DProps): React.JSX.Element {
  const { theme } = useAppTheme();
  const isDark = theme.mode === 'dark';

  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<PlaybackSpeed>(1.0);
  const [progress, setProgress] = useState(0); // 0..1 rep progress
  const [presetState, setPresetState] = useState<{
    exerciseId: string;
    preset: CameraPresetKey;
  }>({ exerciseId: exercise.id, preset: 'optimal' });
  const activePreset: CameraPresetKey =
    presetState.exerciseId === exercise.id ? presetState.preset : 'optimal';
  const [showProtractor, setShowProtractor] = useState(true);
  const [viewportSize, setViewportSize] = useState({ width: 320, height });
  const [badgeCoords, setBadgeCoords] = useState<FloatingBadgeCoords>({
    x: 160,
    y: 120,
    visible: true,
  });

  const desiredOrbitRef = useRef<CameraOrbitTarget>({ ...exercise.optimalCamera });

  // Reset camera orbit ref when switching exercises
  useEffect(() => {
    desiredOrbitRef.current = {
      ...exercise.optimalCamera,
      target: [...exercise.optimalCamera.target],
    };
  }, [exercise]);

  // 60fps biomechanical animation loop
  useEffect(() => {
    if (!playing) return;
    let rafId = 0;
    let lastMs = Date.now();
    const baseRepDurationMs = 3400;

    const step = (): void => {
      const now = Date.now();
      const dt = Math.min(80, now - lastMs);
      lastMs = now;
      setProgress((prev) => (prev + (dt * speed) / baseRepDurationMs) % 1);
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [playing, speed]);

  const frame: EvaluatedBiomechanicsFrame = useMemo(
    () => evaluateExerciseFrame(exercise, progress, gender),
    [exercise, progress, gender],
  );

  // Touch & Mouse Gesture Handler: 1-finger 360° orbit, 2-finger pinch zoom & vertical pan
  const gestureStateRef = useRef<{
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    pinchDist: number | null;
    twoFingerMidY: number | null;
  }>({ startX: 0, startY: 0, lastX: 0, lastY: 0, pinchDist: null, twoFingerMidY: null });

  const handleTouchStart = useCallback((evt: GestureResponderEvent) => {
    const touches = evt.nativeEvent.touches;
    if (touches && touches.length >= 2) {
      const t0 = touches[0]!;
      const t1 = touches[1]!;
      gestureStateRef.current.pinchDist = Math.hypot(
        t1.pageX - t0.pageX,
        t1.pageY - t0.pageY,
      );
      gestureStateRef.current.twoFingerMidY = (t0.pageY + t1.pageY) / 2;
    } else {
      gestureStateRef.current.startX = evt.nativeEvent.pageX;
      gestureStateRef.current.startY = evt.nativeEvent.pageY;
      gestureStateRef.current.lastX = evt.nativeEvent.pageX;
      gestureStateRef.current.lastY = evt.nativeEvent.pageY;
      gestureStateRef.current.pinchDist = null;
    }
  }, []);

  const handleMoveShouldSetResponder = useCallback((evt: GestureResponderEvent) => {
    const touches = evt.nativeEvent.touches;
    if (touches && touches.length >= 2) return true;
    const dx = evt.nativeEvent.pageX - gestureStateRef.current.startX;
    const dy = evt.nativeEvent.pageY - gestureStateRef.current.startY;
    return Math.hypot(dx, dy) > 6;
  }, []);

  const handleResponderMove = useCallback((evt: GestureResponderEvent) => {
    const touches = evt.nativeEvent.touches;
    const cur = desiredOrbitRef.current;

    if (touches && touches.length >= 2) {
      const t0 = touches[0]!;
      const t1 = touches[1]!;
      const dist = Math.hypot(t1.pageX - t0.pageX, t1.pageY - t0.pageY);
      const midY = (t0.pageY + t1.pageY) / 2;

      if (gestureStateRef.current.pinchDist !== null && dist > 8) {
        const scale = gestureStateRef.current.pinchDist / dist;
        cur.distance = Math.min(4.8, Math.max(1.3, cur.distance * scale));
      }
      if (gestureStateRef.current.twoFingerMidY !== null) {
        const dyPan = midY - gestureStateRef.current.twoFingerMidY;
        const nextY = Math.min(1.85, Math.max(0.18, cur.target[1] + dyPan * 0.0035));
        cur.target = [cur.target[0], nextY, cur.target[2]];
      }
      gestureStateRef.current.pinchDist = dist;
      gestureStateRef.current.twoFingerMidY = midY;
    } else {
      const px = evt.nativeEvent.pageX;
      const py = evt.nativeEvent.pageY;
      const dx = px - gestureStateRef.current.lastX;
      const dy = py - gestureStateRef.current.lastY;
      gestureStateRef.current.lastX = px;
      gestureStateRef.current.lastY = py;

      cur.azimuthDeg = cur.azimuthDeg - dx * 0.55;
      cur.polarDeg = Math.min(78, Math.max(2, cur.polarDeg + dy * 0.42));
    }
  }, []);

  const handleResponderRelease = useCallback(() => {
    gestureStateRef.current.pinchDist = null;
    gestureStateRef.current.twoFingerMidY = null;
  }, []);

  const handleSelectPreset = useCallback(
    (preset: CameraPresetKey) => {
      void hapticSelection();
      setPresetState({ exerciseId: exercise.id, preset });
      const resolved = resolveCameraPreset(preset, exercise.optimalCamera);
      desiredOrbitRef.current = {
        ...resolved,
        target: [...resolved.target],
      };
    },
    [exercise.id, exercise.optimalCamera],
  );

  const scrubberWidthRef = useRef<number>(280);
  const handleScrubTouch = (locationX: number): void => {
    const pct = Math.min(1, Math.max(0, locationX / Math.max(40, scrubberWidthRef.current)));
    setPlaying(false);
    setProgress(pct);
  };

  const onCanvasLayout = (e: LayoutChangeEvent): void => {
    const { width, height: h } = e.nativeEvent.layout;
    setViewportSize({ width, height: h });
  };

  const initialCamPos = useMemo(
    () => computeOrbitCameraPosition(exercise.optimalCamera, 0.12),
    [exercise.optimalCamera],
  );

  return (
    <View style={styles.container}>
      {/* One-Tap Camera Presets Bar */}
      <View style={styles.presetBar}>
        {CAMERA_PRESETS.map((p) => {
          const active = activePreset === p.key;
          return (
            <Pressable
              key={p.key}
              accessibilityRole="button"
              onPress={() => handleSelectPreset(p.key)}
              style={[
                styles.presetChip,
                {
                  backgroundColor: active ? theme.accentSoft : theme.inset,
                  borderColor: active ? theme.accent : theme.divider,
                },
              ]}
            >
              <Text
                numberOfLines={1}
                style={[
                  TYPOGRAPHY.micro,
                  { color: active ? theme.accent : theme.textSecondary, fontSize: 10 },
                ]}
              >
                {p.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* 3D WebGL Studio Viewport */}
      <View
        onLayout={onCanvasLayout}
        onTouchStart={handleTouchStart}
        onMoveShouldSetResponder={handleMoveShouldSetResponder}
        onResponderMove={handleResponderMove}
        onResponderRelease={handleResponderRelease}
        {...(Platform.OS === 'web'
          ? ({
              onMouseDown: (ev: { pageX?: number; pageY?: number }) => {
                gestureStateRef.current.startX = ev.pageX ?? 0;
                gestureStateRef.current.startY = ev.pageY ?? 0;
                gestureStateRef.current.lastX = ev.pageX ?? 0;
                gestureStateRef.current.lastY = ev.pageY ?? 0;
                gestureStateRef.current.pinchDist = -1; // active mouse drag flag on web
              },
              onMouseMove: (ev: { buttons?: number; pageX?: number; pageY?: number }) => {
                if ((ev.buttons ?? 0) !== 1) return;
                const px = ev.pageX ?? 0;
                const py = ev.pageY ?? 0;
                const dx = px - gestureStateRef.current.lastX;
                const dy = py - gestureStateRef.current.lastY;
                gestureStateRef.current.lastX = px;
                gestureStateRef.current.lastY = py;
                desiredOrbitRef.current.azimuthDeg -= dx * 0.55;
                desiredOrbitRef.current.polarDeg = Math.min(
                  78,
                  Math.max(2, desiredOrbitRef.current.polarDeg + dy * 0.42),
                );
              },
              onMouseUp: () => {
                gestureStateRef.current.pinchDist = null;
              },
              onWheel: (ev: { preventDefault?: () => void; deltaY?: number }) => {
                ev.preventDefault?.();
                const delta = ev.deltaY ?? 0;
                desiredOrbitRef.current.distance = Math.min(
                  4.8,
                  Math.max(1.3, desiredOrbitRef.current.distance + delta * 0.0018),
                );
              },
            } as Record<string, unknown>)
          : {})}
        style={[
          styles.viewportBox,
          {
            height,
            backgroundColor: isDark ? '#0F172A' : '#E2E8F0',
            borderColor: theme.divider,
          },
        ]}
      >
        <Unified3DCanvas style={styles.flex} cameraPosition={initialCamPos} fov={40}>
          <SceneCameraAndLightingController
            desiredOrbitRef={desiredOrbitRef}
            badgeWorldPos={frame.protractor.badgePosition}
            viewportSize={viewportSize}
            onProjectBadge={setBadgeCoords}
            isDark={isDark}
          />
          <GymEquipment3D
            equipment={exercise.equipment}
            worldPositions={frame.worldPositions}
            isDark={isDark}
          />
          <AnatomicalBody3D
            gender={gender}
            rootPosition={frame.rootPosition}
            rootRotationRad={frame.rootRotationRad}
            jointAnglesRad={frame.jointAnglesRad}
            primaryMuscles={exercise.primaryMuscles}
            secondaryMuscles={exercise.secondaryMuscles}
            contractionIntensity={frame.contractionIntensity}
            selectedMuscle={selectedMuscle}
            onSelectMuscle={onSelectMuscle}
          />
          {showProtractor ? <JointProtractor3D protractor={frame.protractor} /> : null}
        </Unified3DCanvas>

        {/* Top-Left Phase & Contraction Telemetry HUD */}
        <View style={styles.hudTopLeft} pointerEvents="none">
          <View style={styles.hudBadge}>
            <Text style={styles.hudPhaseText}>{frame.phaseLabel.toUpperCase()}</Text>
            <Text style={styles.hudSubText}>
              Contraction {Math.round(frame.contractionIntensity * 100)}%
            </Text>
          </View>
        </View>

        {/* Top-Right Zoom & Protractor Controls */}
        <View style={styles.hudTopRight}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Zoom in 3D camera"
            onPress={() => {
              desiredOrbitRef.current.distance = Math.max(
                1.35,
                desiredOrbitRef.current.distance - 0.3,
              );
            }}
            style={styles.iconPill}
          >
            <Text style={styles.iconPillText}>＋</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Zoom out 3D camera"
            onPress={() => {
              desiredOrbitRef.current.distance = Math.min(
                4.6,
                desiredOrbitRef.current.distance + 0.3,
              );
            }}
            style={styles.iconPill}
          >
            <Text style={styles.iconPillText}>−</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Toggle 3D joint angle protractor"
            onPress={() => {
              void hapticSelection();
              setShowProtractor((s) => !s);
            }}
            style={[
              styles.iconPill,
              showProtractor && { borderColor: '#06B6D4', backgroundColor: 'rgba(6,182,212,0.22)' },
            ]}
          >
            <Text style={[styles.iconPillText, { color: showProtractor ? '#38BDF8' : '#94A3B8' }]}>
              ∠°
            </Text>
          </Pressable>
        </View>

        {/* Floating Live 3D Joint Angle Readout */}
        {showProtractor && badgeCoords.visible ? (
          <View
            pointerEvents="none"
            style={[
              styles.floatingAngleCallout,
              {
                left: Math.min(viewportSize.width - 148, Math.max(8, badgeCoords.x - 64)),
                top: Math.min(height - 54, Math.max(44, badgeCoords.y - 18)),
              },
            ]}
          >
            <Text style={styles.angleReadoutText}>
              {frame.protractor.label}: {frame.protractor.angleDeg}°
            </Text>
            {frame.protractor.staticNote ? (
              <Text style={styles.angleNoteText}>{frame.protractor.staticNote}</Text>
            ) : null}
          </View>
        ) : null}

        {/* Bottom Muscle Color Legend Overlay */}
        <View style={styles.hudBottomLegend} pointerEvents="none">
          <View style={styles.legendChip}>
            <View style={[styles.legendDot, { backgroundColor: '#3B82F6' }]} />
            <Text style={styles.legendLabel}>Primary Target</Text>
          </View>
          <View style={styles.legendChip}>
            <View style={[styles.legendDot, { backgroundColor: '#818CF8' }]} />
            <Text style={styles.legendLabel}>Stabilizer</Text>
          </View>
          <Text style={styles.orbitHint}>Drag 360° • Pinch Zoom</Text>
        </View>
      </View>

      {/* Interactive Playback Speed, Play/Pause & 0%–100% Rep Phase Scrubber */}
      <View style={styles.transportCard}>
        <View style={styles.transportTopRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={playing ? 'Pause 3D biomechanics' : 'Play 3D biomechanics'}
            onPress={() => {
              void hapticSelection();
              setPlaying((p) => !p);
            }}
            style={[styles.playBtn, { backgroundColor: theme.accent }]}
          >
            <Text style={[TYPOGRAPHY.micro, { color: '#04130E', fontWeight: '800' }]}>
              {playing ? '❚❚ PAUSE' : '▶ PLAY'}
            </Text>
          </Pressable>

          <View style={styles.speedRow}>
            {SPEEDS.map((sp) => {
              const sel = speed === sp;
              return (
                <Pressable
                  key={sp}
                  onPress={() => {
                    void hapticSelection();
                    setSpeed(sp);
                  }}
                  style={[
                    styles.speedChip,
                    {
                      backgroundColor: sel ? theme.cyanSoft : theme.inset,
                      borderColor: sel ? theme.cyan : theme.divider,
                    },
                  ]}
                >
                  <Text
                    style={[
                      TYPOGRAPHY.micro,
                      { color: sel ? theme.cyan : theme.textSecondary, fontSize: 10 },
                    ]}
                  >
                    {sp === 0.25 ? '0.25x Check' : sp === 0.5 ? '0.5x Slow' : '1.0x'}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={[TYPOGRAPHY.caption, { color: theme.textPrimary, fontWeight: '800' }]}>
            {Math.round(progress * 100)}%
          </Text>
        </View>

        {/* Interactive 0%–100% Rep Scrubber Track */}
        <View
          onLayout={(e) => {
            scrubberWidthRef.current = e.nativeEvent.layout.width;
          }}
          onStartShouldSetResponder={() => true}
          onMoveShouldSetResponder={() => true}
          onResponderGrant={(e) => handleScrubTouch(e.nativeEvent.locationX)}
          onResponderMove={(e) => handleScrubTouch(e.nativeEvent.locationX)}
          style={[styles.scrubberTrack, { backgroundColor: theme.inset, borderColor: theme.divider }]}
        >
          <View
            style={[
              styles.scrubberFill,
              { width: `${Math.round(progress * 100)}%`, backgroundColor: '#3B82F6' },
            ]}
          />
          <View
            style={[
              styles.scrubberThumb,
              { left: `${Math.min(97, Math.max(0, Math.round(progress * 100)))}%` },
            ]}
          />
        </View>

        {!compactControls ? (
          <View style={styles.phaseJumpRow}>
            {REP_TIMELINE.map((seg) => {
              const isCur = frame.phase === seg.phase;
              return (
                <Pressable
                  key={seg.phase}
                  onPress={() => {
                    void hapticSelection();
                    setPlaying(false);
                    setProgress(seg.phase === 'peakContraction' ? seg.end - 0.02 : seg.start + 0.02);
                  }}
                  style={[
                    styles.phaseChip,
                    {
                      backgroundColor: isCur ? 'rgba(59, 130, 246, 0.18)' : theme.inset,
                      borderColor: isCur ? '#3B82F6' : theme.divider,
                    },
                  ]}
                >
                  <Text
                    numberOfLines={1}
                    style={[
                      TYPOGRAPHY.micro,
                      { color: isCur ? '#60A5FA' : theme.textSecondary, fontSize: 9.5 },
                    ]}
                  >
                    {seg.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: {
    gap: 8,
  },
  presetBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  presetChip: {
    flexGrow: 1,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: RADII.pill,
    borderWidth: 1,
    alignItems: 'center',
  },
  viewportBox: {
    width: '100%',
    borderRadius: RADII.lg,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  hudTopLeft: {
    position: 'absolute',
    top: 10,
    left: 10,
  },
  hudBadge: {
    backgroundColor: 'rgba(15, 23, 42, 0.78)',
    borderColor: 'rgba(148, 163, 184, 0.28)',
    borderWidth: 1,
    borderRadius: RADII.sm,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  hudPhaseText: {
    color: '#38BDF8',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  hudSubText: {
    color: '#CBD5E1',
    fontSize: 10,
    fontWeight: '600',
  },
  hudTopRight: {
    position: 'absolute',
    top: 10,
    right: 10,
    flexDirection: 'row',
    gap: 6,
  },
  iconPill: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(15, 23, 42, 0.78)',
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.28)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconPillText: {
    color: '#F8FAFC',
    fontSize: 12,
    fontWeight: '800',
  },
  floatingAngleCallout: {
    position: 'absolute',
    backgroundColor: 'rgba(15, 23, 42, 0.86)',
    borderColor: '#06B6D4',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  angleReadoutText: {
    color: '#38BDF8',
    fontSize: 10.5,
    fontWeight: '800',
  },
  angleNoteText: {
    color: '#94A3B8',
    fontSize: 9,
    fontWeight: '600',
  },
  hudBottomLegend: {
    position: 'absolute',
    bottom: 8,
    left: 10,
    right: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
    borderRadius: RADII.pill,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  legendChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  legendDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  legendLabel: {
    color: '#E2E8F0',
    fontSize: 10,
    fontWeight: '700',
  },
  orbitHint: {
    color: '#94A3B8',
    fontSize: 9.5,
    fontWeight: '600',
  },
  transportCard: {
    gap: 8,
  },
  transportTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  playBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADII.pill,
  },
  speedRow: {
    flexDirection: 'row',
    gap: 5,
    flex: 1,
    justifyContent: 'center',
  },
  speedChip: {
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  scrubberTrack: {
    height: 18,
    borderRadius: RADII.pill,
    borderWidth: 1,
    justifyContent: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  scrubberFill: {
    height: '100%',
    borderRadius: RADII.pill,
  },
  scrubberThumb: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#F8FAFC',
    borderWidth: 2,
    borderColor: '#3B82F6',
  },
  phaseJumpRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  phaseChip: {
    flexGrow: 1,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: RADII.sm,
    borderWidth: 1,
    alignItems: 'center',
  },
});
