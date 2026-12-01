import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';
import * as WebBrowser from 'expo-web-browser';
import { ALLOWED_EXTERNAL_HOSTS } from '@/data/books';
import { useSettingsStore } from '@/state/settingsStore';

export async function hapticLight(): Promise<void> {
  if (!useSettingsStore.getState().hapticsEnabled) return;
  if (Platform.OS === 'android') {
    await Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Clock_Tick).catch(() => undefined);
  } else {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
  }
}

export async function hapticSelection(): Promise<void> {
  if (!useSettingsStore.getState().hapticsEnabled) return;
  await Haptics.selectionAsync().catch(() => undefined);
}

export async function hapticSuccess(): Promise<void> {
  if (!useSettingsStore.getState().hapticsEnabled) return;
  if (Platform.OS === 'android') {
    await Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Confirm).catch(() => undefined);
  } else {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
  }
}

export async function hapticPR(): Promise<void> {
  if (!useSettingsStore.getState().hapticsEnabled) return;
  await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => undefined);
}

export async function hapticTimerComplete(): Promise<void> {
  if (!useSettingsStore.getState().hapticsEnabled) return;
  await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => undefined);
}

export async function openSafeExternalUrl(url: string): Promise<boolean> {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.replace(/^www\./, '');
    if (!ALLOWED_EXTERNAL_HOSTS.has(host)) return false;
    await WebBrowser.openBrowserAsync(url, {
      toolbarColor: '#0B0F19',
      controlsColor: '#10B981',
      presentationStyle: WebBrowser.WebBrowserPresentationStyle.PAGE_SHEET,
    });
    return true;
  } catch {
    return false;
  }
}
