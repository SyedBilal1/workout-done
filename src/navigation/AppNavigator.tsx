import React, { useEffect } from 'react';
import { Platform } from 'react-native';
import {
  DefaultTheme,
  NavigationContainer,
  useNavigationContainerRef,
} from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as Notifications from 'expo-notifications';
import type { MainTabParamList, RootStackParamList } from './types';
import { useAppTheme } from '@/theme/ThemeProvider';
import { useAppDataStore } from '@/state/appDataStore';
import { GlassTabBar } from '@/components/GlassTabBar';
import { EditProfileScreen, OnboardingScreen } from '@/screens/OnboardingScreen';
import { DashboardScreen } from '@/screens/DashboardScreen';
import { WorkoutsScreen } from '@/screens/WorkoutsScreen';
import { ExerciseDetailScreen } from '@/screens/ExerciseDetailScreen';
import { WorkoutPlayerScreen } from '@/screens/WorkoutPlayerScreen';
import { Exercise3DPlayerScreen } from '@/screens/Exercise3DPlayer';
import { LiveFormCoachScreen } from '@/screens/LiveFormCoachScreen';
import { DietScreen } from '@/screens/DietScreen';
import { CustomDietBuilderScreen } from '@/screens/CustomDietBuilderScreen';
import { NutrientGuideScreen } from '@/screens/NutrientGuideScreen';
import { BookDetailScreen, BooksScreen } from '@/screens/BooksScreen';
import { ProfileScreen } from '@/screens/ProfileScreen';

const Tab = createBottomTabNavigator<MainTabParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();

function MainTabsNavigator(): React.JSX.Element {
  return (
    <Tab.Navigator
      tabBar={(props) => <GlassTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="Workouts" component={WorkoutsScreen} />
      <Tab.Screen name="Diet" component={DietScreen} />
      <Tab.Screen name="Books" component={BooksScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

export function AppNavigator(): React.JSX.Element {
  const { theme } = useAppTheme();
  const profile = useAppDataStore((s) => s.profile);
  const navRef = useNavigationContainerRef<RootStackParamList>();

  // Deep-link notification taps directly into the matching tab
  useEffect(() => {
    if (Platform.OS === 'web') return;
    const handleTab = (tab: unknown): void => {
      if (!profile || !navRef.isReady()) return;
      if (tab === 'Workouts' || tab === 'Diet' || tab === 'Profile' || tab === 'Dashboard') {
        navRef.navigate('MainTabs', { screen: tab });
      }
    };

    try {
      const last = Notifications.getLastNotificationResponse();
      if (last) {
        handleTab(last.notification.request.content.data?.tab);
        Notifications.clearLastNotificationResponse();
      }

      const sub = Notifications.addNotificationResponseReceivedListener((res) => {
        handleTab(res.notification.request.content.data?.tab);
        Notifications.clearLastNotificationResponse();
      });
      return () => sub.remove();
    } catch {
      return undefined;
    }
  }, [profile, navRef]);

  const navTheme = {
    ...DefaultTheme,
    dark: theme.mode === 'dark',
    colors: {
      ...DefaultTheme.colors,
      primary: theme.accent,
      background: theme.canvas,
      card: theme.card,
      text: theme.textPrimary,
      border: theme.divider,
      notification: theme.primaryMuscle,
    },
  };

  return (
    <NavigationContainer ref={navRef} theme={navTheme}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!profile ? (
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        ) : (
          <>
            <Stack.Screen name="MainTabs" component={MainTabsNavigator} />
            <Stack.Screen name="ExerciseDetail" component={ExerciseDetailScreen} />
            <Stack.Screen name="WorkoutPlayer" component={WorkoutPlayerScreen} />
            <Stack.Screen name="Exercise3DPlayer" component={Exercise3DPlayerScreen} />
            <Stack.Screen name="LiveFormCoach" component={LiveFormCoachScreen} />
            <Stack.Screen
              name="NutrientGuide"
              component={NutrientGuideScreen}
              options={{ presentation: 'modal' }}
            />
            <Stack.Screen name="CustomDietBuilder" component={CustomDietBuilderScreen} />
            <Stack.Screen name="BookDetail" component={BookDetailScreen} />
            <Stack.Screen
              name="EditProfile"
              component={EditProfileScreen}
              options={{ presentation: 'modal' }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
