import Constants from 'expo-constants';
import { router, type Href } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Badge, Icon, LanguageToggle, type IconName } from '@/components';
import { PREMIUM_DAYS, PREMIUM_PRICE, usePremium } from '@/features/premium/purchase';
import { colors, radius, size, spacing, typography } from '@/theme/tokens';
import { formatFare } from '@/utils/format';

/** Perfil: idioma, Pase Premium, reportes y datos de la app. */
export default function ProfileScreen() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const isPremium = usePremium();
  const version = Constants.expoConfig?.version ?? '—';

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.s4 }]}>
      <Text style={styles.title} accessibilityRole="header">
        {t('profile.title')}
      </Text>

      <Section title={t('profile.language')}>
        <View style={styles.card}>
          <LanguageToggle />
        </View>
      </Section>

      <Section title={t('premium.badge')}>
        <Pressable
          onPress={() => router.push('/premium')}
          accessibilityRole="button"
          style={({ pressed }) => [styles.premium, pressed && styles.pressed]}>
          <View style={styles.premiumText}>
            <Badge variant={isPremium ? 'teal' : 'navy'} icon="spark" label={isPremium ? t('profile.premiumActive') : t('premium.badge')} />
            <Text style={styles.premiumTitle}>{t('premium.title')}</Text>
            {!isPremium && (
              <Text style={styles.meta}>
                {t('profile.premiumInactive', { price: formatFare(PREMIUM_PRICE), count: PREMIUM_DAYS })}
              </Text>
            )}
          </View>
          <Icon name="chevR" color={colors.navy500} />
        </Pressable>
      </Section>

      <Section title={t('profile.help')}>
        <View style={styles.card}>
          <Row icon="edit" label={t('profile.reportChange')} href="/report" />
          {__DEV__ && <Row icon="spark" label={t('profile.catalog')} href="/catalog" last />}
        </View>
      </Section>

      <Section title={t('profile.about')}>
        <Text style={styles.meta}>{t('profile.dataSource')}</Text>
        <Text style={styles.meta}>{t('profile.version', { version })}</Text>
      </Section>
    </ScrollView>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.kicker}>{title}</Text>
      {children}
    </View>
  );
}

function Row({ icon, label, href, last }: { icon: IconName; label: string; href: Href; last?: boolean }) {
  return (
    <Pressable
      onPress={() => router.push(href)}
      accessibilityRole="button"
      style={({ pressed }) => [styles.row, !last && styles.divider, pressed && styles.pressed]}>
      <View style={styles.rowIcon}>
        <Icon name={icon} size="sm" color={colors.teal700} />
      </View>
      <Text style={styles.rowLabel}>{label}</Text>
      <Icon name="chevR" color={colors.navy500} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: { paddingHorizontal: spacing.s5, paddingBottom: spacing.s8, gap: spacing.s6 },
  title: { ...typography.display, color: colors.ink },
  section: { gap: spacing.s2 },
  kicker: { ...typography.caption, color: colors.inkMuted },
  card: { borderRadius: radius.md, backgroundColor: colors.surface2, padding: spacing.s3 },
  premium: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s3,
    padding: spacing.s4,
    borderRadius: radius.md,
    backgroundColor: colors.teal100,
  },
  premiumText: { flex: 1, minWidth: 0, gap: spacing.s1 },
  premiumTitle: { ...typography.headline, color: colors.ink },
  meta: { ...typography.label, color: colors.inkMuted },
  pressed: { opacity: 0.7 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.s3, minHeight: size.touchMin + 8 },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.line },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.teal100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowLabel: { ...typography.headline, fontSize: 16, flex: 1, color: colors.ink },
});
