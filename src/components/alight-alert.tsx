import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, fonts, radius, shadows, spacing, typography } from '@/theme/tokens';

import { Icon } from './icon/icon';

type Props = {
  /**
   * alight: «Baja en el próximo paradero» (sun400, el único uso de este color).
   * arrived: «¡Llegaste!» (teal400).
   */
  variant?: 'alight' | 'arrived';
  title: string;
  detail: string;
  /** Solo en `alight`: muestra «Di: «¡Baja, por favor!»». La frase va en español en ambos idiomas. */
  showPhrase?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * El aviso más importante de la app. Va arriba, sobre el mapa.
 * Quien lo muestre debe acompañarlo con vibración, notificación y (Premium) voz.
 */
export function AlightAlert({ variant = 'alight', title, detail, showPhrase, style }: Props) {
  const { t } = useTranslation();
  const isAlight = variant === 'alight';

  return (
    <View
      style={[styles.alert, { backgroundColor: isAlight ? colors.sun400 : colors.teal400 }, style]}
      accessible
      accessibilityRole="alert"
      accessibilityLiveRegion="assertive">
      <View style={styles.iconCircle}>
        <Icon name={isAlight ? 'bell' : 'check'} color={isAlight ? colors.sun400 : colors.teal400} />
      </View>
      <View style={styles.text}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.detail}>{detail}</Text>
        {isAlight && showPhrase && (
          <View style={styles.phrase}>
            <Text style={styles.phraseText}>
              {t('trip.sayPhrase', { phrase: t('common.getOffPhrase') })}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  alert: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.s3,
    padding: spacing.s4,
    borderRadius: radius.md,
    ...shadows.float,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.navy900,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, minWidth: 0 },
  title: { ...typography.alert, color: colors.navy900 },
  detail: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 20, marginTop: 2, color: colors.navy900 },
  phrase: {
    alignSelf: 'flex-start',
    marginTop: spacing.s2,
    paddingHorizontal: 10,
    paddingVertical: spacing.s1,
    borderRadius: radius.pill,
    backgroundColor: colors.sun100,
  },
  phraseText: { fontFamily: fonts.bold, fontSize: 14, lineHeight: 18, color: colors.navy900 },
});
