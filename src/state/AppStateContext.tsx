import type { PropsWithChildren } from 'react';
import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState as RNAppState, type AppStateStatus } from 'react-native';
import type { AppStateV1, Challenge } from '../domain/types';
import { createEmptyState, loadAppState, saveAppState } from '../storage/appState';
import { applyStrictFailureOnOpen, createChallenge, toggleRule } from '../domain/challenge';
import { getTodayKeyLocal } from '../domain/date';

type AppStateContextValue = {
  ready: boolean;
  state: AppStateV1;
  activeChallenge?: Challenge;
  startChallenge: (input: {
    name: string;
    durationDays: number;
    strictMode: boolean;
    rulesText: string[];
  }) => Promise<void>;
  toggleRuleForDay: (dayIndex: number, ruleId: string, checked: boolean) => Promise<void>;
  refreshStrict: () => Promise<void>;
  resetAll: () => Promise<void>;
};

const Ctx = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: PropsWithChildren) {
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<AppStateV1>(createEmptyState());
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    loadAppState()
      .then((s) => setState(s))
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    const sub = RNAppState.addEventListener('change', (next: AppStateStatus) => {
      if (next !== 'active') return;
      if (!stateRef.current.activeChallengeId) return;
      void (async () => {
        const prev = stateRef.current;
        const id = prev.activeChallengeId;
        const c = id ? prev.challengesById[id] : undefined;
        if (!c) return;
        const updated = applyStrictFailureOnOpen(c, getTodayKeyLocal());
        if (updated === c) return;
        const nextState: AppStateV1 = {
          ...prev,
          challengesById: { ...prev.challengesById, [c.id]: updated },
        };
        setState(nextState);
        await saveAppState(nextState);
      })();
    });
    return () => sub.remove();
  }, []);

  const activeChallenge = useMemo(() => {
    const id = state.activeChallengeId;
    return id ? state.challengesById[id] : undefined;
  }, [state.activeChallengeId, state.challengesById]);

  async function commit(next: AppStateV1) {
    setState(next);
    await saveAppState(next);
  }

  async function startChallenge(input: {
    name: string;
    durationDays: number;
    strictMode: boolean;
    rulesText: string[];
  }) {
    const c = createChallenge(input);
    const next: AppStateV1 = {
      ...state,
      activeChallengeId: c.id,
      challengesById: { [c.id]: c }, // MVP: only one active challenge, no history
    };
    await commit(next);
  }

  async function refreshStrict() {
    const prev = stateRef.current;
    const id = prev.activeChallengeId;
    const c = id ? prev.challengesById[id] : undefined;
    if (!c) return;
    const updated = applyStrictFailureOnOpen(c, getTodayKeyLocal());
    if (updated === c) return;
    const next: AppStateV1 = {
      ...prev,
      challengesById: { ...prev.challengesById, [c.id]: updated },
    };
    await commit(next);
  }

  async function toggleRuleForDay(dayIndex: number, ruleId: string, checked: boolean) {
    const c = activeChallenge;
    if (!c) return;
    const updated = toggleRule(c, dayIndex, ruleId, checked);
    if (updated === c) return;
    const next: AppStateV1 = {
      ...state,
      challengesById: { ...state.challengesById, [c.id]: updated },
    };
    await commit(next);
  }

  async function resetAll() {
    await commit(createEmptyState());
  }

  const value: AppStateContextValue = useMemo(
    () => ({
      ready,
      state,
      activeChallenge,
      startChallenge,
      toggleRuleForDay,
      refreshStrict,
      resetAll,
    }),
    [ready, state, activeChallenge]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAppState() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAppState must be used within AppStateProvider');
  return v;
}

