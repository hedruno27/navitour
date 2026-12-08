import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, fonts, radius, spacing } from '@/theme/tokens';

export type { Vehicle } from '@/types/route';
import type { Vehicle } from '@/types/route';

type Props = {
  line: string;
  vehicle?: Vehicle;
  /** small: 44px, para cabeceras compactas durante el viaje. Por defecto 64px. */
  small?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * Identifica la línea de combi o microbús.
 * Siempre va acompañado del texto del letrero del parabrisas (p. ej. «MUELLE – SALCEDO»).
 */
export function LineBadge({ line, vehicle = 'combi', small, style }: Props) {
  const { t } = useTranslation();
  const vehicleLabel = t(`common.vehicle.${vehicle}`);

  return (
    <View
      style={[styles.badge, small && styles.badgeSmall, style]}
      accessible
      accessibilityLabel={`${vehicleLabel} ${line}`}>
      <Text style={[styles.vehicle, small && styles.vehicleSmall]}>{vehicleLabel.toUpperCase()}</Text>
      <Text style={[styles.number, small && styles.numberSmall]}>{line}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    minWidth: 64,
    height: 64,
    paddingHorizontal: spacing.s2,
    borderRadius: radius.md,
    backgroundColor: colors.navy900,
  },
  badgeSmall: { minWidth: 44, height: 44, gap: 2, borderRadius: radius.sm },
  vehicle: { fontFamily: fonts.bold, fontSize: 10, lineHeight: 12, letterSpacing: 1, color: colors.teal400 },
  vehicleSmall: { fontSize: 8, lineHeight: 10, letterSpacing: 0.8 },
  number: { fontFamily: fonts.extrabold, fontSize: 28, lineHeight: 30, color: colors.onBrand },
  numberSmall: { fontSize: 20, lineHeight: 22 },
});
