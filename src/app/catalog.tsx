import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  AlightAlert,
  Badge,
  Button,
  Coupon,
  LanguageToggle,
  LineBadge,
  PlaceRow,
  PremiumBanner,
  RouteSteps,
  SearchBar,
  StatTiles,
  StatusPill,
  StopProgress,
} from '@/components';
import { colors, spacing, typography } from '@/theme/tokens';
import { formatFare } from '@/utils/format';

// Solo desarrollo (ruta /catalog): catálogo para revisar los componentes base en el teléfono, en ES y EN.
// Se puede borrar cuando todas las pantallas estén construidas.
// Los datos (Puno, línea 15, Parque Pino, NAVI10…) son de ejemplo y luego vendrán del backend.
// "NaviTour" es la marca y no se traduce.
export default function CatalogScreen() {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const fare = formatFare(1);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.wordmark}>
            Navi<Text style={styles.wordmarkAccent}>Tour</Text>
          </Text>
          <LanguageToggle />
        </View>

        {/* Inicio */}
        <SearchBar value={query} onChangeText={setQuery} />
        <View style={styles.row}>
          <StatusPill status="ok" label={t('home.gpsActive', { city: 'Puno' })} />
          <StatusPill status="warn" label={t('home.noSignal')} />
          <StatusPill status="off" label={t('home.gpsSearching')} />
        </View>
        <View>
          <Text style={styles.kicker}>{t('home.nearYou')}</Text>
          <PlaceRow icon="boat" name="Muelle de Puno" context={`Uros · ${t('common.minutes', { count: 12 })}`} />
          <PlaceRow icon="mountain" name="Kuntur Wasi" context={t('common.minutes', { count: 18 })} />
          <PlaceRow icon="bus" name="Terminal Terrestre" context={t('common.minutes', { count: 9 })} last />
        </View>
        <PremiumBanner
          lead={t('home.offlineBannerLead')}
          body={t('home.offlineBannerBody', { city: 'Puno', price: formatFare(9.9) })}
          ctaLabel={t('home.offlineBannerCta')}
          onPress={() => {}}
        />

        {/* Resultado de ruta */}
        <View style={styles.row}>
          <LineBadge line="15" />
          <View style={styles.flex}>
            <Text style={styles.title}>{t('route.title', { destination: 'Muelle de Puno' })}</Text>
            <Text style={styles.meta}>
              {t('route.signLabel')}: <Text style={styles.metaStrong}>MUELLE – SALCEDO</Text>
            </Text>
          </View>
        </View>
        <StatTiles fare={1} minutes={14} stops={5} />
        <RouteSteps
          steps={[
            { kind: 'walk', title: t('route.walkTitle', { count: 3 }), detail: t('route.walkDetail', { stop: 'Parque Pino' }) },
            { kind: 'ride', title: t('route.boardTitle', { line: '15' }), detail: t('route.boardDetail', { fare }) },
            { kind: 'end', title: t('route.alightTitle', { stop: 'Muelle' }), detail: t('route.alightDetail') },
          ]}
        />
        <Button block icon="locate" label={t('route.startTracking')} />

        {/* Viaje */}
        <AlightAlert
          title={t('trip.getOffNext')}
          detail={t('trip.getOffNextDetail', { stop: 'Muelle', count: 1 })}
          showPhrase
        />
        <AlightAlert
          variant="arrived"
          title={t('trip.arrived')}
          detail={t('trip.arrivedDetail', { place: 'Muelle de Puno', count: 2 })}
        />
        <StopProgress stopCount={6} nextIndex={4} from="Parque Pino" to="Muelle" />
        <StopProgress stopCount={6} nextIndex={1} from="Parque Pino" to="Muelle" />

        {/* Negocio */}
        <View style={styles.row}>
          <Badge variant="featured" icon="star" label={t('business.featured')} />
          <Badge label={t('business.ad')} />
          <Badge variant="teal" icon="volume" label={t('trip.voice')} />
          <Badge variant="navy" icon="spark" label={t('premium.badge')} />
        </View>
        <Coupon percent={10} title={t('business.couponOn')} terms={t('business.couponTerms', { date: '31 dic' })} code="NAVI10" />

        {/* Botones */}
        <Button block variant="accent" label={t('premium.payWith', { price: formatFare(9.9), store: 'Google Play' })} />
        <Button block variant="secondary" icon="edit" label={t('trip.reportChangeLong')} />
        <View style={styles.row}>
          <Button variant="icon" icon="locate" accessibilityLabel={t('common.a11y.recenter')} />
          <Button variant="secondary" small icon="phone" label={t('common.a11y.call')} />
          <Button variant="ghost" label={t('trip.end')} />
          <Button disabled label={t('common.retry')} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface },
  content: { padding: spacing.s5, gap: spacing.s5 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  wordmark: { ...typography.title, color: colors.navy900 },
  wordmarkAccent: { color: colors.teal700 },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.s3 },
  flex: { flex: 1, minWidth: 0 },
  kicker: { ...typography.caption, color: colors.inkMuted, marginBottom: spacing.s2 },
  title: { ...typography.title, color: colors.ink },
  meta: { ...typography.label, color: colors.inkMuted, marginTop: spacing.s1 },
  metaStrong: { color: colors.navy700 },
});
