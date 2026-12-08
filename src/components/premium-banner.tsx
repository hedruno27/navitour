import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, fonts, radius, size, spacing, typography } from '@/theme/tokens';

import { Icon } from './icon/icon';

type Props = {
  /** Habla del problema, no del producto: «¿Sin señal?». */
  lead: string;
  /** «Descarga todo Puno · S/ 9.90». */
  body: string;
  ctaLabel: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
};

const CTA_HEIGHT = 40;

/**
 * Acceso sutil al Pase Premium al final de la hoja de Inicio.
 * Nunca modal, nunca durante un viaje, nunca sobre el aviso de bajada.
 * Quien lo usa debe ocultarlo si el usuario ya tiene Premium.
 */
export function PremiumBanner({ lead, body, ctaLabel, onPress, style }: Props) {
  return (
    <View style={[styles.banner, style]}>
      <Icon name="wifiOff" color={colors.teal700} />
      <Text style={styles.text}>
        <Text style={styles.lead}>{lead}</Text> {body}
      </Text>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${ctaLabel}. ${lead} ${body}`}
        hitSlop={(size.touchMin - CTA_HEIGHT) / 2}
        style={({ pressed }) => [styles.cta, pressed && styles.pressed]}>
        <Text style={styles.ctaLabel}>{ctaLabel}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s3,
    paddingVertical: 10,
    paddingLeft: 14,
    paddingRight: 10,
    borderRadius: radius.md,
    backgroundColor: colors.teal100,
  },
  text: { ...typography.label, flex: 1, color: colors.ink },
  lead: { fontFamily: fonts.extrabold },
  cta: {
    minHeight: CTA_HEIGHT,
    paddingHorizontal: 14,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.8 },
  ctaLabel: { fontFamily: fonts.bold, fontSize: 14, lineHeight: 18, color: colors.teal700 },
});
