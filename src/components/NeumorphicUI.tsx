import React from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { useAppTheme } from '@/theme/ThemeProvider';
import { neumorphicInset, neumorphicRaised, type NeumorphicDepth } from '@/theme/neumorphism';
import { getGlassConfig } from '@/theme/glass';
import { RADII, SPACING, TYPOGRAPHY } from '@/theme/tokens';
import { hapticLight, hapticSelection } from '@/utils/feedback';

export function NeumorphicCard({
  children,
  depth = 'md',
  style,
  padding = SPACING.md,
}: {
  children: React.ReactNode;
  depth?: NeumorphicDepth;
  style?: StyleProp<ViewStyle>;
  padding?: number;
}): React.JSX.Element {
  const { theme } = useAppTheme();
  return (
    <View style={[styles.cardBase, neumorphicRaised(theme, depth), { padding }, style]}>
      {children}
    </View>
  );
}

export function NeumorphicInset({
  children,
  style,
  padding = SPACING.sm,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  padding?: number;
}): React.JSX.Element {
  const { theme } = useAppTheme();
  return (
    <View style={[styles.insetBase, neumorphicInset(theme), { padding }, style]}>{children}</View>
  );
}

export function GlassPanel({
  children,
  style,
  padding = SPACING.md,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  padding?: number;
}): React.JSX.Element {
  const { theme, blurTargetRef } = useAppTheme();
  const glass = getGlassConfig(theme);

  return (
    <BlurView
      intensity={glass.intensity}
      tint={glass.tint}
      blurTarget={Platform.OS === 'android' ? blurTargetRef : undefined}
      blurMethod={Platform.OS === 'android' ? 'dimezisBlurViewSdk31Plus' : undefined}
      style={[styles.glassBase, glass.overlayStyle, { padding }, style]}
    >
      {children}
    </BlurView>
  );
}

export function NeumorphicButton({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  compact = false,
  style,
  accessibilityLabel,
}: {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'cyan';
  disabled?: boolean;
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}): React.JSX.Element {
  const { theme } = useAppTheme();

  const bg =
    variant === 'primary'
      ? theme.accent
      : variant === 'danger'
        ? theme.danger
        : variant === 'cyan'
          ? theme.cyan
          : theme.card;
  const fg = variant === 'secondary' ? theme.textPrimary : '#06120E';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      disabled={disabled}
      onPress={() => {
        void hapticLight();
        onPress();
      }}
      style={({ pressed }) => [
        styles.btn,
        variant === 'secondary' ? neumorphicRaised(theme, 'sm') : null,
        {
          backgroundColor: bg,
          paddingVertical: compact ? 9 : 13,
          paddingHorizontal: compact ? 14 : 20,
          opacity: disabled ? 0.45 : pressed ? 0.86 : 1,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
        style,
      ]}
    >
      <Text
        style={[
          TYPOGRAPHY.body,
          {
            color: variant === 'danger' ? '#FFFFFF' : fg,
            fontWeight: '800',
            textAlign: 'center',
          },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (next: T) => void;
}): React.JSX.Element {
  const { theme } = useAppTheme();

  return (
    <View style={[styles.segmentTrack, neumorphicInset(theme)]}>
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <Pressable
            key={opt.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => {
              if (!active) {
                void hapticSelection();
                onChange(opt.value);
              }
            }}
            style={[
              styles.segmentPill,
              active && {
                backgroundColor: theme.accent,
              },
            ]}
          >
            <Text
              numberOfLines={1}
              style={[
                TYPOGRAPHY.caption,
                {
                  color: active ? '#04130E' : theme.textSecondary,
                  fontWeight: active ? '800' : '600',
                },
              ]}
            >
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Badge({
  label,
  tone = 'emerald',
}: {
  label: string;
  tone?: 'emerald' | 'crimson' | 'amber' | 'cyan' | 'neutral';
}): React.JSX.Element {
  const { theme } = useAppTheme();
  const map = {
    emerald: { bg: theme.accentSoft, fg: theme.accent },
    crimson: { bg: theme.primaryMuscleSoft, fg: theme.primaryMuscle },
    amber: { bg: theme.secondaryMuscleSoft, fg: theme.secondaryMuscle },
    cyan: { bg: theme.cyanSoft, fg: theme.cyan },
    neutral: { bg: theme.inset, fg: theme.textSecondary },
  }[tone];

  return (
    <View style={[styles.badge, { backgroundColor: map.bg, borderColor: map.fg }]}>
      <Text style={[TYPOGRAPHY.micro, { color: map.fg }]}>{label}</Text>
    </View>
  );
}

export function NumberStepper({
  label,
  value,
  step = 1,
  min = 0,
  max = 999,
  suffix = '',
  onChange,
}: {
  label: string;
  value: number;
  step?: number;
  min?: number;
  max?: number;
  suffix?: string;
  onChange: (next: number) => void;
}): React.JSX.Element {
  const { theme } = useAppTheme();
  const adjust = (dir: -1 | 1): void => {
    void hapticSelection();
    const raw = Math.round((value + dir * step) * 100) / 100;
    onChange(Math.min(max, Math.max(min, raw)));
  };

  return (
    <View style={styles.stepperWrap}>
      <Text style={[TYPOGRAPHY.caption, { color: theme.textSecondary, marginBottom: 6 }]}>
        {label}
      </Text>
      <View style={[styles.stepperRow, neumorphicInset(theme)]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Decrease ${label}`}
          onPress={() => adjust(-1)}
          style={styles.stepBtn}
        >
          <Text style={[TYPOGRAPHY.h2, { color: theme.accent }]}>−</Text>
        </Pressable>
        <Text style={[TYPOGRAPHY.h3, { color: theme.textPrimary }]}>
          {Number.isInteger(step) ? Math.round(value) : value.toFixed(1)}
          {suffix ? ` ${suffix}` : ''}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Increase ${label}`}
          onPress={() => adjust(1)}
          style={styles.stepBtn}
        >
          <Text style={[TYPOGRAPHY.h2, { color: theme.accent }]}>+</Text>
        </Pressable>
      </View>
    </View>
  );
}

export function ProgressBar({
  progress,
  color,
  height = 8,
}: {
  progress: number;
  color: string;
  height?: number;
}): React.JSX.Element {
  const { theme } = useAppTheme();
  const pct = Math.min(100, Math.max(0, progress * 100));
  return (
    <View style={[styles.progressTrack, { height, backgroundColor: theme.inset }]}>
      <View
        style={{
          width: `${pct}%`,
          height: '100%',
          borderRadius: RADII.pill,
          backgroundColor: color,
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  cardBase: {
    borderRadius: RADII.lg,
  },
  insetBase: {
    borderRadius: RADII.md,
  },
  glassBase: {
    borderRadius: RADII.lg,
    overflow: 'hidden',
  },
  btn: {
    minHeight: 46,
    borderRadius: RADII.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  segmentTrack: {
    flexDirection: 'row',
    borderRadius: RADII.pill,
    padding: 4,
    gap: 4,
  },
  segmentPill: {
    flex: 1,
    minHeight: 38,
    borderRadius: RADII.pill,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  badge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADII.pill,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  stepperWrap: {
    flex: 1,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: RADII.md,
    paddingHorizontal: 6,
    minHeight: 46,
  },
  stepBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressTrack: {
    width: '100%',
    borderRadius: RADII.pill,
    overflow: 'hidden',
  },
});
