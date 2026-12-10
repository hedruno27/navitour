import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, fonts, radius, spacing } from '@/theme/tokens';

import { Icon, type IconName } from './icon/icon';

/**
 * neutral: Anuncio Básico (todo lo patrocinado se marca).
 * featured: Anuncio Destacado. teal: función activa. navy: Premium.
 * accent: Premium sobre fondo navy (cabecera de venta).
 * status: estado que el usuario debe notar («De prueba», «Sin señal»): fondo sun-100.
 */
export type BadgeVariant = 'neutral' | 'featured' | 'teal' | 'navy' | 'accent' | 'status';

const VARIANTS: Record<BadgeVariant, { bg: string; fg: string }> = {
  neutral: { bg: colors.surface2, fg: colors.ink },
  featured: { bg: colors.sun100, fg: colors.navy900 },
  teal: { bg: colors.teal100, fg: colors.teal700 },
  navy: { bg: colors.navy900, fg: colors.onBrand },
  accent: { bg: colors.teal400, fg: colors.navy900 },
  status: { bg: colors.sun100, fg: colors.navy900 },
};

type Props = {
  label: string;
  variant?: BadgeVariant;
  icon?: IconName;
  style?: StyleProp<ViewStyle>;
};

/** Etiqueta corta, de una o dos palabras. */
export function Badge({ label, variant = 'neutral', icon, style }: Props) {
  const v = VARIANTS[variant];
  const isStar = icon === 'star';
  return (
    <View style={[styles.badge, { backgroundColor: v.bg }, style]}>
      {icon && (
        <Icon
          name={icon}
          size="sm"
          color={isStar ? colors.navy900 : v.fg}
          fill={isStar ? colors.sun400 : 'none'}
        />
      )}
      <Text style={[styles.label, { color: v.fg }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s1,
    minHeight: 26,
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  label: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 16 },
});
