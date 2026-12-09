import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { Badge, BottomSheet, Button, Coupon, Icon } from '@/components';
import { NaviMap } from '@/components/map/navi-map';
import { getBusiness } from '@/features/ads/mock-businesses';
import type { Language } from '@/i18n';
import { colors, fonts, radius, spacing, typography } from '@/theme/tokens';

/** 5 · Ficha de negocio (B2B): Anuncio Destacado (con cupón) o Básico. Se abre al tocar un pin. */
export default function BusinessScreen() {
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const business = getBusiness(id);
  const lang = i18n.language as Language;
  const [sheetHeight, setSheetHeight] = useState(0);

  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  if (!business) {
    return (
      <View style={[styles.screen, styles.center]}>
        <Button label={t('route.backHome')} onPress={close} />
      </View>
    );
  }

  const featured = business.tier === 'featured';
  const phoneDisplay = business.phone.replace(/^\+51(\d{3})(\d{3})(\d{3})$/, '+51 $1 $2 $3');

  return (
    <View style={styles.screen}>
      {/* Mapa atenuado: la atención va a la ficha. El pin seleccionado crece con halo. */}
      <NaviMap
        center={business.coordinate}
        zoom={16}
        showUser
        dimmed
        bottomInset={sheetHeight}
        pins={[{ id: business.id, coordinate: business.coordinate, icon: business.icon, label: business.name, selected: true }]}
      />

      <View style={[styles.top, { top: insets.top + spacing.s2 }]}>
        <Button variant="icon" icon="close" accessibilityLabel={t('common.a11y.close')} onPress={close} />
      </View>

      <BottomSheet onHeight={setSheetHeight}>
        <PhotoPlaceholder label={t('business.photoPlaceholder')} />

        <View style={styles.badgeRow}>
          {featured ? (
            <Badge variant="featured" icon="star" label={t('business.featured')} />
          ) : (
            <Badge label={t('business.ad')} />
          )}
          <Text style={styles.distance}>
            {t('business.distanceWalk', { meters: business.distanceMeters, count: business.walkMinutes })}
          </Text>
        </View>

        <Text style={styles.name} accessibilityRole="header">
          {business.name}
        </Text>
        <Text style={styles.category}>
          {business.category[lang]} ·{' '}
          <Text style={business.open ? styles.open : styles.closed}>
            {business.open ? t('common.open') : t('common.closed')}
          </Text>
        </Text>

        {featured && business.coupon && (
          <Coupon
            style={styles.block}
            percent={business.coupon.percent}
            title={t('business.couponOn')}
            terms={t('business.couponTerms', { date: business.coupon.until[lang] })}
            code={business.coupon.code}
          />
        )}

        <View style={styles.block}>
          <View style={styles.infoRow} accessible accessibilityLabel={`${t('business.hours')}: ${business.hours[lang]}`}>
            <Icon name="clock" size="sm" color={colors.navy900} />
            <Text style={styles.info}>{business.hours[lang]}</Text>
          </View>
          <View style={styles.infoRow} accessible accessibilityLabel={`${t('business.contact')}: ${phoneDisplay}`}>
            <Icon name="phone" size="sm" color={colors.navy900} />
            <Text style={styles.info} selectable>
              {phoneDisplay}
            </Text>
          </View>
        </View>

        <View style={[styles.actions, styles.block]}>
          <Button
            icon="route"
            label={t('business.directions')}
            style={styles.flex}
            onPress={() => router.push({ pathname: '/route/result', params: { placeId: business.id } })}
          />
          <SquareButton icon="phone" label={t('common.a11y.call')} onPress={() => Linking.openURL(`tel:${business.phone}`)} />
          {business.whatsapp && (
            <SquareButton
              icon="chat"
              label={t('common.a11y.message')}
              onPress={() => Linking.openURL(`https://wa.me/${business.phone.replace(/\D/g, '')}`)}
            />
          )}
        </View>
      </BottomSheet>
    </View>
  );
}

function SquareButton({ icon, label, onPress }: { icon: 'phone' | 'chat'; label: string; onPress: () => void }) {
  return <Button variant="secondary" icon={icon} label="" accessibilityLabel={label} onPress={onPress} style={styles.square} />;
}

/** Marcador de posición de la foto del negocio (montañas, sol y lago, como en el diseño). */
function PhotoPlaceholder({ label }: { label: string }) {
  return (
    <View style={styles.photo} aria-hidden>
      <Svg width="100%" height="100%" viewBox="0 0 320 104" preserveAspectRatio="xMidYMid slice">
        <Rect width="320" height="104" fill={colors.navy700} />
        <Circle cx="248" cy="38" r="22" fill={colors.sun400} />
        <Path d="M0 64 L60 32 L110 52 L160 26 L230 64 Z" fill={colors.navy900} />
        <Rect y="62" width="320" height="42" fill={colors.teal600} />
      </Svg>
      <View style={styles.photoLabel}>
        <Text style={styles.photoLabelText}>{label}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mapLand },
  center: { alignItems: 'center', justifyContent: 'center' },
  top: { position: 'absolute', right: spacing.s4 },
  photo: { height: 104, borderRadius: radius.md, overflow: 'hidden' },
  photoLabel: {
    position: 'absolute',
    left: spacing.s3,
    bottom: spacing.s3,
    paddingHorizontal: 10,
    paddingVertical: spacing.s1,
    borderRadius: radius.pill,
    backgroundColor: colors.navy900,
  },
  photoLabelText: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 16, color: colors.onBrand },
  badgeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.s2, marginTop: spacing.s4 },
  distance: { ...typography.label, color: colors.inkMuted, flexShrink: 1, textAlign: 'right' },
  name: { ...typography.title, color: colors.ink, marginTop: spacing.s2 },
  category: { ...typography.label, color: colors.inkMuted, marginTop: 2 },
  open: { fontFamily: fonts.extrabold, color: colors.teal700 },
  closed: { fontFamily: fonts.extrabold, color: colors.red600 },
  block: { marginTop: spacing.s4 },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.s2, minHeight: 30 },
  info: { ...typography.label, color: colors.ink },
  actions: { flexDirection: 'row', gap: spacing.s3 },
  flex: { flex: 1 },
  square: { width: 56, paddingHorizontal: 0 },
});
