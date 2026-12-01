export type ThemeMode = 'dark' | 'light';

export interface ThemePalette {
  mode: ThemeMode;
  canvas: string;
  card: string;
  cardAlt: string;
  inset: string;
  glass: string;
  glassBorder: string;
  lightShadow: string;
  darkShadow: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  divider: string;
  anatomyBase: string;
  anatomyOutline: string;
  anatomyJoint: string;
  accent: string;
  accentSoft: string;
  primaryMuscle: string;
  primaryMuscleSoft: string;
  secondaryMuscle: string;
  secondaryMuscleSoft: string;
  cyan: string;
  cyanSoft: string;
  success: string;
  warning: string;
  danger: string;
}

export const SEMANTIC_ACCENTS = {
  emerald: '#10B981',
  crimson: '#EF4444',
  amber: '#F59E0B',
  cyan: '#06B6D4',
} as const;

export const DARK_THEME: ThemePalette = {
  mode: 'dark',
  canvas: '#0B0F19',
  card: '#141B2D',
  cardAlt: '#192238',
  inset: '#0D1322',
  glass: 'rgba(30, 41, 59, 0.65)',
  glassBorder: 'rgba(148, 163, 184, 0.22)',
  lightShadow: '#1E293B',
  darkShadow: '#060911',
  textPrimary: '#F8FAFC',
  textSecondary: '#CBD5E1',
  textMuted: '#64748B',
  divider: 'rgba(148, 163, 184, 0.14)',
  anatomyBase: '#243049',
  anatomyOutline: '#475569',
  anatomyJoint: '#94A3B8',
  accent: SEMANTIC_ACCENTS.emerald,
  accentSoft: 'rgba(16, 185, 129, 0.16)',
  primaryMuscle: SEMANTIC_ACCENTS.crimson,
  primaryMuscleSoft: 'rgba(239, 68, 68, 0.18)',
  secondaryMuscle: SEMANTIC_ACCENTS.amber,
  secondaryMuscleSoft: 'rgba(245, 158, 11, 0.18)',
  cyan: SEMANTIC_ACCENTS.cyan,
  cyanSoft: 'rgba(6, 182, 212, 0.16)',
  success: '#10B981',
  warning: '#F59E0B',
  danger: '#EF4444',
};

export const LIGHT_THEME: ThemePalette = {
  mode: 'light',
  canvas: '#EEF2F6',
  card: '#F8FAFC',
  cardAlt: '#FFFFFF',
  inset: '#E2E8F0',
  glass: 'rgba(255, 255, 255, 0.72)',
  glassBorder: 'rgba(15, 23, 42, 0.10)',
  lightShadow: '#FFFFFF',
  darkShadow: '#CBD5E1',
  textPrimary: '#0F172A',
  textSecondary: '#334155',
  textMuted: '#64748B',
  divider: 'rgba(15, 23, 42, 0.09)',
  anatomyBase: '#CBD5E1',
  anatomyOutline: '#64748B',
  anatomyJoint: '#475569',
  accent: SEMANTIC_ACCENTS.emerald,
  accentSoft: 'rgba(16, 185, 129, 0.14)',
  primaryMuscle: SEMANTIC_ACCENTS.crimson,
  primaryMuscleSoft: 'rgba(239, 68, 68, 0.15)',
  secondaryMuscle: SEMANTIC_ACCENTS.amber,
  secondaryMuscleSoft: 'rgba(245, 158, 11, 0.15)',
  cyan: SEMANTIC_ACCENTS.cyan,
  cyanSoft: 'rgba(6, 182, 212, 0.14)',
  success: '#059669',
  warning: '#D97706',
  danger: '#DC2626',
};

export const SPACING = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  tabBarClearance: 108,
} as const;

export const RADII = {
  sm: 12,
  md: 18,
  lg: 24,
  xl: 30,
  pill: 999,
} as const;

export const TYPOGRAPHY = {
  hero: { fontSize: 32, fontWeight: '800' as const, letterSpacing: -0.6 },
  h1: { fontSize: 24, fontWeight: '800' as const, letterSpacing: -0.4 },
  h2: { fontSize: 19, fontWeight: '700' as const, letterSpacing: -0.2 },
  h3: { fontSize: 16, fontWeight: '700' as const },
  body: { fontSize: 14, fontWeight: '500' as const, lineHeight: 20 },
  caption: { fontSize: 12, fontWeight: '600' as const, letterSpacing: 0.2 },
  micro: { fontSize: 11, fontWeight: '700' as const, letterSpacing: 0.5 },
} as const;
