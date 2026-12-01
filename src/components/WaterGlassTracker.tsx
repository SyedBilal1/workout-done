import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { ClipPath, Defs, Path, Rect } from 'react-native-svg';
import { useAppTheme } from '@/theme/ThemeProvider';
import { SEMANTIC_ACCENTS, TYPOGRAPHY } from '@/theme/tokens';
import { NeumorphicButton } from './NeumorphicUI';

export function WaterGlassTracker({
  currentMl,
  targetMl,
  onAddMl,
}: {
  currentMl: number;
  targetMl: number;
  onAddMl: (deltaMl: number) => void;
}): React.JSX.Element {
  const { theme } = useAppTheme();
  const safeTarget = Math.max(1500, targetMl);
  const ratio = Math.min(1, Math.max(0, currentMl / safeTarget));
  const glasses = Math.round(currentMl / 250);
  const targetGlasses = Math.round(safeTarget / 250);

  const glassH = 96;
  const fillHeight = Math.round(78 * ratio);
  const fillY = 88 - fillHeight;

  return (
    <View style={styles.row}>
      <View style={styles.glassWrap}>
        <Svg width={68} height={glassH} viewBox="0 0 68 96">
          <Defs>
            <ClipPath id="glass-clip">
              <Path d="M 10 10 L 58 10 L 51 88 Q 50 92 45 92 L 23 92 Q 18 92 17 88 Z" />
            </ClipPath>
          </Defs>
          <Path
            d="M 10 10 L 58 10 L 51 88 Q 50 92 45 92 L 23 92 Q 18 92 17 88 Z"
            fill={theme.inset}
          />
          <Rect
            x="6"
            y={fillY}
            width="56"
            height={fillHeight + 8}
            fill={SEMANTIC_ACCENTS.cyan}
            opacity={0.85}
            clipPath="url(#glass-clip)"
          />
          <Path
            d="M 10 10 L 58 10 L 51 88 Q 50 92 45 92 L 23 92 Q 18 92 17 88 Z"
            fill="none"
            stroke={SEMANTIC_ACCENTS.cyan}
            strokeWidth="2.4"
          />
        </Svg>
      </View>

      <View style={styles.controls}>
        <Text style={[TYPOGRAPHY.h3, { color: theme.textPrimary }]}>
          {currentMl} / {safeTarget} ml
        </Text>
        <Text style={[TYPOGRAPHY.caption, { color: theme.cyan }]}>
          {glasses} of {targetGlasses} glasses (250 ml each) • {Math.round(ratio * 100)}%
        </Text>
        <View style={styles.btnRow}>
          <NeumorphicButton
            label="+250 ml"
            variant="cyan"
            compact
            onPress={() => onAddMl(250)}
            style={styles.flex}
          />
          <NeumorphicButton
            label="+500 ml"
            variant="secondary"
            compact
            onPress={() => onAddMl(500)}
            style={styles.flex}
          />
          <NeumorphicButton
            label="−250"
            variant="secondary"
            compact
            disabled={currentMl <= 0}
            onPress={() => onAddMl(-250)}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  glassWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  controls: {
    flex: 1,
    gap: 6,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  flex: {
    flex: 1,
  },
});
