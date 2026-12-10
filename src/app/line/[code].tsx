import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Badge, Button, Icon, LineBadge } from '@/components';
import { NaviMap } from '@/components/map/navi-map';
import { getLine, getLinePaths, lineNumber, lineVehicle } from '@/features/lines/use-lines';
import { colors, radius, size, spacing, typography } from '@/theme/tokens';
import type { LineDirection, LinePaths } from '@/types/line';
import { formatFare } from '@/utils/format';

/** Ficha de una ruta autorizada: empresa, extremos, frecuencia, flota, tarifa y recorrido. */
export default function LineDetailScreen() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { code } = useLocalSearchParams<{ code: string }>();
  const line = getLine(code);
  const paths = line ? getLinePaths(line.code) : null;

  const close = () => (router.canGoBack() ? router.back() : router.replace('/lines'));

  if (!line) {
    return (
      <View style={[styles.screen, styles.center]}>
        <Text style={styles.body}>{t('lines.notFound')}</Text>
        <Button label={t('route.backHome')} onPress={close} />
      </View>
    );
  }

  const facts: { label: string; value: string }[] = [
    { label: t('lines.fare'), value: line.fareSoles !== null ? formatFare(line.fareSoles) : t('lines.fareUnknown') },
    ...(line.headwayMin !== null ? [{ label: t('lines.frequency'), value: t('lines.every', { count: line.headwayMin }) }] : []),
    ...(line.fleetSize !== null ? [{ label: t('lines.fleetLabel'), value: t('lines.fleet', { count: line.fleetSize }) }] : []),
    ...(line.distanceKm !== null ? [{ label: t('lines.distanceLabel'), value: t('lines.distanceValue', { km: line.distanceKm }) }] : []),
    ...(line.speedKmh !== null ? [{ label: t('lines.speed'), value: t('lines.speedValue', { count: line.speedKmh }) }] : []),
  ];

  return (
    <View style={[styles.screen, { paddingTop: insets.top + spacing.s2 }]}>
      <View style={styles.topBar}>
        <Button variant="icon" icon="chevL" accessibilityLabel={t('common.a11y.back')} onPress={close} />
      </View>

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.s6 }]}>
        <View style={styles.header}>
          <LineBadge line={lineNumber(line.code)} vehicle={lineVehicle(line)} />
          <View style={styles.headerText}>
            <Text style={styles.code}>{line.code}</Text>
            <Text style={styles.company} accessibilityRole="header">
              {line.company}
            </Text>
          </View>
        </View>

        {paths?.status === 'test' && <Badge label={t('lines.testBadge')} variant="status" icon="flag" />}

        <View style={styles.ends}>
          <End kind="from" label={t('lines.from')} name={line.origin} />
          <View style={styles.endsLine} />
          <End kind="to" label={t('lines.to')} name={line.destination} />
        </View>

        <View style={styles.facts}>
          {facts.map((f) => (
            <View key={f.label} style={styles.fact} accessible accessibilityLabel={`${f.label}: ${f.value}`}>
              <Text style={styles.factLabel}>{f.label}</Text>
              <Text style={styles.factValue}>{f.value}</Text>
            </View>
          ))}
        </View>

        {paths ? (
          <LineMap code={line.code} paths={paths} />
        ) : (
          <View style={styles.notice}>
            <Icon name="mapDl" color={colors.teal700} />
            <Text style={styles.noticeText}>{t('lines.pathMissing')}</Text>
          </View>
        )}

        <Button
          block
          variant="secondary"
          icon="edit"
          label={t('trip.reportChange')}
          onPress={() => router.push({ pathname: '/report', params: { placeId: line.code } })}
        />

        <Text style={styles.source}>{t('lines.source', { source: line.source })}</Text>
      </ScrollView>
    </View>
  );
}

