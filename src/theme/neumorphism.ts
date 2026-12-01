import { Platform, type ViewStyle } from 'react-native';
import type { ThemePalette } from './tokens';

export type NeumorphicDepth = 'sm' | 'md' | 'lg';

const DEPTH_OFFSET: Record<NeumorphicDepth, { dist: number; blur: number }> = {
  sm: { dist: 4, blur: 9 },
  md: { dist: 7, blur: 15 },
  lg: { dist: 10, blur: 22 },
};

export function neumorphicRaised(theme: ThemePalette, depth: NeumorphicDepth = 'md'): ViewStyle {
  const { dist, blur } = DEPTH_OFFSET[depth];
  const borderHighlight =
    theme.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(255, 255, 255, 0.85)';

  // RN 0.88 New Architecture supports multi-directional CSS boxShadow on Android API 28+ and iOS
  const boxShadow = `${-dist}px ${-dist}px ${blur}px 0px ${theme.lightShadow}, ${dist}px ${dist}px ${blur}px 0px ${theme.darkShadow}`;

  if (Platform.OS === 'android' && typeof Platform.Version === 'number' && Platform.Version < 28) {
    return {
      backgroundColor: theme.card,
      borderWidth: 1,
      borderColor: borderHighlight,
      elevation: depth === 'sm' ? 3 : depth === 'md' ? 6 : 9,
    };
  }

  return {
    backgroundColor: theme.card,
    borderWidth: 1,
    borderColor: borderHighlight,
    boxShadow,
  };
}

export function neumorphicInset(theme: ThemePalette): ViewStyle {
  const boxShadow = `inset 3px 3px 7px 0px ${theme.darkShadow}, inset -3px -3px 7px 0px ${theme.lightShadow}`;
  if (Platform.OS === 'android' && typeof Platform.Version === 'number' && Platform.Version < 28) {
    return {
      backgroundColor: theme.inset,
      borderWidth: 1,
      borderColor: theme.divider,
    };
  }
  return {
    backgroundColor: theme.inset,
    borderWidth: 1,
    borderColor: theme.divider,
    boxShadow,
  };
}
