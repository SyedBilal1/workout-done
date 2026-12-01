import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Pressable, StyleSheet, Text, View } from 'react-native';
import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import { useAppTheme } from '@/theme/ThemeProvider';
import { useSettingsStore } from '@/state/settingsStore';
import { RADII, SEMANTIC_ACCENTS, TYPOGRAPHY } from '@/theme/tokens';
import { hapticLight, hapticSelection, hapticTimerComplete } from '@/utils/feedback';
import { voiceCoach } from '@/utils/voiceCoach';
import {
  cancelScheduledNotificationSafe,
  scheduleBackgroundTimerFinishNotification,
} from '@/utils/notifications';
import { NeumorphicButton, SegmentedControl } from './NeumorphicUI';

type TimerMode = 'rest' | 'hiit';

interface HiitPreset {
  id: string;
  label: string;
  workSec: number;
  restSec: number;
  rounds: number;
}

const HIIT_PRESETS: HiitPreset[] = [
  { id: 'tabata', label: 'Tabata 20/10 ×8', workSec: 20, restSec: 10, rounds: 8 },
  { id: 'hiit4020', label: 'HIIT 40/20 ×6', workSec: 40, restSec: 20, rounds: 6 },
  { id: 'emom', label: 'EMOM 45/15 ×5', workSec: 45, restSec: 15, rounds: 5 },
];

const REST_PRESETS = [45, 60, 90, 120, 180] as const;

const completeWav = require('../../assets/sounds/timer-complete.wav');
const tickWav = require('../../assets/sounds/countdown-tick.wav');

