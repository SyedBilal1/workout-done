import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G, Line, Path, Text as SvgText } from 'react-native-svg';
import Animated, { useAnimatedProps, useSharedValue, withSpring } from 'react-native-reanimated';
import { useAppTheme } from '@/theme/ThemeProvider';
import { SEMANTIC_ACCENTS, TYPOGRAPHY } from '@/theme/tokens';
import { classifyBmi, type BmiZone } from '@/utils/biometrics';
import { hapticSelection } from '@/utils/feedback';

const AnimatedLine = Animated.createAnimatedComponent(Line);

const MIN_BMI = 14;
const MAX_BMI = 38;

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number): { x: number; y: number } {
  const rad = ((angleDeg - 180) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeArc(cx: number, cy: number, r: number, startAngle: number, endAngle: number): string {
  const start = polarToCartesian(cx, cy, r, startAngle);
  const end = polarToCartesian(cx, cy, r, endAngle);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

function bmiToAngle(bmi: number): number {
  const clamped = Math.min(MAX_BMI, Math.max(MIN_BMI, bmi));
  return ((clamped - MIN_BMI) / (MAX_BMI - MIN_BMI)) * 180;
}

const ZONE_DESCRIPTIONS: Record<BmiZone, string> = {
  underweight: 'BMI < 18.5: Focus on progressive overload + a controlled +250–300 kcal surplus to build lean tissue.',
  healthy: 'BMI 18.5–24.9: Optimal cardiometabolic range. Eat at maintenance or slight surplus with 2.0g/kg protein.',
  overweight: 'BMI 25.0–29.9: Prime body-recomposition zone — a 350–500 kcal deficit + 2.2g/kg protein sheds fat while building muscle.',
  obese: 'BMI ≥ 30.0: Structured deficit + joint-friendly resistance training rapidly improves insulin sensitivity and visceral fat.',
};

export function BmiArcGauge({
  bmi,
  compact = false,
}: {
  bmi: number;
  compact?: boolean;
}): React.JSX.Element {
  const { theme } = useAppTheme();
  const { zone, label } = classifyBmi(bmi);
  const [manualZone, setManualZone] = useState<BmiZone | null>(null);
  const selectedZone = manualZone ?? zone;

  const width = compact ? 220 : 284;
  const height = compact ? 132 : 168;
  const cx = width / 2;
  const cy = height - 18;
  const r = compact ? 86 : 112;
  const strokeW = compact ? 14 : 18;

  const angleShared = useSharedValue(bmiToAngle(bmi));
  useEffect(() => {
    angleShared.value = withSpring(bmiToAngle(bmi), { damping: 16, stiffness: 110 });
  }, [bmi, angleShared]);

  const needleLen = r - strokeW * 0.7;
  const needleProps = useAnimatedProps(() => {
    const rad = ((angleShared.value - 180) * Math.PI) / 180;
    return {
      x2: cx + needleLen * Math.cos(rad),
      y2: cy + needleLen * Math.sin(rad),
    };
  });

  const segments: { key: BmiZone; from: number; to: number; color: string; title: string }[] = [
    { key: 'underweight', from: MIN_BMI, to: 18.5, color: SEMANTIC_ACCENTS.cyan, title: 'Under' },
    { key: 'healthy', from: 18.5, to: 25, color: SEMANTIC_ACCENTS.emerald, title: 'Healthy' },
    { key: 'overweight', from: 25, to: 30, color: SEMANTIC_ACCENTS.amber, title: 'Over' },
    { key: 'obese', from: 30, to: MAX_BMI, color: SEMANTIC_ACCENTS.crimson, title: 'Obese' },
  ];

  const zoneColor =
    zone === 'healthy'
      ? SEMANTIC_ACCENTS.emerald
      : zone === 'underweight'
        ? SEMANTIC_ACCENTS.cyan
        : zone === 'overweight'
          ? SEMANTIC_ACCENTS.amber
          : SEMANTIC_ACCENTS.crimson;

  return (
    <View style={styles.container}>
      <Svg width={width} height={height}>
        <G>
          {segments.map((seg) => {
            const a1 = bmiToAngle(seg.from) + 1.2;
            const a2 = bmiToAngle(seg.to) - 1.2;
            const isSelected = selectedZone === seg.key;
            return (
              <Path
                key={seg.key}
                d={describeArc(cx, cy, r, a1, a2)}
                stroke={seg.color}
                strokeWidth={isSelected ? strokeW + 3 : strokeW}
                strokeOpacity={isSelected ? 1 : 0.45}
                strokeLinecap="butt"
                fill="none"
                onPress={() => {
                  void hapticSelection();
                  setManualZone(seg.key);
                }}
              />
            );
          })}
          {[18.5, 25, 30].map((tick) => {
            const pt = polarToCartesian(cx, cy, r + strokeW * 0.95, bmiToAngle(tick));
            return (
              <SvgText
                key={tick}
                x={pt.x}
                y={pt.y}
                fontSize={compact ? 9 : 10}
                fontWeight="700"
                fill={theme.textMuted}
                textAnchor="middle"
              >
                {tick}
              </SvgText>
            );
          })}
          <AnimatedLine
            x1={cx}
            y1={cy}
            animatedProps={needleProps}
            stroke={theme.textPrimary}
            strokeWidth={3.5}
            strokeLinecap="round"
          />
          <Circle cx={cx} cy={cy} r={8} fill={zoneColor} stroke={theme.card} strokeWidth={2.5} />
        </G>
      </Svg>

      <View style={styles.readoutRow}>
        <Text style={[TYPOGRAPHY.h1, { color: theme.textPrimary }]}>{bmi.toFixed(1)}</Text>
        <View style={[styles.zonePill, { backgroundColor: `${zoneColor}26`, borderColor: zoneColor }]}>
          <Text style={[TYPOGRAPHY.caption, { color: zoneColor, fontWeight: '800' }]}>
            {label.toUpperCase()}
          </Text>
        </View>
      </View>

      {!compact ? (
        <>
          <View style={styles.legendRow}>
            {segments.map((s) => (
              <Pressable
                key={s.key}
                onPress={() => {
                  void hapticSelection();
                  setManualZone(s.key);
                }}
                style={styles.legendChip}
              >
                <View style={[styles.dot, { backgroundColor: s.color }]} />
                <Text
                  style={[
                    TYPOGRAPHY.micro,
                    { color: selectedZone === s.key ? theme.textPrimary : theme.textMuted },
                  ]}
                >
                  {s.title}
                </Text>
              </Pressable>
            ))}
          </View>
          <Text style={[TYPOGRAPHY.caption, { color: theme.textSecondary, textAlign: 'center', marginTop: 6 }]}>
            {ZONE_DESCRIPTIONS[selectedZone]}
          </Text>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  readoutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: -4,
  },
  zonePill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  legendRow: {
    flexDirection: 'row',
    gap: 14,
    marginTop: 10,
  },
  legendChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    minHeight: 28,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
