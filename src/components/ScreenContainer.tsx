import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlurTargetView } from 'expo-blur';
import { useAppTheme } from '@/theme/ThemeProvider';
import { SPACING, TYPOGRAPHY } from '@/theme/tokens';
import { NeumorphicButton } from './NeumorphicUI';

export function ScreenContainer({
  children,
  scroll = true,
  padBottomForTabBar = true,
  contentStyle,
}: {
  children: React.ReactNode;
  scroll?: boolean;
  padBottomForTabBar?: boolean;
  contentStyle?: ViewStyle;
}): React.JSX.Element {
  const { theme, blurTargetRef } = useAppTheme();

  const inner = scroll ? (
    <ScrollView
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={[
        styles.scrollContent,
        { paddingBottom: padBottomForTabBar ? SPACING.tabBarClearance : SPACING.xl },
        contentStyle,
      ]}
    >
      {children}
    </ScrollView>
  ) : (
    <View
      style={[
        styles.flex,
        styles.scrollContent,
        { paddingBottom: padBottomForTabBar ? SPACING.tabBarClearance : SPACING.lg },
        contentStyle,
      ]}
    >
      {children}
    </View>
  );

  return (
    <BlurTargetView ref={blurTargetRef} style={[styles.flex, { backgroundColor: theme.canvas }]}>
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.flex}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          {inner}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </BlurTargetView>
  );
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message || 'Unexpected rendering error' };
  }

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <SafeAreaView style={styles.errWrap}>
          <Text style={[TYPOGRAPHY.h1, { color: '#F8FAFC', marginBottom: 8 }]}>
            Something Interrupted Your Session
          </Text>
          <Text style={[TYPOGRAPHY.body, { color: '#94A3B8', marginBottom: 20, textAlign: 'center' }]}>
            {this.state.message}
          </Text>
          <NeumorphicButton
            label="Reload Screen"
            onPress={() => this.setState({ hasError: false, message: '' })}
          />
        </SafeAreaView>
      );
    }
    return this.props.children;
  }
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scrollContent: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.sm,
    gap: SPACING.md,
  },
  errWrap: {
    flex: 1,
    backgroundColor: '#0B0F19',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
});
