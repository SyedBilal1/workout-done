import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useAppTheme } from '@/theme/ThemeProvider';
import { TYPOGRAPHY } from '@/theme/tokens';

export function AnimatedRing({
  size = 96,
  strokeWidth = 10,
  progress,
  color,
  valueText,
  label,
  subLabel,
}: {
  size?: number;
  strokeWidth?: number;
  progress: number;
  color: string;
  valueText: string;
  label: string;
  subLabel?: string;
}): React.JSX.Element {
  const { theme } = useAppTheme();
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(1, Math.max(0, Number.isFinite(progress) ? progress : 0));
  const strokeDashoffset = circumference * (1 - clamped);

  return (
    <View style={styles.wrap}>
      <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
        <Svg width={size} height={size}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={theme.inset}
            strokeWidth={strokeWidth}
            fill="none"
          />
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={`${circumference} ${circumference}`}
            strokeDashoffset={strokeDashoffset}
            fill="none"
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        </Svg>
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          <View style={styles.centerLabel}>
            <Text style={[TYPOGRAPHY.h3, { color: theme.textPrimary, fontSize: 14 }]}>
              {valueText}
            </Text>
            {subLabel ? (
              <Text style={[TYPOGRAPHY.micro, { color: theme.textMuted, fontSize: 10 }]}>
                {subLabel}
              </Text>
            ) : null}
          </View>
        </View>
      </View>
      <Text style={[TYPOGRAPHY.caption, { color: theme.textSecondary, marginTop: 6 }]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
  },
  centerLabel: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