/** Mapa del recorrido con selector de sentido, aviso «de prueba» y paraderos principales. */
function LineMap({ code, paths }: { code: string; paths: LinePaths }) {
  const { t } = useTranslation();
  const available = (['ida', 'vuelta'] as const).filter((d) => paths.directions[d]);
  const [direction, setDirection] = useState<LineDirection>(available[0] ?? 'ida');
  const current = paths.directions[direction];
  const label = (d: LineDirection) => t(d === 'ida' ? 'lines.directionIda' : 'lines.directionVuelta');

  const route = useMemo(() => {
    if (!current || current.path.length < 2) return null;
    const first = current.path[0]!;
    const last = current.path[current.path.length - 1]!;
    return {
      geometry: {
        walkToBoard: [],
        ride: current.path,
        walkToDestination: [],
        stops: [first, ...current.mainStops.map((s) => s.coord), last],
      },
      destination: last,
    };
  }, [current]);

  if (!current || !route) return null;

  return (
    <View style={styles.mapSection}>
      {available.length > 1 && (
        <View style={styles.segmented} accessibilityRole="radiogroup" accessibilityLabel={t('lines.direction')}>
          {available.map((d) => {
            const selected = d === direction;
            return (
              <Pressable
                key={d}
                onPress={() => setDirection(d)}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                style={[styles.segment, selected && styles.segmentSelected]}>
                <Text style={[styles.segmentLabel, selected && styles.segmentLabelSelected]}>{label(d)}</Text>
              </Pressable>
            );
          })}
        </View>
      )}

      <View style={styles.map} accessible accessibilityLabel={t('lines.mapA11y', { code, direction: label(direction) })}>
        <NaviMap center={route.geometry.ride[0]!} route={route} topInset={spacing.s6} />
      </View>

      {paths.status === 'test' && (
        <View style={[styles.notice, styles.noticeTest]}>
          <Icon name="flag" color={colors.navy900} />
          <Text style={styles.noticeText}>{t('lines.testNotice')}</Text>
        </View>
      )}

      {current.mainStops.length > 0 && (
        <View style={styles.block}>
          <Text style={styles.factLabel}>{t('lines.mainStops')}</Text>
          {current.mainStops.map((s) => (
            <View key={s.name} style={styles.stopRow}>
              <View style={styles.stopDot} />
              <Text style={styles.stopName}>{s.name}</Text>
            </View>
          ))}
        </View>
      )}

      {direction === 'ida' && paths.streets && (
        <View style={styles.block}>
          <Text style={styles.factLabel}>{t('lines.streets')}</Text>
          <Text style={styles.streets}>{paths.streets}</Text>
        </View>
      )}
    </View>
  );
}

function End({ kind, label, name }: { kind: 'from' | 'to'; label: string; name: string }) {
  return (
    <View style={styles.end}>
      <View style={[styles.endDot, kind === 'to' && styles.endDotGoal]} />
      <View style={styles.headerText}>
        <Text style={styles.factLabel}>{label}</Text>
        <Text style={styles.endName}>{name}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  center: { alignItems: 'center', justifyContent: 'center', gap: spacing.s5, padding: spacing.s5 },
  topBar: { paddingHorizontal: spacing.s4 },
  content: { padding: spacing.s5, gap: spacing.s5 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  headerText: { flex: 1, minWidth: 0 },
  code: { ...typography.caption, color: colors.inkMuted },
  company: { ...typography.title, color: colors.ink },
  body: { ...typography.body, color: colors.ink, textAlign: 'center' },
  ends: { gap: spacing.s1 },
  endsLine: { width: 2, height: 20, marginLeft: 7, backgroundColor: colors.line },
  end: { flexDirection: 'row', alignItems: 'center', gap: spacing.s3 },
  endDot: { width: 16, height: 16, borderRadius: 8, borderWidth: 3, borderColor: colors.navy900, backgroundColor: colors.surface },
  endDotGoal: { backgroundColor: colors.teal400 },
  endName: { ...typography.headline, color: colors.ink },
  facts: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.s2 },
  fact: { flexGrow: 1, flexBasis: '45%', padding: spacing.s3, borderRadius: radius.sm, backgroundColor: colors.surface2 },
  factLabel: { ...typography.caption, color: colors.inkMuted },
  factValue: { ...typography.headline, color: colors.ink, marginTop: 2 },
  notice: {
    flexDirection: 'row',
    gap: spacing.s3,
    padding: spacing.s4,
    borderRadius: radius.md,
    backgroundColor: colors.teal100,
  },
  noticeText: { ...typography.label, flex: 1, color: colors.ink },
  noticeTest: { backgroundColor: colors.sun100 },
  mapSection: { gap: spacing.s3 },
  segmented: { flexDirection: 'row', gap: spacing.s2 },
  segment: {
    flex: 1,
    minHeight: size.touchMin,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  segmentSelected: { borderColor: colors.teal700, backgroundColor: colors.teal100 },
  segmentLabel: { ...typography.headline, fontSize: 16, color: colors.inkMuted },
  segmentLabelSelected: { color: colors.teal700 },
  map: { height: 280, borderRadius: radius.md, overflow: 'hidden', backgroundColor: colors.surface2 },
  block: { gap: spacing.s2 },
  stopRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.s3 },
  stopDot: { width: 12, height: 12, borderRadius: 6, borderWidth: 3, borderColor: colors.navy900, backgroundColor: colors.surface },
  stopName: { ...typography.body, flex: 1, color: colors.ink },
  streets: { ...typography.body, color: colors.ink },
  source: { ...typography.label, fontSize: 13, color: colors.inkMuted, textAlign: 'center' },
});
