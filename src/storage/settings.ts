import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  dailyReminder: 'settings.dailyReminderEnabled',
} as const;

/** Preference only — Rule30 v1 does not schedule notifications. */
export async function getDailyReminderEnabled(): Promise<boolean> {
  const raw = await AsyncStorage.getItem(KEYS.dailyReminder);
  if (raw == null) return false;
  return raw === '1';
}

export async function setDailyReminderEnabled(enabled: boolean): Promise<void> {
  await AsyncStorage.setItem(KEYS.dailyReminder, enabled ? '1' : '0');
}

