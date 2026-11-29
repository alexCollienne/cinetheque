import { Pressable, type PressableProps, StyleSheet, Text } from 'react-native';

import { colors, fonts, radius } from '../theme';

type Props = PressableProps & { label: string; primary?: boolean };

export function Button({ label, primary, disabled, ...rest }: Props) {
  return (
    <Pressable
      role="button"
      {...rest}
      disabled={disabled}
      style={[styles.button, primary && !disabled && styles.primary]}
    >
      <Text style={[styles.label, primary && !disabled && styles.primaryLabel, disabled && styles.disabledLabel]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: colors.deep,
    borderRadius: radius.pill,
    paddingHorizontal: 20,
    paddingVertical: 12,
    alignItems: 'center',
  },
  primary: { backgroundColor: colors.popcorn },
  label: { fontFamily: fonts.medium, fontSize: 15, color: colors.white },
  primaryLabel: { color: colors.ink },
  disabledLabel: { color: colors.haze },
});
