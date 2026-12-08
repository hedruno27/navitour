import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Badge, Button, Icon, type IconName } from '@/components';
import {
  currentStore,
  PREMIUM_DAYS,
  PREMIUM_PRICE,
  purchasePremium,
  restorePurchase,
} from '@/features/premium/purchase';
import { colors, fonts, radius, shadows, spacing, typography } from '@/theme/tokens';
import { formatFare } from '@/utils/format';

type BenefitKey = 'Offline' | 'Voice' | 'Itineraries' | 'NoAds';
const BENEFITS: { key: BenefitKey; icon: IconName }[] = [
  { key: 'Offline', icon: 'mapDl' },
  { key: 'Voice', icon: 'volume' },
  { key: 'Itineraries', icon: 'calendar' },
  { key: 'NoAds', icon: 'noAds' },
];

/** 4 · Pase Premium: venta honesta (precio y condiciones arriba) y estado de pago fallido. */
export default function PremiumScreen() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const [state, setState] = useState<'idle' | 'paying' | 'failed'>('idle');
  const store = currentStore();
  const price = formatFare(PREMIUM_PRICE);

  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const pay = async () => {
    setState('paying');
    try {
      await purchasePremium();
      close();
    } catch {
      setState('failed');
    }
  };

  if (state === 'failed') {
    return (
      <View style={[styles.failed, { paddingTop: insets.top, paddingBottom: insets.bottom + spacing.s6 }]}>
        <View style={styles.failedBody} accessibilityRole="alert">
          <View style={styles.failedIcon}>
            <Icon name="close" size="lg" color={colors.red600} />
          </View>
          <Text style={styles.failedTitle}>{t('premium.paymentFailedTitle')}</Text>
          <Text style={styles.failedText}>{t('premium.paymentFailedBody', { store: store.store })}</Text>
        </View>
        <Button block label={t('common.retry')} onPress={pay} />
        <Button block variant="secondary" label={t('common.cancel')} onPress={close} style={styles.gapTop} />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <ScrollView bounces={false} contentContainerStyle={styles.scroll}>
        <View style={[styles.hero, { paddingTop: insets.top + spacing.s3 }]}>
          <RoutePills />
          <Pressable
            onPress={close}
            accessibilityRole="button"
            accessibilityLabel={t('common.a11y.close')}
            style={styles.close}>
            <Icon name="close" color={colors.onBrand} />
          </Pressable>
          <Badge variant="accent" icon="spark" label={t('premium.badge')} style={styles.heroBadge} />
          <Text style={styles.heroTitle} accessibilityRole="header">
            {t('premium.title')}
          </Text>
          <View style={styles.priceRow}>
            <Text style={styles.price}>{price}</Text>
            <Text style={styles.terms}>{t('premium.terms', { count: PREMIUM_DAYS })}</Text>
          </View>
        </View>

        <View style={styles.benefits}>
          {BENEFITS.map((b, i) => (
            <View key={b.key} style={[styles.benefit, i < BENEFITS.length - 1 && styles.divider]}>
              <View style={styles.benefitIcon}>
                <Icon name={b.icon} color={colors.teal700} />
              </View>
              <View style={styles.flex}>
                <Text style={styles.benefitTitle}>{t(`premium.benefit${b.key}Title`)}</Text>
                <Text style={styles.benefitText}>{t(`premium.benefit${b.key}Detail`)}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.s4 }]}>
        <Button
          block
          variant="accent"
          label={state === 'paying' ? t('premium.processing') : t('premium.payWith', { price, store: store.store })}
          disabled={state === 'paying'}
          onPress={pay}
        />
        <Text style={styles.footnote}>
          {t('premium.noAutoRenew')} {t('premium.otherPlatform', { device: store.otherDevice, store: store.otherStore })}
        </Text>
        <Pressable onPress={() => restorePurchase()} accessibilityRole="button" hitSlop={spacing.s3}>
          <Text style={styles.restore}>{t('premium.restorePurchase')}</Text>
        </Pressable>
      </View>
    </View>
  );
}

/** Patrón decorativo de «pills de ruta» de la cabecera (el mismo de la portada del diseño). */
function RoutePills() {
  return (
    <View style={StyleSheet.absoluteFill} aria-hidden pointerEvents="none">
      <View style={[styles.pill, { top: 56, right: -20, width: 150, height: 40, backgroundColor: colors.teal400 }]} />
      <View style={[styles.pill, { top: 106, right: -20, width: 110, height: 20, backgroundColor: colors.teal600 }]} />
      <View style={[styles.pill, { top: 140, right: -20, width: 80, height: 16, backgroundColor: colors.navy700 }]} />
      <View style={[styles.pill, { top: 68, right: 148, width: 16, height: 16, backgroundColor: colors.sun400 }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  scroll: { paddingBottom: spacing.s4 },
  flex: { flex: 1, minWidth: 0 },
  hero: {
    backgroundColor: colors.navy900,
    paddingHorizontal: spacing.s6,
    paddingBottom: spacing.s6,
    overflow: 'hidden',
  },
  pill: { position: 'absolute', borderRadius: radius.pill },
  close: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.navy700,
  },
  heroBadge: { marginTop: spacing.s8 },
  heroTitle: { ...typography.display, color: colors.onBrand, marginTop: spacing.s3 },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', columnGap: spacing.s2 },
  price: { fontFamily: fonts.extrabold, fontSize: 44, lineHeight: 52, color: colors.onBrand },
  terms: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 20, color: colors.teal400 },
  benefits: { paddingHorizontal: spacing.s6, paddingTop: spacing.s3 },
  benefit: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.s4, paddingVertical: spacing.s3 },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.line },
  benefitIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.sm,
    backgroundColor: colors.teal100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  benefitTitle: { ...typography.headline, color: colors.ink },
  benefitText: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 20, color: colors.inkMuted },
  footer: {
    paddingHorizontal: spacing.s6,
    paddingTop: spacing.s4,
    backgroundColor: colors.surface,
    gap: spacing.s2,
    alignItems: 'center',
    ...shadows.sheet,
  },
  footnote: { fontFamily: fonts.semibold, fontSize: 13, lineHeight: 16, color: colors.inkMuted, textAlign: 'center' },
  restore: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 16, color: colors.teal700, textDecorationLine: 'underline' },
  failed: { flex: 1, backgroundColor: colors.surface, paddingHorizontal: spacing.s6 },
  failedBody: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.s3 },
  failedIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.red100,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.s3,
  },
  failedTitle: { ...typography.title, color: colors.ink, textAlign: 'center' },
  failedText: { ...typography.body, color: colors.inkMuted, textAlign: 'center' },
  gapTop: { marginTop: spacing.s3 },
});
