import * as Speech from 'expo-speech';
import type { ExercisePhaseKey } from '@/types/biomechanics3D';

export interface VoiceCoachOptions {
  enabled?: boolean;
  rate?: number;
  pitch?: number;
  interrupt?: boolean;
}

class InteractiveVoiceCoach {
  private enabled = true;
  private lastSpokenText = '';
  private lastSpokenTimestamp = 0;
  private lastPhaseSpoken: ExercisePhaseKey | null = null;
  private activeCadenceTimer: ReturnType<typeof setInterval> | null = null;
  private cadenceTick = 0;

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) {
      this.stopAll();
    }
  }

  public speak(text: string, opts: VoiceCoachOptions = {}): void {
    const clean = text.trim();
    if (!clean) return;
    if (opts.enabled === false || (!this.enabled && opts.enabled !== true)) return;

    const now = Date.now();
    // Prevent duplicate rapid spam of the exact same utterance within 2.2s
    if (clean === this.lastSpokenText && now - this.lastSpokenTimestamp < 2200) {
      return;
    }

    this.lastSpokenText = clean;
    this.lastSpokenTimestamp = now;

    try {
      if (opts.interrupt) {
        void Speech.stop();
      }
      Speech.speak(clean, {
        language: 'en-US',
        rate: opts.rate ?? 1.03,
        pitch: opts.pitch ?? 1.0,
      });
    } catch {
      // Safe fallback in headless test environments
    }
  }

  public stopAll(): void {
    if (this.activeCadenceTimer) {
      clearInterval(this.activeCadenceTimer);
      this.activeCadenceTimer = null;
    }
    this.lastPhaseSpoken = null;
    try {
      void Speech.stop();
    } catch {
      // Ignore in non-audio test environments
    }
  }

  /**
   * Starts hands-free 3-1-2-0 cadence pacing for an active working set:
   *   "3... 2... 1... Lower slowly... Hold... Drive up! Exhale!"
   */
  public startTempoCadenceLoop(params: {
    exerciseName: string;
    breathingCue?: string;
    targetReps: number;
    onTick?: (spokenCue: string, currentRep: number) => void;
  }): () => void {
    this.stopAll();
    this.cadenceTick = 0;

    const intro = `Starting ${params.exerciseName}. ${
      params.breathingCue ?? 'Inhale on the way down, exhale as you drive up.'
    }`;
    this.speak(intro, { interrupt: true });

    const cycleSteps = [
      'Lower slowly... 3',
      '2',
      '1... Full stretch',
      'Hold at the bottom',
      'Drive up! Exhale!',
      'Reset & brace core',
    ];

    this.activeCadenceTimer = setInterval(() => {
      if (!this.enabled) return;
      const repIndex = Math.floor(this.cadenceTick / cycleSteps.length) + 1;
      const stepInRep = this.cadenceTick % cycleSteps.length;
      const baseCue = cycleSteps[stepInRep]!;

      let spoken = baseCue;
      if (
        stepInRep === 0 &&
        params.targetReps >= 4 &&
        repIndex === Math.ceil(params.targetReps / 2)
      ) {
        spoken = `Halfway there—rep ${repIndex}! Stay locked in, lower slowly... 3`;
      } else if (stepInRep === 4) {
        spoken = `Drive up! Rep ${repIndex}`;
      }

      this.speak(spoken, { rate: 1.08, interrupt: false });
      params.onTick?.(spoken, repIndex);
      this.cadenceTick += 1;
    }, 1150);

    return () => this.stopAll();
  }

  /**
   * Calls out phase transitions synced to the 3D Biomechanics viewport when enabled.
   */
  public announcePhaseTransition(phase: ExercisePhaseKey, exerciseCategory?: string): void {
    if (!this.enabled || phase === this.lastPhaseSpoken) return;
    this.lastPhaseSpoken = phase;

    if (exerciseCategory === 'Cardio & Treadmill' || exerciseCategory === 'Cardio') {
      if (phase === 'setup') {
        this.speak('Tall posture, gaze forward, hands off the console.');
      } else if (phase === 'peakContraction') {
        this.speak('Drive midfoot under hips, steady rhythmic breathing.');
      }
      return;
    }

    if (exerciseCategory === 'Recovery & Massager' || exerciseCategory === 'Recovery') {
      if (phase === 'setup') {
        this.speak('Keep knees soft at 20 degrees. Breathe slowly to release fascia.');
      }
      return;
    }

    switch (phase) {
      case 'eccentric':
        this.speak('3, 2, 1, lower slowly and inhale.', { rate: 1.06 });
        break;
      case 'peakContraction':
        this.speak('Hold peak squeeze, exhale!', { rate: 1.08 });
        break;
      case 'concentric':
        this.speak('Controlled return.', { rate: 1.06 });
        break;
      default:
        break;
    }
  }

  public announceRestCountdown(secondsRemaining: number, nextExerciseName?: string): void {
    if (!this.enabled) return;
    if (secondsRemaining === 30) {
      this.speak('30 seconds rest remaining. Deep nasal breaths.');
    } else if (secondsRemaining === 10) {
      this.speak(
        `10 seconds. Set your grip${nextExerciseName ? ` for ${nextExerciseName}` : ''}.`,
      );
    } else if (secondsRemaining <= 3 && secondsRemaining >= 1) {
      this.speak(String(secondsRemaining), { rate: 1.15 });
    } else if (secondsRemaining === 0) {
      this.speak('Time! Brace your core and begin your set!', { interrupt: true });
    }
  }

  public announceTreadmillInterval(params: {
    phase: 'warmup' | 'work' | 'recovery' | 'cooldown';
    inclinePct: number;
    speedMph: number;
  }): void {
    if (!this.enabled) return;
    const { phase, inclinePct, speedMph } = params;
    if (phase === 'work') {
      this.speak(
        `Interval start! Set incline to ${inclinePct} percent and speed to ${speedMph} miles per hour. Keep hands off the console!`,
        { interrupt: true },
      );
    } else if (phase === 'recovery') {
      this.speak(
        `Recovery walk. Bring speed down to ${speedMph} miles per hour at ${inclinePct} percent incline. Control your breathing.`,
        { interrupt: true },
      );
    } else if (phase === 'cooldown') {
      this.speak('Cool down. Lower incline to zero percent and walk easily for 2 minutes.');
    } else {
      this.speak(`Warm up at ${speedMph} miles per hour and ${inclinePct} percent incline.`);
    }
  }

  public announceFormCorrection(cue: string, isValidRep?: boolean, repCount?: number): void {
    if (!this.enabled) return;
    if (isValidRep && typeof repCount === 'number') {
      this.speak(`Rep ${repCount}! Great depth and alignment!`, { interrupt: true });
    } else {
      this.speak(cue, { rate: 1.05 });
    }
  }
}

export const voiceCoach = new InteractiveVoiceCoach();
