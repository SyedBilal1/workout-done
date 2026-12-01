import type { BlurTint } from 'expo-blur';
import type { ViewStyle } from 'react-native';
import type { ThemePalette } from './tokens';

export interface GlassConfig {
  intensity: number;
  tint: BlurTint;
  overlayStyle: ViewStyle;
}

export function getGlassConfig(theme: ThemePalette): GlassConfig {
  return {
    intensity: theme.mode === 'dark' ? 48 : 65,
    tint: theme.mode === 'dark' ? 'dark' : 'light',
    overlayStyle: {
      backgroundColor: theme.glass,
      borderWidth: 1,
      borderColor: theme.glassBorder,
    },
  };
}