export function IntervalTimer({
  defaultRestSec = 90,
  exerciseName,
}: {
  defaultRestSec?: number;
  exerciseName: string;
}): React.JSX.Element {
  const { theme } = useAppTheme();
  const soundEnabled = useSettingsStore((s) => s.soundEnabled);

  const completePlayer = useAudioPlayer(completeWav);
  const tickPlayer = useAudioPlayer(tickWav);

  useEffect(() => {
    void setAudioModeAsync({
      playsInSilentMode: true,
      interruptionMode: 'mixWithOthers',
    }).catch(() => undefined);
  }, []);

  const [mode, setMode] = useState<TimerMode>('rest');
  const [customRestDuration, setCustomRestDuration] = useState<number | null>(null);
  const restDuration = customRestDuration ?? defaultRestSec;
  const [hiitIdx, setHiitIdx] = useState<number>(0);

  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState<'work' | 'rest'>('work');
  const [round, setRound] = useState(1);
  const [remainingSec, setRemainingSec] = useState<number>(defaultRestSec);

  const endTimestampRef = useRef<number | null>(null);
  const lastSpokenSecondRef = useRef<number | null>(null);
  const bgNotifIdRef = useRef<string | null>(null);

  const playChime = useCallback(
    (kind: 'tick' | 'complete') => {
      if (!soundEnabled) return;
      const p = kind === 'complete' ? completePlayer : tickPlayer;
      void p.seekTo(0).catch(() => undefined);
      p.play();
    },
    [soundEnabled, completePlayer, tickPlayer],
  );

  // Schedule OS fallback notification if user backgrounds app mid-timer
  useEffect(() => {
    const sub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'background' && running && endTimestampRef.current) {
        const secsLeft = Math.round((endTimestampRef.current - Date.now()) / 1000);
        if (secsLeft >= 2) {
          void scheduleBackgroundTimerFinishNotification(
            secsLeft,
            `${exerciseName} — ready for your next set.`,
          ).then((id) => {
            bgNotifIdRef.current = id;
          });
        }
      } else if (nextState === 'active' && bgNotifIdRef.current) {
        void cancelScheduledNotificationSafe(bgNotifIdRef.current);
        bgNotifIdRef.current = null;
      }
    });
    return () => sub.remove();
  }, [running, exerciseName]);

  useEffect(() => {
    if (!running) return;
    const preset = HIIT_PRESETS[hiitIdx]!;

    const interval = setInterval(() => {
      if (!endTimestampRef.current) return;
      const diffMs = endTimestampRef.current - Date.now();
      const secs = Math.max(0, Math.ceil(diffMs / 1000));
      setRemainingSec(secs);

      if (
        (secs === 30 || secs === 10 || (secs > 0 && secs <= 3)) &&
        lastSpokenSecondRef.current !== secs
      ) {
        lastSpokenSecondRef.current = secs;
        if (secs <= 3) {
          playChime('tick');
          void hapticLight();
        }
        if (soundEnabled) {
          voiceCoach.announceRestCountdown(secs, exerciseName);
        }
      }

      if (diffMs <= 0) {
        lastSpokenSecondRef.current = null;
        playChime('complete');
        void hapticTimerComplete();
        if (soundEnabled) {
          voiceCoach.announceRestCountdown(0, exerciseName);
        }

        if (mode === 'rest') {
          endTimestampRef.current = null;
          setRunning(false);
          setRemainingSec(restDuration);
        } else {
          if (phase === 'work') {
            setPhase('rest');
            setRemainingSec(preset.restSec);
            endTimestampRef.current = Date.now() + preset.restSec * 1000;
          } else if (round < preset.rounds) {
            setRound((r) => r + 1);
            setPhase('work');
            setRemainingSec(preset.workSec);
            endTimestampRef.current = Date.now() + preset.workSec * 1000;
          } else {
            endTimestampRef.current = null;
            setRunning(false);
            setRound(1);
            setPhase('work');
            setRemainingSec(preset.workSec);
          }
        }
      }
    }, 200);

    return () => clearInterval(interval);
  }, [running, mode, phase, round, hiitIdx, restDuration, playChime, exerciseName, soundEnabled]);

  const handleStartPause = (): void => {
    if (running) {
      endTimestampRef.current = null;
      setRunning(false);
      void cancelScheduledNotificationSafe(bgNotifIdRef.current);
      bgNotifIdRef.current = null;
    } else {
      lastSpokenSecondRef.current = null;
      endTimestampRef.current = Date.now() + remainingSec * 1000;
      setRunning(true);
    }
  };

  const handleReset = (): void => {
    endTimestampRef.current = null;
    setRunning(false);
    void cancelScheduledNotificationSafe(bgNotifIdRef.current);
    bgNotifIdRef.current = null;
    if (mode === 'rest') {
      setRemainingSec(restDuration);
    } else {
      const preset = HIIT_PRESETS[hiitIdx]!;
      setRound(1);
      setPhase('work');
      setRemainingSec(preset.workSec);
    }
  };

  const mins = Math.floor(remainingSec / 60);
  const secs = remainingSec % 60;
  const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  const activeColor =
    mode === 'hiit' && phase === 'work' ? SEMANTIC_ACCENTS.crimson : SEMANTIC_ACCENTS.cyan;

  return (
    <View style={styles.container}>
      <SegmentedControl<TimerMode>
        options={[
          { value: 'rest', label: 'Rest Timer' },
          { value: 'hiit', label: 'HIIT Interval' },
        ]}
        value={mode}
        onChange={(next) => {
          endTimestampRef.current = null;
          setRunning(false);
          setMode(next);
          if (next === 'rest') {
            setRemainingSec(restDuration);
          } else {
            const p = HIIT_PRESETS[hiitIdx]!;
            setRound(1);
            setPhase('work');
            setRemainingSec(p.workSec);
          }
        }}
      />

      {mode === 'rest' ? (
        <View style={styles.presetRow}>
          {REST_PRESETS.map((sec) => {
            const sel = restDuration === sec;
            return (
              <Pressable
                key={sec}
                onPress={() => {
                  void hapticSelection();
                  setCustomRestDuration(sec);
                  if (!running) setRemainingSec(sec);
                }}
                style={[
                  styles.presetChip,
                  {
                    backgroundColor: sel ? theme.cyanSoft : theme.inset,
                    borderColor: sel ? theme.cyan : theme.divider,
                  },
                ]}
              >
                <Text style={[TYPOGRAPHY.caption, { color: sel ? theme.cyan : theme.textSecondary }]}>
                  {sec}s
                </Text>
              </Pressable>
            );
          })}
        </View>
      ) : (
        <View style={styles.presetRow}>
          {HIIT_PRESETS.map((p, i) => {
            const sel = hiitIdx === i;
            return (
              <Pressable
                key={p.id}
                onPress={() => {
                  void hapticSelection();
                  setHiitIdx(i);
                  if (!running) {
                    setRound(1);
                    setPhase('work');
                    setRemainingSec(p.workSec);
                  }
                }}
                style={[
                  styles.presetChip,
                  {
                    backgroundColor: sel ? theme.primaryMuscleSoft : theme.inset,
                    borderColor: sel ? theme.primaryMuscle : theme.divider,
                  },
                ]}
              >
                <Text
                  style={[
                    TYPOGRAPHY.micro,
                    { color: sel ? theme.primaryMuscle : theme.textSecondary },
                  ]}
                >
                  {p.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}

      <View style={[styles.clockFace, { backgroundColor: theme.inset, borderColor: activeColor }]}>
        {mode === 'hiit' ? (
          <Text style={[TYPOGRAPHY.micro, { color: activeColor }]}>
            ROUND {round}/{HIIT_PRESETS[hiitIdx]!.rounds} • {phase.toUpperCase()}
          </Text>
        ) : (
          <Text style={[TYPOGRAPHY.micro, { color: theme.textMuted }]}>RECOVERY COUNTDOWN</Text>
        )}
        <Text style={[TYPOGRAPHY.hero, { color: theme.textPrimary, fontSize: 40, marginVertical: 2 }]}>
          {formatted}
        </Text>
      </View>

      <View style={styles.actionsRow}>
        <NeumorphicButton
          label={running ? 'Pause' : 'Start Timer'}
          variant={running ? 'secondary' : 'cyan'}
          onPress={handleStartPause}
          style={styles.flex}
        />
        <NeumorphicButton
          label="+15s"
          variant="secondary"
          compact
          onPress={() => {
            setRemainingSec((s) => s + 15);
            if (endTimestampRef.current) endTimestampRef.current += 15000;
          }}
        />
        <NeumorphicButton label="Reset" variant="secondary" compact onPress={handleReset} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
  },
  presetRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  presetChip: {
    flexGrow: 1,
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderRadius: RADII.sm,
    borderWidth: 1,
    alignItems: 'center',
  },
  clockFace: {
    borderRadius: RADII.md,
    borderWidth: 1.5,
    paddingVertical: 12,
    alignItems: 'center',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  flex: {
    flex: 1,
  },
});
