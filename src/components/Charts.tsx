import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { useAppTheme } from '@/theme/ThemeProvider';
import { TYPOGRAPHY } from '@/theme/tokens';
import type { DailyVolumeBar, WeightTrendPoint } from '@/utils/analytics';
import { displayWeightValue, type UnitSystem } from '@/utils/units';
import { hapticSelection } from '@/utils/feedback';

export function WeightTrendChart({
  points,
  targetWeightKg,
  units,
}: {
  points: WeightTrendPoint[];
  targetWeightKg: number;
  units: UnitSystem;
}): React.JSX.Element {
  const { theme } = useAppTheme();
  const [selectedIdx, setSelectedIdx] = useState<number>(Math.max(0, points.length - 1));

  if (points.length === 0) {
    return (
      <Text style={[TYPOGRAPHY.caption, { color: theme.textMuted }]}>
        Log your weight to unlock your 7-day moving average trend line.
      </Text>
    );
  }

  const W = 310;
  const H = 148;
  const padL = 36;
  const padR = 14;
  const padT = 16;
  const padB = 26;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const vals = points.map((p) => displayWeightValue(p.weightKg, units));
  const maVals = points.map((p) => displayWeightValue(p.movingAvgKg, units));
  const targetVal = displayWeightValue(targetWeightKg, units);

  const allNums = [...vals, ...maVals, targetVal];
  const minY = Math.min(...allNums) - 1.5;
  const maxY = Math.max(...allNums) + 1.5;
  const spanY = Math.max(2, maxY - minY);

  const toX = (i: number): number =>
    points.length === 1 ? padL + plotW / 2 : padL + (i / (points.length - 1)) * plotW;
  const toY = (v: number): number => padT + plotH - ((v - minY) / spanY) * plotH;

  const rawPath = vals
    .map((v, i) => `${i === 0 ? 'M' : 'L'} ${toX(i).toFixed(1)} ${toY(v).toFixed(1)}`)
    .join(' ');
  const maPath = maVals
    .map((v, i) => `${i === 0 ? 'M' : 'L'} ${toX(i).toFixed(1)} ${toY(v).toFixed(1)}`)
    .join(' ');

  const safeIdx = Math.min(points.length - 1, Math.max(0, selectedIdx));
  const activePoint = points[safeIdx]!;
  const unitSuffix = units === 'imperial' ? 'lb' : 'kg';

  return (
    <View>
      <View style={styles.headerRow}>
        <Text style={[TYPOGRAPHY.caption, { color: theme.textSecondary }]}>
          {activePoint.loggedOn}:{' '}
          <Text style={{ color: theme.textPrimary, fontWeight: '800' }}>
            {displayWeightValue(activePoint.weightKg, units)} {unitSuffix}
          </Text>
        </Text>
        <Text style={[TYPOGRAPHY.caption, { color: theme.cyan }]}>
          7d Avg: {displayWeightValue(activePoint.movingAvgKg, units)} {unitSuffix}
        </Text>
      </View>
      <Svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`}>
        {/* Target weight dashed guide */}
        <Line
          x1={padL}
          y1={toY(targetVal)}
          x2={W - padR}
          y2={toY(targetVal)}
          stroke={theme.accent}
          strokeDasharray="4 4"
          strokeWidth={1.3}
          opacity={0.7}
        />
        <SvgText x={padL - 4} y={toY(maxY - 0.5) + 4} fontSize={9} fill={theme.textMuted} textAnchor="end">
          {Math.round(maxY)}
        </SvgText>
        <SvgText x={padL - 4} y={toY(minY + 0.5)} fontSize={9} fill={theme.textMuted} textAnchor="end">
          {Math.round(minY)}
        </SvgText>

        {points.length > 1 ? (
          <>
            <Path d={rawPath} stroke={theme.textMuted} strokeWidth={1.5} fill="none" opacity={0.55} />
            <Path d={maPath} stroke={theme.cyan} strokeWidth={2.8} fill="none" strokeLinecap="round" />
          </>
        ) : null}

        {vals.map((v, i) => (
          <Circle
            key={points[i]!.loggedOn}
            cx={toX(i)}
            cy={toY(v)}
            r={i === safeIdx ? 5.5 : 3.5}
            fill={i === safeIdx ? theme.accent : theme.cyan}
            onPress={() => {
              void hapticSelection();
              setSelectedIdx(i);
            }}
          />
        ))}
      </Svg>
    </View>
  );
}

export function WeeklyVolumeChart({ bars }: { bars: DailyVolumeBar[] }): React.JSX.Element {
  const { theme } = useAppTheme();
  const [selected, setSelected] = useState<number>(bars.length - 1);
  const maxVol = Math.max(100, ...bars.map((b) => b.volumeKg));

  const W = 310;
  const H = 138;
  const padT = 16;
  const padB = 26;
  const barSlot = W / Math.max(1, bars.length);
  const active = bars[Math.min(bars.length - 1, Math.max(0, selected))];

  return (
    <View>
      {active ? (
        <Text style={[TYPOGRAPHY.caption, { color: theme.textSecondary, marginBottom: 4 }]}>
          {active.dayLabel} ({active.isoDate.slice(5)}):{' '}
          <Text style={{ color: theme.accent, fontWeight: '800' }}>
            {Math.round(active.volumeKg)} kg vol
          </Text>{' '}
          • {active.setsCount} sets
        </Text>
      ) : null}
      <Svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`}>
        {bars.map((b, i) => {
          const h = Math.max(5, ((H - padT - padB) * b.volumeKg) / maxVol);
          const x = i * barSlot + barSlot * 0.22;
          const bw = barSlot * 0.56;
          const y = H - padB - h;
          const isSel = i === selected;
          return (
            <React.Fragment key={b.isoDate}>
              <Rect
                x={x}
                y={y}
                width={bw}
                height={h}
                rx={6}
                fill={b.volumeKg > 0 ? (isSel ? theme.accent : theme.cyan) : theme.inset}
                opacity={isSel ? 1 : 0.78}
                onPress={() => {
                  void hapticSelection();
                  setSelected(i);
                }}
              />
              <SvgText
                x={x + bw / 2}
                y={H - 8}
                fontSize={10}
                fontWeight={isSel ? '800' : '600'}
                fill={isSel ? theme.textPrimary : theme.textMuted}
                textAnchor="middle"
              >
                {b.dayLabel}
              </SvgText>
            </React.Fragment>
          );
        })}
      </Svg>
      <View style={styles.quickTapRow}>
        {bars.map((b, i) => (
          <Pressable
            key={b.isoDate}
            accessibilityLabel={`${b.dayLabel} volume ${Math.round(b.volumeKg)} kilograms`}
            onPress={() => setSelected(i)}
            style={styles.tapZone}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  quickTapRow: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 120,
    flexDirection: 'row',
  },
  tapZone: {
    flex: 1,
  },
});
