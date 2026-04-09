import { addDaysKey, diffDaysKey, getTodayKeyLocal } from './date';
import type { Challenge, DayRecord, Rule } from './types';

function randomId(prefix: string) {
  return `${prefix}_${Math.random().toString(16).slice(2)}_${Date.now().toString(16)}`;
}

export function createChallenge(input: {
  name: string;
  durationDays: number;
  strictMode: boolean;
  rulesText: string[];
  startDateKey?: string;
}): Challenge {
  const startDateKey = input.startDateKey ?? getTodayKeyLocal();
  const rules: Rule[] = input.rulesText
    .map((t) => t.trim())
    .filter(Boolean)
    .map((text, i) => ({ id: randomId('rule'), text, sortOrder: i }));

  const daysByIndex: Record<number, DayRecord> = {};
  for (let dayIndex = 1; dayIndex <= input.durationDays; dayIndex++) {
    const dateKey = addDaysKey(startDateKey, dayIndex - 1);
    const ruleCompletions: Record<string, boolean> = {};
    for (const r of rules) ruleCompletions[r.id] = false;
    daysByIndex[dayIndex] = { dayIndex, dateKey, ruleCompletions, status: 'in_progress' };
  }

  return {
    id: randomId('challenge'),
    name: input.name.trim() || 'Rule30',
    durationDays: input.durationDays,
    startDateKey,
    strictMode: input.strictMode,
    rules,
    status: 'active',
    daysByIndex,
  };
}

export function getCurrentDayIndex(challenge: Challenge, todayKey = getTodayKeyLocal()): number {
  const d = diffDaysKey(challenge.startDateKey, todayKey) + 1;
  return Math.min(Math.max(d, 1), challenge.durationDays);
}

export function isDayComplete(challenge: Challenge, dayIndex: number): boolean {
  const day = challenge.daysByIndex[dayIndex];
  if (!day) return false;
  return Object.values(day.ruleCompletions).every(Boolean);
}

export function recomputeDayStatus(challenge: Challenge, dayIndex: number): Challenge {
  const day = challenge.daysByIndex[dayIndex];
  if (!day) return challenge;

  const complete = isDayComplete(challenge, dayIndex);
  const nextStatus = complete ? 'completed' : 'in_progress';
  if (day.status === 'failed') return challenge;

  return {
    ...challenge,
    daysByIndex: {
      ...challenge.daysByIndex,
      [dayIndex]: { ...day, status: nextStatus },
    },
  };
}

export function toggleRule(
  challenge: Challenge,
  dayIndex: number,
  ruleId: string,
  checked: boolean
): Challenge {
  const day = challenge.daysByIndex[dayIndex];
  if (!day) return challenge;
  if (challenge.status !== 'active') return challenge;
  if (day.status === 'failed') return challenge;

  const next: Challenge = {
    ...challenge,
    daysByIndex: {
      ...challenge.daysByIndex,
      [dayIndex]: {
        ...day,
        ruleCompletions: { ...day.ruleCompletions, [ruleId]: checked },
      },
    },
  };
  const withDay = recomputeDayStatus(next, dayIndex);
  return recomputeChallengeCompletion(withDay);
}

export function applyStrictFailureOnOpen(challenge: Challenge, todayKey = getTodayKeyLocal()): Challenge {
  if (challenge.status !== 'active') return challenge;
  if (!challenge.strictMode) return challenge;

  const currentDayIndex = getCurrentDayIndex(challenge, todayKey);
  const previousDayIndex = currentDayIndex - 1;
  if (previousDayIndex < 1) return challenge;

  const prev = challenge.daysByIndex[previousDayIndex];
  if (!prev) return challenge;

  const previousDayComplete = prev.status === 'completed' || isDayComplete(challenge, previousDayIndex);
  if (previousDayComplete) return challenge;

  return {
    ...challenge,
    status: 'failed',
    failedOnDay: previousDayIndex,
    daysByIndex: {
      ...challenge.daysByIndex,
      [previousDayIndex]: { ...prev, status: 'failed' },
    },
  };
}

export function recomputeChallengeCompletion(challenge: Challenge): Challenge {
  if (challenge.status !== 'active') return challenge;
  const finalDay = challenge.durationDays;
  const finalDayComplete = challenge.daysByIndex[finalDay]?.status === 'completed' || isDayComplete(challenge, finalDay);
  if (!finalDayComplete) return challenge;
  return { ...challenge, status: 'completed', completedOnDay: finalDay };
}

