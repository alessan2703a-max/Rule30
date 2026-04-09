import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { AppButton } from '../components/AppButton';
import { Card } from '../components/Card';
import { PageTitle } from '../components/PageTitle';
import { Screen } from '../components/Screen';
import { TEMPLATE_OPTIONS } from '../domain/templates';
import type { RootStackParamList } from '../navigation/types';
import { theme } from '../theme/theme';
import { useAppState } from '../state/AppStateContext';

type Props = NativeStackScreenProps<RootStackParamList, 'Welcome'>;

export function WelcomeScreen({ navigation }: Props) {
  const { ready, activeChallenge } = useAppState();
  const [howItWorksOpen, setHowItWorksOpen] = useState(false);
  const [templateOpen, setTemplateOpen] = useState(false);

  useEffect(() => {
    if (!ready) return;
    if (!activeChallenge) return;
    navigation.replace('Today');
  }, [ready, activeChallenge, navigation]);

  return (
    <Screen contentStyle={{ justifyContent: 'center' }}>
      <View style={{ gap: theme.spacing.lg }}>
        <View style={{ gap: theme.spacing.sm }}>
          <PageTitle>Rule30</PageTitle>
          <Text style={styles.subtitle}>A strict daily challenge with a clear finish line.</Text>
        </View>

        <Card>
          <Text style={styles.cardTitle}>Start clean. Stay honest.</Text>
          <Text style={styles.cardBody}>
            Create a fixed-duration challenge, define your rules, then complete today—every day.
          </Text>
          <View style={{ height: theme.spacing.lg }} />
          <View style={{ gap: theme.spacing.sm }}>
            <AppButton onPress={() => navigation.navigate('CreateChallenge')}>Start a challenge</AppButton>
            <AppButton variant="secondary" onPress={() => setTemplateOpen(true)}>
              Use a template
            </AppButton>
            <AppButton variant="secondary" onPress={() => setHowItWorksOpen(true)}>
              How it works
            </AppButton>
          </View>
        </Card>
      </View>

      <Modal
        visible={howItWorksOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setHowItWorksOpen(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setHowItWorksOpen(false)}>
          <Pressable style={styles.modalCard} onPress={(e) => e.stopPropagation()}>
            <Text style={styles.modalTitle}>How it works</Text>
            <Text style={styles.bullet}>• Fixed duration (e.g. 30 days) with a clear finish line.</Text>
            <Text style={styles.bullet}>• Every day is yes/no: all rules done, or the day is not complete.</Text>
            <Text style={styles.bullet}>
              • Strict mode: when you open the app on a later day, if yesterday wasn’t completed, the challenge
              fails.
            </Text>
            <View style={{ height: theme.spacing.md }} />
            <AppButton variant="secondary" onPress={() => setHowItWorksOpen(false)}>
              Close
            </AppButton>
          </Pressable>
        </Pressable>
      </Modal>

      <Modal
        visible={templateOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setTemplateOpen(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setTemplateOpen(false)}>
          <Pressable style={styles.modalCard} onPress={(e) => e.stopPropagation()}>
            <Text style={styles.modalTitle}>Choose a template</Text>
            <Text style={styles.modalHint}>You can edit everything before you start.</Text>
            <View style={{ gap: theme.spacing.sm, marginTop: theme.spacing.md }}>
              {TEMPLATE_OPTIONS.map((t) => (
                <AppButton
                  key={t.id}
                  variant="secondary"
                  onPress={() => {
                    setTemplateOpen(false);
                    navigation.navigate('CreateChallenge', { templateId: t.id });
                  }}
                >
                  {t.title}
                </AppButton>
              ))}
            </View>
            <View style={{ height: theme.spacing.md }} />
            <AppButton variant="secondary" onPress={() => setTemplateOpen(false)}>
              Cancel
            </AppButton>
          </Pressable>
        </Pressable>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  subtitle: { color: theme.colors.mutedText, fontSize: theme.typography.body, lineHeight: 22 },
  cardTitle: { color: theme.colors.text, fontSize: theme.typography.h2, fontWeight: '800' },
  cardBody: { color: theme.colors.mutedText, fontSize: theme.typography.body, marginTop: theme.spacing.sm },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    padding: theme.spacing.xl,
  },
  modalCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.lg,
  },
  modalTitle: { color: theme.colors.text, fontSize: theme.typography.h2, fontWeight: '800' },
  modalHint: {
    color: theme.colors.mutedText,
    fontSize: theme.typography.small,
    marginTop: theme.spacing.xs,
  },
  bullet: {
    color: theme.colors.text,
    fontSize: theme.typography.body,
    marginTop: theme.spacing.sm,
    lineHeight: 22,
  },
});

