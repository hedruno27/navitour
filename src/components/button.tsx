import { Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';

import { colors, fonts, radius, shadows, size, spacing, typography } from '@/theme/tokens';

import { Icon, type IconName } from './icon/icon';

type CommonProps = {
  onPress?: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

type TextButtonProps = CommonProps & {
  /**
   * primary: la acción de la pantalla (uno por pantalla).
   * accent: solo compras (Pase Premium).
   * secondary: acciones de apoyo. ghost: salidas suaves.
   */
  variant?: 'primary' | 'accent' | 'secondary' | 'ghost';
  /** Vacío solo si hay `icon` y `accessibilityLabel` (botón cuadrado de ícono). */
  label: string;
  icon?: IconName;
  accessibilityLabel?: string;
  /** sm: 48px de alto. Por defecto 56px. */
  small?: boolean;
  /** Ancho completo: así va dentro de hojas inferiores. */
  block?: boolean;
};

type IconButtonProps = CommonProps & {
  /** Circular 48px que flota sobre el mapa. */
  variant: 'icon';
  icon: IconName;
  /** Obligatorio: el botón no tiene texto visible. */
  accessibilityLabel: string;
};

export type ButtonProps = TextButtonProps | IconButtonProps;

const FG = {
  primary: colors.onBrand,
  accent: colors.navy900,
  secondary: colors.navy900,
  ghost: colors.teal700,
  icon: colors.navy900,
} as const;

export function Button(props: ButtonProps) {
  const { onPress, disabled, style } = props;
  const fg = disabled ? colors.inkMuted : FG[props.variant ?? 'primary'];

  if (props.variant === 'icon') {
    return (
      <Pressable
        onPress={onPress}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={props.accessibilityLabel}
        accessibilityState={{ disabled }}
        style={({ pressed }) => [
          styles.iconButton,
          disabled && styles.disabled,
          pressed && styles.pressed,
          style,
        ]}>
        <Icon name={props.icon} color={fg} />
      </Pressable>
    );
  }

  const variant = props.variant ?? 'primary';
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={props.accessibilityLabel}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        props.small && styles.small,
        props.block && styles.block,
        disabled && styles.disabled,
        pressed && (variant === 'primary' ? styles.primaryPressed : styles.pressed),
        style,
      ]}>
      {props.icon && <Icon name={props.icon} color={fg} />}
      {props.label !== '' && (
        <Text style={[styles.label, props.small && styles.labelSmall, { color: fg }]}>
          {props.label}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.s2,
    minHeight: size.buttonLg,
    paddingHorizontal: spacing.s5,
    paddingVertical: spacing.s2,
    borderRadius: radius.md,
  },
  primary: { backgroundColor: colors.navy900 },
  primaryPressed: { backgroundColor: colors.navy700 },
  accent: { backgroundColor: colors.teal400 },
  secondary: { backgroundColor: colors.surface, borderWidth: 2, borderColor: colors.line },
  ghost: { backgroundColor: 'transparent', paddingHorizontal: spacing.s3 },
  small: { minHeight: size.touchMin, paddingHorizontal: spacing.s4 },
  block: { alignSelf: 'stretch' },
  disabled: { backgroundColor: colors.surface2, borderWidth: 0, shadowOpacity: 0, elevation: 0 },
  pressed: { opacity: 0.8 },
  label: { ...typography.headline, textAlign: 'center', flexShrink: 1 },
  labelSmall: { fontFamily: fonts.bold, fontSize: 15, lineHeight: 20 },
  iconButton: {
    width: size.touchMin,
    height: size.touchMin,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    ...shadows.float,
  },
});
