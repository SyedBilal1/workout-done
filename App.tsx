import React, { useCallback } from 'react';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { ThemeProvider, useAppTheme } from '@/theme/ThemeProvider';
import { DatabaseProvider } from '@/database/DatabaseProvider';
import { AppErrorBoundary } from '@/components/ScreenContainer';
import { AppNavigator } from '@/navigation/AppNavigator';

void SplashScreen.preventAutoHideAsync().catch(() => undefined);

function ThemedStatusBar(): React.JSX.Element {
  const { mode } = useAppTheme();
  return <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />;
}

export default function App(): React.JSX.Element {
  const handleDbReady = useCallback(() => {
    void SplashScreen.hideAsync().catch(() => undefined);
  }, []);

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <AppErrorBoundary>
          <ThemeProvider>
            <ThemedStatusBar />
            <DatabaseProvider onReady={handleDbReady}>
              <AppNavigator />
            </DatabaseProvider>
          </ThemeProvider>
        </AppErrorBoundary>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
