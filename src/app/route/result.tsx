import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  BottomSheet,
  Button,
  Icon,
  LineBadge,
  RouteSteps,
  StatTiles,
} from '@/components';
import { NaviMap } from '@/components/map/navi-map';
import { useRoute } from '@/features/routing/use-route';
import type { Language } from '@/i18n';
import { colors, fonts, radius, shadows, spacing, typography } from '@/theme/tokens';
import { formatFare } from '@/utils/format';

/** 2 · Resultado de ruta: qué combi, cuánto cuesta, cuánto demora, dónde bajar. */
export default function RouteResultScreen() {
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const { placeId } = useLocalSearchParams<{ placeId: string }>();
  const { route, saved } = useRoute(placeId);
  const lang = i18n.language as Language;
  const [sheetHeight, setSheetHeight] = useState(0);

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

  if (!route) {
    return (
      <View style={[styles.screen, styles.notFound, { paddingTop: insets.top }]}>
        <Text style={styles.notFoundText}>{t('route.notFound')}</Text>
        <Button label={t('route.backHome')} onPress={goBack} />
      </View>
    );
  }

  const destination = route.destination[lang];

  return (
    <View style={styles.screen}>
      <NaviMap
        center={route.destinationCoord}
        showUser
        route={{ geometry: route.geometry, destination: route.destinationCoord }}
        bottomInset={sheetHeight}
      />

      <View style={[styles.top, { top: insets.top + spacing.s2 }]}>
        <Button variant="icon" icon="chevL" accessibilityLabel={t('common.a11y.back')} onPress={goBack} />
        <View style={styles.trip} accessible accessibilityLabel={`${t('route.yourLocation')} → ${destination}`}>
          <View style={styles.userDot} />
          <Text style={styles.tripFrom} numberOfLines={1}>
            {t('route.yourLocation')}
          </Text>
          <Icon name="chevR" size="sm" color={colors.navy500} />
          <Text style={styles.tripTo} numberOfLines={1}>
            {destination}
          </Text>
        </View>
      </View>

      <BottomSheet onHeight={setSheetHeight}>
        <View style={styles.header}>
          <LineBadge line={route.line} vehicle={route.vehicle} />
          <View style={styles.headerText}>
            <Text style={styles.title} accessibilityRole="header">
              {t('route.title', { destination })}
            </Text>
            <Text style={styles.sign}>
              {t('route.signLabel')}: <Text style={styles.signValue}>{route.sign}</Text>
            </Text>
          </View>
        </View>

        <StatTiles fare={route.fare} minutes={route.totalMinutes} stops={route.stopCount - 1} style={styles.block} />

        <RouteSteps
          style={styles.block}
          steps={[
            {
              kind: 'walk',
              title: t('route.walkTitle', { count: route.walkMinutes }),
              detail: t('route.walkDetail', { stop: route.boardStop }),
            },
            {
              kind: 'ride',
              title: t('route.boardTitle', { line: route.line }),
              detail: t('route.boardDetail', { fare: formatFare(route.fare) }),
            },
            {
              kind: 'end',
              title: t('route.alightTitle', { stop: route.alightStop }),
              detail: t('route.alightDetail'),
            },
          ]}
        />

        <Button
          block
          icon="locate"
          label={t('route.startTracking')}
          style={styles.block}
          onPress={() => router.push({ pathname: '/route/tracking', params: { placeId: route.placeId } })}
        />

        {saved && (
          <View style={styles.saved}>
            <Icon name="check" size="sm" color={colors.teal700} />
            <Text style={styles.savedText}>{t('route.savedOffline')}</Text>
          </View>
        )}
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mapLand },
  top: {
    position: 'absolute',
    left: spacing.s4,
    right: spacing.s4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s3,
  },
  trip: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s2,
    minHeight: 48,
    paddingHorizontal: spacing.s4,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    ...shadows.float,
  },
  userDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.teal400 },
  tripFrom: { ...typography.label, color: colors.ink, flexShrink: 1 },
  tripTo: { fontFamily: fonts.extrabold, fontSize: 14, lineHeight: 18, color: colors.ink, flexShrink: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  headerText: { flex: 1, minWidth: 0 },
  title: { ...typography.title, color: colors.ink },
  sign: { ...typography.label, color: colors.inkMuted, marginTop: 2 },
  signValue: { fontFamily: fonts.extrabold, color: colors.navy700 },
  block: { marginTop: spacing.s5 },
  saved: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.s1,
    marginTop: spacing.s3,
  },
  savedText: { ...typography.label, color: colors.teal700 },
  notFound: { alignItems: 'center', justifyContent: 'center', gap: spacing.s5, padding: spacing.s5 },
  notFoundText: { ...typography.body, color: colors.ink, textAlign: 'center' },
});
