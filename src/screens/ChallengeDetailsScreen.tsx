import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { AppButton } from '../components/AppButton';
import { Card } from '../components/Card';
import { CheckboxRow } from '../components/CheckboxRow';
import { PageTitle } from '../components/PageTitle';
import { Screen } from '../components/Screen';
import type { RootStackParamList } from '../navigation/types';
import { getDailyReminderEnabled, setDailyReminderEnabled } from '../storage/settings';
import { useAppState } from '../state/AppStateContext';
import { theme } from '../theme/theme';

export function ChallengeDetailsScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { activeChallenge, resetAll } = useAppState();
  const [dailyReminder, setDailyReminder] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getDailyReminderEnabled().then((v) => {
      if (!cancelled) setDailyReminder(v);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  async function onToggleReminder(next: boolean) {
    setDailyReminder(next);
    await setDailyReminderEnabled(next);
  }

  if (!activeChallenge) {
    return (
      <Screen contentStyle={{ justifyContent: 'center' }}>
        <Text style={{ color: theme.colors.mutedText }}>No active challenge.</Text>
      </Screen>
    );
  }

  const c = activeChallenge;

  return (
    <Screen>
      <View style={{ gap: theme.spacing.lg }}>
        <View style={{ gap: theme.spacing.xs }}>
          <PageTitle>Challenge</PageTitle>
          <Text style={styles.sub}>
            {c.name} • {c.durationDays} days • Strict {c.strictMode ? 'on' : 'off'}
          </Text>
        </View>

        <Card style={{ gap: theme.spacing.sm }}>
          <Text style={styles.section}>Rules</Text>
          {c.rules
            .slice()
            .sort((a, b) => a.sortOrder - b.sortOrder)
            .map((r) => (
              <Text key={r.id} style={styles.ruleText}>
                {r.text}
              </Text>
            ))}
        </Card>

        <Card style={{ gap: theme.spacing.sm }}>
          <Text style={styles.section}>Reminders</Text>
          <Text style={styles.sub}>
            Saved on this device only. Notifications are not scheduled in v1 — this is a placeholder for a future
            release.
          </Text>
          <CheckboxRow
            label={dailyReminder ? 'Daily reminder on' : 'Daily reminder off'}
            checked={dailyReminder}
            onToggle={() => onToggleReminder(!dailyReminder)}
          />
        </Card>

        <Card style={{ gap: theme.spacing.sm }}>
          <Text style={styles.section}>Status</Text>
          <Text style={styles.statusText}>{c.status.toUpperCase()}</Text>
          {c.status === 'failed' ? (
            <Text style={styles.sub}>Failed on Day {c.failedOnDay}</Text>
          ) : c.status === 'completed' ? (
            <Text style={styles.sub}>Completed</Text>
          ) : (
            <Text style={styles.sub}>Active</Text>
          )}
        </Card>

        <Card style={{ gap: theme.spacing.sm }}>
          <Text style={styles.section}>Actions</Text>
          <Text style={styles.sub}>
            MVP supports one active challenge and no history. Restarting clears local data.
          </Text>
          <AppButton
            variant="secondary"
            onPress={() =>
              Alert.alert(
                'Restart challenge?',
                'This removes the current challenge from this device.',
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
              )
            }
          >
            Restart (clear data)
          </AppButton>
        </Card>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  sub: { color: theme.colors.mutedText, fontSize: theme.typography.body },
  section: { color: theme.colors.mutedText, fontSize: theme.typography.small, fontWeight: '800' },
  ruleText: { color: theme.colors.text, fontSize: theme.typography.body, fontWeight: '600' },
  statusText: { color: theme.colors.text, fontSize: theme.typography.h2, fontWeight: '800' },
});

