import { Pressable, StyleSheet, Text, View } from 'react-native';
import { theme } from '../theme/theme';

type Props = {
  label: string;
  checked: boolean;
  onToggle?: () => void;
  disabled?: boolean;
};

export function CheckboxRow({ label, checked, onToggle, disabled }: Props) {
  return (
    <Pressable
      onPress={onToggle}
      disabled={disabled}
      style={({ pressed }) => [
        styles.row,
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
      ]}
    >
      <View style={[styles.box, checked && styles.boxChecked]}>
        {checked ? <View style={styles.dot} /> : null}
      </View>
      <Text style={[styles.label, checked && styles.labelChecked]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
  },
  pressed: { opacity: 0.7 },
  disabled: { opacity: 0.45 },
  box: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  boxChecked: {
    borderColor: 'rgba(108,123,255,0.7)',
    backgroundColor: 'rgba(108,123,255,0.18)',
  },
  dot: { width: 10, height: 10, borderRadius: 4, backgroundColor: theme.colors.primary },
  label: { color: theme.colors.text, fontSize: theme.typography.body, fontWeight: '600', flex: 1 },
  labelChecked: { color: theme.colors.text },
});

