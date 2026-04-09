import { StyleSheet, Text } from 'react-native';
import { theme } from '../theme/theme';

export function PageTitle({ children }: { children: string }) {
  return <Text style={styles.title}>{children}</Text>;
}

const styles = StyleSheet.create({
  title: {
    color: theme.colors.text,
    fontSize: theme.typography.h1,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
});

