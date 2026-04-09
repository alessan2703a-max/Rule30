import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useMemo, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { AppButton } from '../components/AppButton';
import { Card } from '../components/Card';
import { CheckboxRow } from '../components/CheckboxRow';
import { PageTitle } from '../components/PageTitle';
import { Screen } from '../components/Screen';
import type { RootStackParamList } from '../navigation/types';
import { TEMPLATES } from '../domain/templates';
import { useAppState } from '../state/AppStateContext';
import { theme } from '../theme/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'CreateChallenge'>;

export function CreateChallengeScreen({ navigation, route }: Props) {
  const { startChallenge } = useAppState();
  const template = route.params?.templateId ? TEMPLATES[route.params.templateId as keyof typeof TEMPLATES] : undefined;

  const [name, setName] = useState<string>(template?.name ?? 'Rule30');
  const [durationDays, setDurationDays] = useState<number>(template?.durationDays ?? 30);
  const [strictMode, setStrictMode] = useState(true);
  const [rulesText, setRulesText] = useState<string[]>(
    template?.rules?.length ? [...template.rules] : ['Workout 1', 'Workout 2']
  );
  const [newRule, setNewRule] = useState('');

  const canStart = useMemo(() => rulesText.map((r) => r.trim()).filter(Boolean).length > 0, [rulesText]);

  async function onStart() {
    if (!canStart) return;
    await startChallenge({
      name,
      durationDays,
      strictMode,
      rulesText,
    });
    navigation.reset({ index: 0, routes: [{ name: 'Today' }] });
  }

  return (
    <Screen>
      <View style={{ gap: theme.spacing.lg }}>
        <View style={{ gap: theme.spacing.xs }}>
          <PageTitle>Create</PageTitle>
          <Text style={styles.subtitle}>Rules are simple checkbox items. Count-based goals become multiple items.</Text>
        </View>

        <Card style={{ gap: theme.spacing.md }}>
          <Text style={styles.label}>Challenge name</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Rule30"
            placeholderTextColor="rgba(233,238,255,0.35)"
            style={styles.input}
            autoCapitalize="words"
          />

          <View style={styles.rowBetween}>
            <View>
              <Text style={styles.label}>Duration</Text>
              <Text style={styles.helper}>{durationDays} days</Text>
            </View>
            <View style={styles.rowButtons}>
              <AppButton variant="secondary" onPress={() => setDurationDays((d) => Math.max(7, d - 1))}>
                −
              </AppButton>
              <AppButton variant="secondary" onPress={() => setDurationDays((d) => Math.min(120, d + 1))}>
                +
              </AppButton>
            </View>
          </View>

          <View style={styles.rowBetween}>
            <View>
              <Text style={styles.label}>Strict mode</Text>
              <Text style={styles.helper}>Fail if yesterday wasn’t completed when you open the app.</Text>
            </View>
            <View style={{ width: 56 }}>
              <CheckboxRow
                label={strictMode ? 'On' : 'Off'}
                checked={strictMode}
                onToggle={() => setStrictMode((v) => !v)}
              />
            </View>
          </View>
        </Card>

        <Card style={{ gap: theme.spacing.md }}>
          <View style={styles.rowBetween}>
            <Text style={styles.label}>Daily rules</Text>
            <Text style={styles.helper}>{rulesText.length} items</Text>
          </View>

          <View style={{ gap: theme.spacing.xs }}>
            {rulesText.map((r, idx) => (
              <View key={`${idx}-${r}`} style={styles.ruleRow}>
                <TextInput
                  value={r}
                  onChangeText={(t) => {
                    setRulesText((prev) => prev.map((p, i) => (i === idx ? t : p)));
                  }}
                  placeholder="Rule"
                  placeholderTextColor="rgba(233,238,255,0.35)"
                  style={[styles.input, { flex: 1 }]}
                />
                <AppButton
                  variant="secondary"
                  onPress={() => setRulesText((prev) => prev.filter((_, i) => i !== idx))}
                >
                  Remove
                </AppButton>
              </View>
            ))}
          </View>

          <View style={styles.ruleRow}>
            <TextInput
              value={newRule}
              onChangeText={setNewRule}
              placeholder="Add rule (e.g. Read 10 pages)"
              placeholderTextColor="rgba(233,238,255,0.35)"
              style={[styles.input, { flex: 1 }]}
            />
            <AppButton
              variant="secondary"
              onPress={() => {
                const t = newRule.trim();
                if (!t) return;
                setRulesText((prev) => [...prev, t]);
                setNewRule('');
              }}
            >
              Add
            </AppButton>
          </View>
        </Card>

        <AppButton disabled={!canStart} onPress={onStart}>
          Start challenge
        </AppButton>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  subtitle: { color: theme.colors.mutedText, fontSize: theme.typography.body, lineHeight: 22 },
  label: { color: theme.colors.text, fontSize: theme.typography.small, fontWeight: '700' },
  helper: { color: theme.colors.mutedText, fontSize: theme.typography.small, marginTop: theme.spacing.xs },
  input: {
    color: theme.colors.text,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    fontSize: theme.typography.body,
  },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: theme.spacing.md },
  rowButtons: { flexDirection: 'row', gap: theme.spacing.sm },
  ruleRow: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm },
});

