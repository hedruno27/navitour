import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  BottomSheet,
  Button,
  LanguageToggle,
  PlaceRow,
  PremiumBanner,
  SearchBar,
  StatusPill,
  type Status,
} from '@/components';
import { NaviMap, type NaviMapHandle } from '@/components/map/navi-map';
import { MOCK_BUSINESSES } from '@/features/ads/mock-businesses';
import { useLocationStatus } from '@/features/location/use-location-status';
import { usePlaces } from '@/features/places/use-places';
import { PREMIUM_PRICE, usePremium } from '@/features/premium/purchase';
import { PUNO_CENTER } from '@/services/mapbox';
import type { Language } from '@/i18n';
import { colors, fonts, radius, shadows, spacing, typography } from '@/theme/tokens';
import type { Place } from '@/types/place';
import { formatFare } from '@/utils/format';

/** 1 · Inicio y búsqueda: mapa, «¿A dónde vas?», lugares cercanos, estado del GPS. */
export default function HomeScreen() {
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const location = useLocationStatus();
  const { city, nearby, results, isSearching } = usePlaces(query);
  const lang = i18n.language as Language;
  const isPremium = usePremium();
  const map = useRef<NaviMapHandle>(null);
  const [sheetHeight, setSheetHeight] = useState(0);
  const userCoord = location.status === 'ok' ? location.coords : undefined;

  const gps: { status: Status; label: string } =
    location.status === 'ok'
      ? { status: 'ok', label: t('home.gpsActive', { city }) }
      : location.status === 'denied'
        ? { status: 'warn', label: t('home.gpsDenied') }
        : { status: 'warn', label: t('home.gpsSearching') };

  const openPlace = (place: Place) => {
    router.push({ pathname: '/route/result', params: { placeId: place.id } });
  };

  const list = isSearching ? results : nearby;

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <NaviMap
        ref={map}
        center={userCoord ?? PUNO_CENTER}
        userCoord={userCoord}
        showUser
        bottomInset={sheetHeight}
        // Pines de anuncios: nunca con Pase Premium.
        pins={
          isPremium
            ? []
            : MOCK_BUSINESSES.map((b) => ({
                id: b.id,
                coordinate: b.coordinate,
                icon: b.icon,
                label: b.name,
                onPress: () => router.push({ pathname: '/business/[id]', params: { id: b.id } }),
              }))
        }
      />

      <View style={[styles.top, { top: insets.top + spacing.s2 }]}>
        <View style={styles.brandRow}>
          <View style={styles.brand}>
            <Text style={styles.wordmark} accessibilityRole="header">
              Navi<Text style={styles.wordmarkAccent}>Tour</Text>
            </Text>
          </View>
          <LanguageToggle style={styles.lang} />
        </View>
        <SearchBar value={query} onChangeText={setQuery} />
        <StatusPill status={gps.status} label={gps.label} />
      </View>

      <BottomSheet
        safeBottom={false}
        onHeight={setSheetHeight}
        floating={
          !isSearching && (
            <Button
              variant="icon"
              icon="locate"
              accessibilityLabel={t('common.a11y.recenter')}
              onPress={() => map.current?.recenter()}
            />
          )
        }>
        <Text style={styles.kicker}>{isSearching ? t('home.results') : t('home.nearYou')}</Text>

        <ScrollView style={styles.list} keyboardShouldPersistTaps="handled" bounces={false}>
          {list.map((place, i) => (
            <PlaceRow
              key={place.id}
              icon={place.icon}
              name={place.name[lang]}
              context={`${place.context[lang]} · ${t('common.minutes', { count: place.minutes })}`}
              onPress={() => openPlace(place)}
              last={i === list.length - 1}
            />
          ))}
          {isSearching && results.length === 0 && (
            <Text style={styles.empty}>{t('home.noResults', { query: query.trim() })}</Text>
          )}
        </ScrollView>

        {!isSearching && !isPremium && (
          <PremiumBanner
            style={styles.banner}
            lead={t('home.offlineBannerLead')}
            body={t('home.offlineBannerBody', { city, price: formatFare(PREMIUM_PRICE) })}
            ctaLabel={t('home.offlineBannerCta')}
            onPress={() => router.push('/premium')}
          />
        )}
      </BottomSheet>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mapLand },
  top: { position: 'absolute', left: spacing.s4, right: spacing.s4, gap: spacing.s3 },
  brandRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: {
    paddingHorizontal: spacing.s3,
    paddingVertical: spacing.s1,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    ...shadows.float,
  },
  wordmark: { fontFamily: fonts.extrabold, fontSize: 20, lineHeight: 28, color: colors.navy900 },
  wordmarkAccent: { color: colors.teal700 },
  lang: { backgroundColor: colors.surface, ...shadows.float },
  kicker: { ...typography.caption, color: colors.inkMuted, marginBottom: spacing.s1 },
  // La hoja no tapa más de ~40% del mapa: el resto se desplaza dentro.
  list: { maxHeight: 3 * 69 },
  empty: { ...typography.body, color: colors.inkMuted, paddingVertical: spacing.s4 },
  banner: { marginTop: spacing.s3 },
});
