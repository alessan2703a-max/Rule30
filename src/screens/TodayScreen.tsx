import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useMemo } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { AppButton } from '../components/AppButton';
import { Card } from '../components/Card';
import { CheckboxRow } from '../components/CheckboxRow';
import { PageTitle } from '../components/PageTitle';
import { Screen } from '../components/Screen';
import { getCurrentDayIndex } from '../domain/challenge';
import { getTodayKeyLocal } from '../domain/date';
import type { RootStackParamList } from '../navigation/types';
import { useAppState } from '../state/AppStateContext';
import { theme } from '../theme/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Today'>;

export function TodayScreen({ navigation }: Props) {
  const { ready, activeChallenge, refreshStrict, toggleRuleForDay, resetAll } = useAppState();

  useEffect(() => {
    if (!ready) return;
    if (!activeChallenge) return;
    refreshStrict();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, activeChallenge?.id]);

  const todayKey = getTodayKeyLocal();

  const model = useMemo(() => {
    const c = activeChallenge;
    if (!c) return null;
    const dayIndex = getCurrentDayIndex(c, todayKey);
    const day = c.daysByIndex[dayIndex];
    const isFinalDay = dayIndex === c.durationDays;
    const rulesSorted = c.rules.slice().sort((a, b) => a.sortOrder - b.sortOrder);
    const ruleCount = rulesSorted.length;
    const checkedCount = rulesSorted.filter((r) => day.ruleCompletions[r.id]).length;
    const todayFraction = ruleCount > 0 ? checkedCount / ruleCount : 1;

    const n = c.durationDays;
    let progress = 0;
    if (c.status === 'completed') progress = 100;
    else if (c.status === 'failed') {
      const d = c.failedOnDay ?? 0;
      progress = Math.min(100, Math.round((d / n) * 100));
    } else {
      const dayComplete = day.status === 'completed';
      const frac = dayComplete ? 1 : todayFraction;
      progress = Math.min(100, Math.round((((dayIndex - 1) + frac) / n) * 100));
    }

    return { c, dayIndex, day, isFinalDay, rulesSorted, progress };
  }, [activeChallenge, todayKey]);

  if (!ready) {
    return (
      <Screen contentStyle={{ justifyContent: 'center' }}>
        <Text style={{ color: theme.colors.mutedText }}>Loading…</Text>
      </Screen>
    );
  }

  if (!model) {
    navigation.replace('Welcome');
    return null;
  }

  const { c, dayIndex, day, isFinalDay, rulesSorted, progress } = model;
  const status = c.status === 'completed' ? 'completed' : c.status === 'failed' ? 'failed' : day.status;
  const locked = c.status !== 'active' || day.status === 'failed';

  function confirmRestart() {
    Alert.alert(
      'Restart challenge?',
      'This removes the current challenge from this device. There is no history in MVP.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Restart',
          style: 'destructive',
          onPress: async () => {
            await resetAll();
            navigation.reset({ index: 0, routes: [{ name: 'Welcome' }] });
          },
        },
      ]
    );
  }

  return (
    <Screen>
      <View style={{ gap: theme.spacing.lg }}>
        <View style={{ gap: theme.spacing.xs }}>
          <PageTitle>Today</PageTitle>
          <Text style={styles.sub}>
            {c.name} • Day {dayIndex} of {c.durationDays}
          </Text>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${progress}%` }]} />
          </View>
        </View>

        <Card style={{ gap: theme.spacing.sm }}>
          {rulesSorted.map((r) => (
            <CheckboxRow
              key={r.id}
              label={r.text}
              checked={!!day.ruleCompletions[r.id]}
              disabled={locked}
              onToggle={() => toggleRuleForDay(dayIndex, r.id, !day.ruleCompletions[r.id])}
            />
          ))}
        </Card>

        <Card>
          <View style={{ gap: theme.spacing.sm }}>
            <Text style={styles.statusLabel}>Status</Text>
            {c.status === 'failed' ? (
              <>
                <Text style={styles.statusValue}>Challenge failed on Day {c.failedOnDay}</Text>
                <Text style={styles.statusHelp}>The challenge is locked. Start again when you’re ready.</Text>
              </>
            ) : c.status === 'completed' ? (
              <>
                <Text style={styles.statusValue}>
                  Challenge complete — Day {c.completedOnDay ?? c.durationDays} finished
                </Text>
                <Text style={styles.statusHelp}>View-only. Restart from Challenge when you want a new run.</Text>
              </>
            ) : status === 'completed' ? (
              <>
                <Text style={styles.statusValue}>{isFinalDay ? 'Final day complete' : 'Day complete'}</Text>
                <Text style={styles.statusHelp}>All rules checked for today.</Text>
              </>
            ) : (
              <>
                <Text style={styles.statusValue}>In progress</Text>
                <Text style={styles.statusHelp}>
                  {c.strictMode
                    ? 'Complete all rules today to stay on track.'
                    : 'Check off every rule before the day ends.'}
                </Text>
                {c.strictMode ? (
                  <Text style={styles.statusFinePrint}>
                    Strict: if you open the app and yesterday wasn’t completed, the challenge fails.
                  </Text>
                ) : null}
              </>
            )}
          </View>
        </Card>

        {c.status === 'failed' ? (
          <AppButton onPress={confirmRestart}>Restart challenge</AppButton>
        ) : null}
        {c.status === 'completed' ? <AppButton onPress={confirmRestart}>Start over</AppButton> : null}

        <View style={styles.actions}>
          <AppButton variant="secondary" onPress={() => navigation.navigate('Progress')} style={{ flex: 1 }}>
            Progress
          </AppButton>
          <AppButton
            variant="secondary"
            onPress={() => navigation.navigate('ChallengeDetails')}
            style={{ flex: 1 }}
          >
            Challenge
          </AppButton>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  sub: { color: theme.colors.mutedText, fontSize: theme.typography.body },
  progressBar: {
    marginTop: theme.spacing.sm,
    height: 6,
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: theme.colors.primary },
  statusLabel: { color: theme.colors.mutedText, fontSize: theme.typography.small, fontWeight: '700' },
  statusValue: { color: theme.colors.text, fontSize: theme.typography.h2, fontWeight: '800' },
  statusHelp: { color: theme.colors.mutedText, fontSize: theme.typography.small, marginTop: theme.spacing.xs },
  statusFinePrint: {
    color: theme.colors.mutedText,
    fontSize: theme.typography.small,
    marginTop: theme.spacing.sm,
    opacity: 0.85,
    lineHeight: 18,
  },
  actions: { flexDirection: 'row', gap: theme.spacing.sm },
});

