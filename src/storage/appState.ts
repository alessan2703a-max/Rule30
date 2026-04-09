import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AppStateV1 } from '../domain/types';

const STORAGE_KEY = 'rule30.appState';

export function createEmptyState(): AppStateV1 {
  return { version: 1, challengesById: {} };
}

export async function loadAppState(): Promise<AppStateV1> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) return createEmptyState();
  const parsed = JSON.parse(raw) as unknown;
  // MVP: only v1 exists
  if (typeof parsed === 'object' && parsed && (parsed as any).version === 1) {
    return parsed as AppStateV1;
  }
  return createEmptyState();
}

export async function saveAppState(state: AppStateV1): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

