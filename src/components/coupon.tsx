import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, fonts, radius, spacing } from '@/theme/tokens';

type Props = {
  /** Porcentaje de descuento (10 → «−10%»). */
  percent: number;
  /** «En tu consumo». */
  title: string;
  /** Vigencia, siempre presente: «Hasta 31 dic · muestra el código». */
  terms: string;
  /** Código para mostrar en caja: «NAVI10». */
  code: string;
  style?: StyleProp<ViewStyle>;
};

/** Cupón de descuento. Solo en fichas de Anuncio Destacado. */
export function Coupon({ percent, title, terms, code, style }: Props) {
  return (
    <View style={[styles.coupon, style]} accessible accessibilityLabel={`−${percent}%. ${title}. ${terms}. ${code}`}>
      <Text style={styles.percent}>−{percent}%</Text>
      <View style={styles.text}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.terms}>{terms}</Text>
      </View>
      <Text style={styles.code} selectable>
        {code}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  coupon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s3,
    paddingVertical: spacing.s3,
    paddingHorizontal: spacing.s4,
    borderRadius: radius.md,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.teal700,
    backgroundColor: colors.teal100,
  },
  percent: { fontFamily: fonts.extrabold, fontSize: 26, lineHeight: 30, color: colors.teal700 },
  text: { flex: 1, minWidth: 0 },
  title: { fontFamily: fonts.bold, fontSize: 15, lineHeight: 20, color: colors.ink },
  terms: { fontFamily: fonts.semibold, fontSize: 13, lineHeight: 16, color: colors.inkMuted },
  code: {
    fontFamily: fonts.extrabold,
    fontSize: 14,
    lineHeight: 18,
    letterSpacing: 1.1,
    paddingVertical: spacing.s2,
    paddingHorizontal: 10,
    borderRadius: radius.sm,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    color: colors.navy900,
  },
});
