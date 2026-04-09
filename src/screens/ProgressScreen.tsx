import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Card } from '../components/Card';
import { PageTitle } from '../components/PageTitle';
import { Screen } from '../components/Screen';
import { getCurrentDayIndex } from '../domain/challenge';
import { getTodayKeyLocal } from '../domain/date';
import { useAppState } from '../state/AppStateContext';
import { theme } from '../theme/theme';

export function ProgressScreen() {
  const { activeChallenge } = useAppState();
  const todayKey = getTodayKeyLocal();

  const model = useMemo(() => {
    const c = activeChallenge;
    if (!c) return null;
    const currentDayIndex = getCurrentDayIndex(c, todayKey);
    const failedOn = c.failedOnDay;
    const days = Array.from({ length: c.durationDays }, (_, i) => i + 1).map((dayIndex) => {
      const d = c.daysByIndex[dayIndex];
      const isCompleted = d.status === 'completed';
      const isFailedDay = c.status === 'failed' && dayIndex === failedOn;
      const isActive = c.status === 'active';
      const isCurrent = isActive && dayIndex === currentDayIndex;

      const isUpcoming =
        (isActive && dayIndex > currentDayIndex) ||
        (c.status === 'failed' && failedOn != null && dayIndex > failedOn) ||
        (c.status === 'completed' && !isCompleted);

      return { dayIndex, isCompleted, isFailedDay, isCurrent, isUpcoming };
    });
    return { c, currentDayIndex, days };
  }, [activeChallenge, todayKey]);

  if (!model) {
    return (
      <Screen contentStyle={{ justifyContent: 'center' }}>
        <Text style={{ color: theme.colors.mutedText }}>No active challenge.</Text>
      </Screen>
    );
  }

  const { c, days } = model;

  return (
    <Screen>
      <View style={{ gap: theme.spacing.lg }}>
        <View style={{ gap: theme.spacing.xs }}>
          <PageTitle>Progress</PageTitle>
          <Text style={styles.sub}>
            {c.name} • {c.durationDays} days
          </Text>
        </View>

        <Card>
          <View style={styles.grid}>
            {days.map((d) => (
              <View
                key={d.dayIndex}
                style={[
                  styles.tile,
                  d.isFailedDay && styles.tileFailed,
                  d.isCompleted && styles.tileCompleted,
                  d.isUpcoming && !d.isFailedDay && !d.isCompleted && styles.tileUpcoming,
                  d.isCurrent && styles.tileCurrent,
                ]}
              >
                <Text style={styles.tileText}>{d.dayIndex}</Text>
              </View>
            ))}
          </View>
          <View style={{ height: theme.spacing.md }} />
          <View style={styles.legendRow}>
            <LegendDot label="Completed" style={styles.dotCompleted} />
            <LegendDot label="Current" style={styles.dotCurrent} />
            <LegendDot label="Failed" style={styles.dotFailed} />
            <LegendDot label="Upcoming" style={styles.dotUpcoming} />
          </View>
        </Card>
      </View>
    </Screen>
  );
}

function LegendDot({ label, style }: { label: string; style: any }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.dot, style]} />
      <Text style={styles.legendText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  sub: { color: theme.colors.mutedText, fontSize: theme.typography.body },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: {
    width: 40,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  tileCompleted: { backgroundColor: 'rgba(108,123,255,0.18)', borderColor: 'rgba(108,123,255,0.7)' },
  tileFailed: { backgroundColor: 'rgba(255,77,109,0.10)', borderColor: 'rgba(255,77,109,0.6)' },
  tileUpcoming: { opacity: 0.5 },
  tileCurrent: { borderColor: theme.colors.text },
  tileText: { color: theme.colors.text, fontSize: theme.typography.small, fontWeight: '700' },
  legendRow: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.md },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm },
  legendText: { color: theme.colors.mutedText, fontSize: theme.typography.small, fontWeight: '600' },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: theme.colors.border },
  dotCompleted: { backgroundColor: theme.colors.primary },
  dotCurrent: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: theme.colors.text,
  },
  dotFailed: { backgroundColor: theme.colors.danger },
  dotUpcoming: { backgroundColor: 'rgba(255,255,255,0.2)' },
});

