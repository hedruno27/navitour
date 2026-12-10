import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AlightAlert, BottomSheet, Button, Icon, LineBadge, StopProgress } from '@/components';
import { NaviMap } from '@/components/map/navi-map';
import { FIELD_CHECK_DAYS, submitRating } from '@/features/reports/submit';
import { useRoute } from '@/features/routing/use-route';
import { useTripSimulation } from '@/features/routing/use-trip-simulation';
import type { Language } from '@/i18n';
import { colors, fonts, spacing, typography } from '@/theme/tokens';
import { formatFare, formatTime } from '@/utils/format';

/** 3 · Viaje en tiempo real: en viaje (aviso de bajada + paraderos) y al llegar (calificación). */
export default function TrackingScreen() {
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const { placeId } = useLocalSearchParams<{ placeId: string }>();
  const { route } = useRoute(placeId);
  const trip = useTripSimulation(route);
  const lang = i18n.language as Language;
  const [sheetHeight, setSheetHeight] = useState(0);

  const goHome = () => router.dismissTo('/');
  const report = () => router.push({ pathname: '/report', params: { placeId } });

  if (!route) {
    return (
      <View style={[styles.screen, styles.center]}>
        <Text style={styles.body}>{t('route.notFound')}</Text>
        <Button label={t('route.backHome')} onPress={goHome} />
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
        {trip.arrived ? (
          <AlightAlert
            variant="arrived"
            title={t('trip.arrived')}
            detail={t('trip.arrivedDetail', { place: destination, count: route.walkMinutes })}
          />
        ) : (
          trip.alight && (
            <AlightAlert
              title={t('trip.getOffNext')}
              detail={t('trip.getOffNextDetail', { stop: route.alightStop, count: 1 })}
              showPhrase
            />
          )
        )}
      </View>

      {trip.arrived ? (
        <ArrivedSheet placeId={route.placeId} onReport={report} onDone={goHome} onHeight={setSheetHeight} />
      ) : (
        <BottomSheet onHeight={setSheetHeight}>
          <View style={styles.header}>
            <LineBadge line={route.line} vehicle={route.vehicle} small />
            <View style={styles.headerText}>
              <Text style={styles.headline}>{t('trip.heading', { destination })}</Text>
              <Text style={styles.meta}>
                {t('trip.arrivalSummary', { time: formatTime(trip.eta), fare: formatFare(route.fare) })}
              </Text>
            </View>
          </View>

          <StopProgress
            style={styles.block}
            stopCount={route.stopCount}
            nextIndex={trip.nextIndex}
            from={route.boardStop}
            to={route.alightStop}
          />

          <View style={[styles.actions, styles.block]}>
            <Button variant="secondary" icon="edit" label={t('trip.reportChange')} onPress={report} style={styles.flex} />
            <Button variant="ghost" label={t('trip.end')} onPress={goHome} />
          </View>
          {__DEV__ && <Text style={styles.devNote}>{t('trip.simulated')}</Text>}
        </BottomSheet>
      )}
    </View>
  );
}

type ArrivedSheetProps = {
  placeId: string;
  onReport: () => void;
  onDone: () => void;
  onHeight: (height: number) => void;
};

function ArrivedSheet({ placeId, onReport, onDone, onHeight }: ArrivedSheetProps) {
  const { t } = useTranslation();
  const [stars, setStars] = useState(0);
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');

  const send = async () => {
    setState('sending');
    try {
      await submitRating(placeId, stars);
      setState('sent');
    } catch {
      setState('idle');
    }
  };

  if (state === 'sent') {
    return (
      <BottomSheet onHeight={onHeight}>
        <Text style={styles.title}>{t('trip.thanks')}</Text>
        <Button block label={t('route.backHome')} onPress={onDone} style={styles.block} />
      </BottomSheet>
    );
  }

  return (
    <BottomSheet onHeight={onHeight}>
      <Text style={styles.title} accessibilityRole="header">
        {t('trip.rateTitle')}
      </Text>
      <Text style={styles.meta}>{t('trip.rateSubtitle')}</Text>

      <View style={[styles.stars, styles.blockSm]} accessibilityRole="radiogroup">
        {[1, 2, 3, 4, 5].map((n) => (
          <Pressable
            key={n}
            onPress={() => setStars(n)}
            accessibilityRole="radio"
            accessibilityLabel={t('common.a11y.rating', { count: n })}
            accessibilityState={{ checked: stars === n }}
            style={styles.star}>
            <Icon
              name="star"
              size="lg"
              color={n <= stars ? colors.navy900 : colors.navy500}
              fill={n <= stars ? colors.sun400 : 'none'}
            />
          </Pressable>
        ))}
      </View>

      <Button
        block
        label={t('trip.sendRating')}
        disabled={stars === 0 || state === 'sending'}
        onPress={send}
        style={styles.blockSm}
      />
      <Button block variant="secondary" icon="edit" label={t('trip.reportChangeLong')} onPress={onReport} style={styles.blockXs} />
      <Text style={styles.disclaimer}>{t('trip.reportDisclaimer', { count: FIELD_CHECK_DAYS })}</Text>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mapLand },
  center: { alignItems: 'center', justifyContent: 'center', gap: spacing.s5, padding: spacing.s5 },
  top: { position: 'absolute', left: spacing.s4, right: spacing.s4 },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.s3 },
  headerText: { flex: 1, minWidth: 0 },
  headline: { ...typography.title, fontSize: 19, lineHeight: 24, color: colors.ink },
  title: { ...typography.title, color: colors.ink },
  meta: { ...typography.label, color: colors.inkMuted, marginTop: 2 },
  body: { ...typography.body, color: colors.ink, textAlign: 'center' },
  block: { marginTop: spacing.s5 },
  blockSm: { marginTop: spacing.s4 },
  blockXs: { marginTop: spacing.s3 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: spacing.s3 },
  flex: { flex: 1 },
  stars: { flexDirection: 'row', justifyContent: 'space-around' },
  star: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  disclaimer: { ...typography.label, fontFamily: fonts.semibold, fontSize: 13, color: colors.inkMuted, textAlign: 'center', marginTop: spacing.s3 },
  devNote: { ...typography.caption, color: colors.inkMuted, textAlign: 'center', marginTop: spacing.s3 },
});
