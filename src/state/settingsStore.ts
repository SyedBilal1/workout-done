import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ThemeMode } from '@/theme/tokens';
import type { UnitSystem } from '@/utils/units';
import type { Gender } from '@/utils/biometrics';

interface SettingsState {
  themeMode: ThemeMode;
  units: UnitSystem;
  anatomyPreviewGender: Gender | null;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  setThemeMode: (mode: ThemeMode) => void;
  setUnits: (units: UnitSystem) => void;
  setAnatomyPreviewGender: (gender: Gender | null) => void;
  setSoundEnabled: (enabled: boolean) => void;
  setHapticsEnabled: (enabled: boolean) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      themeMode: 'dark',
      units: 'metric',
      anatomyPreviewGender: null,
      soundEnabled: true,
      hapticsEnabled: true,
      setThemeMode: (themeMode) => set({ themeMode }),
      setUnits: (units) => set({ units }),
      setAnatomyPreviewGender: (anatomyPreviewGender) => set({ anatomyPreviewGender }),
      setSoundEnabled: (soundEnabled) => set({ soundEnabled }),
      setHapticsEnabled: (hapticsEnabled) => set({ hapticsEnabled }),
    }),
    {
      name: 'workout-done-settings-v1',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
