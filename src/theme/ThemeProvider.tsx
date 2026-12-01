import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ComponentRef,
} from 'react';
import { type View } from 'react-native';
import * as SystemUI from 'expo-system-ui';
import { DARK_THEME, LIGHT_THEME, type ThemeMode, type ThemePalette } from './tokens';
import { useSettingsStore } from '@/state/settingsStore';

type NativeViewInstance = ComponentRef<typeof View>;

interface ThemeContextValue {
  theme: ThemePalette;
  mode: ThemeMode;
  toggleTheme: () => void;
  setMode: (mode: ThemeMode) => void;
  blurTargetRef: React.RefObject<NativeViewInstance | null>;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: DARK_THEME,
  mode: 'dark',
  toggleTheme: () => undefined,
  setMode: () => undefined,
  blurTargetRef: { current: null },
});

export function ThemeProvider({ children }: { children: React.ReactNode }): React.JSX.Element {
  const mode = useSettingsStore((s) => s.themeMode);
  const setThemeMode = useSettingsStore((s) => s.setThemeMode);
  const blurTargetRef = useRef<NativeViewInstance | null>(null);

  const theme = mode === 'light' ? LIGHT_THEME : DARK_THEME;

  useEffect(() => {
    void SystemUI.setBackgroundColorAsync(theme.canvas).catch(() => undefined);
  }, [theme.canvas]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      mode,
      toggleTheme: () => setThemeMode(mode === 'dark' ? 'light' : 'dark'),
      setMode: setThemeMode,
      blurTargetRef,
    }),
    [theme, mode, setThemeMode],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useAppTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}
