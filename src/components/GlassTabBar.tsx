import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { BlurView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { useAppTheme } from '@/theme/ThemeProvider';
import { getGlassConfig } from '@/theme/glass';
import { RADII, TYPOGRAPHY } from '@/theme/tokens';
import { hapticSelection } from '@/utils/feedback';

function TabVectorIcon({
  routeName,
  color,
}: {
  routeName: string;
  color: string;
}): React.JSX.Element {
  switch (routeName) {
    case 'Dashboard':
      return (
        <Svg width={22} height={22} viewBox="0 0 24 24">
          <Rect x="3" y="3" width="8" height="8" rx="2.2" stroke={color} strokeWidth="2" fill="none" />
          <Rect x="13" y="3" width="8" height="5" rx="2" stroke={color} strokeWidth="2" fill="none" />
          <Rect x="13" y="10" width="8" height="11" rx="2.2" stroke={color} strokeWidth="2" fill="none" />
          <Rect x="3" y="13" width="8" height="8" rx="2.2" stroke={color} strokeWidth="2" fill="none" />
        </Svg>
      );
    case 'Workouts':
      return (
        <Svg width={22} height={22} viewBox="0 0 24 24">
          <Path
            d="M 3 9 V 15 M 6.5 7 V 17 M 17.5 7 V 17 M 21 9 V 15 M 6.5 12 H 17.5"
            stroke={color}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </Svg>
      );
    case 'Diet':
      return (
        <Svg width={22} height={22} viewBox="0 0 24 24">
          <Path
            d="M 12 3 C 16.5 3 20 6.5 20 11.5 C 20 17 15.5 21 12 21 C 8.5 21 4 17 4 11.5 C 4 6.5 7.5 3 12 3 Z"
            stroke={color}
            strokeWidth="2"
            fill="none"
          />
          <Path d="M 12 3 C 12 1 14.5 1 16 2" stroke={color} strokeWidth="2" strokeLinecap="round" />
        </Svg>
      );
    case 'Books':
      return (
        <Svg width={22} height={22} viewBox="0 0 24 24">
          <Path
            d="M 4 5.5 C 4 4.4 4.9 3.5 6 3.5 H 19 V 19.5 H 6 C 4.9 19.5 4 20.4 4 21.5 V 5.5 Z M 4 19.5 C 4 18.4 4.9 17.5 6 17.5 H 19"
            stroke={color}
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
        </Svg>
      );
    default:
      return (
        <Svg width={22} height={22} viewBox="0 0 24 24">
          <Circle cx="12" cy="8" r="4" stroke={color} strokeWidth="2" fill="none" />
          <Path
            d="M 5 20 C 5 16.2 8.1 14 12 14 C 15.9 14 19 16.2 19 20"
            stroke={color}
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
        </Svg>
      );
  }
}

const TAB_LABELS: Record<string, string> = {
  Dashboard: 'Dashboard',
  Workouts: 'Workouts',
  Diet: 'Diet & BMI',
  Books: 'Books',
  Profile: 'Profile',
};

export function GlassTabBar({ state, navigation }: BottomTabBarProps): React.JSX.Element {
  const { theme, blurTargetRef } = useAppTheme();
  const insets = useSafeAreaInsets();
  const glass = getGlassConfig(theme);

  return (
    <View
      pointerEvents="box-none"
      style={[styles.outerWrap, { bottom: Math.max(12, insets.bottom + 6) }]}
    >
      <BlurView
        intensity={glass.intensity}
        tint={glass.tint}
        blurTarget={Platform.OS === 'android' ? blurTargetRef : undefined}
        blurMethod={Platform.OS === 'android' ? 'dimezisBlurViewSdk31Plus' : undefined}
        style={[styles.bar, glass.overlayStyle]}
      >
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const color = isFocused ? theme.accent : theme.textMuted;

          const onPress = (): void => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              void hapticSelection();
              navigation.navigate(route.name);
            }
          };

          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: isFocused }}
              accessibilityLabel={TAB_LABELS[route.name] ?? route.name}
              onPress={onPress}
              style={[
                styles.tabItem,
                isFocused && { backgroundColor: theme.accentSoft },
              ]}
            >
              <TabVectorIcon routeName={route.name} color={color} />
              <Text
                numberOfLines={1}
                style={[
                  TYPOGRAPHY.micro,
                  {
                    color,
                    fontSize: 10,
                    fontWeight: isFocused ? '800' : '600',
                    marginTop: 3,
                  },
                ]}
              >
                {TAB_LABELS[route.name] ?? route.name}
              </Text>
            </Pressable>
          );
        })}
      </BlurView>
    </View>
  );
}

const styles = StyleSheet.create({
  outerWrap: {
    position: 'absolute',
    left: 14,
    right: 14,
  },
  bar: {
    flexDirection: 'row',
    borderRadius: RADII.xl,
    overflow: 'hidden',
    paddingVertical: 7,
    paddingHorizontal: 6,
    justifyContent: 'space-between',
  },
  tabItem: {
    flex: 1,
    minHeight: 50,
    borderRadius: RADII.lg,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
});
