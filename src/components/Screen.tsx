import type { PropsWithChildren } from 'react';
import { SafeAreaView, StyleSheet, View, type ViewStyle } from 'react-native';
import { theme } from '../theme/theme';

type Props = PropsWithChildren<{
  style?: ViewStyle;
  contentStyle?: ViewStyle;
}>;

export function Screen({ children, style, contentStyle }: Props) {
  return (
    <SafeAreaView style={[styles.safe, style]}>
      <View style={[styles.content, contentStyle]}>{children}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.colors.bg },
  content: { flex: 1, padding: theme.spacing.lg },
});
