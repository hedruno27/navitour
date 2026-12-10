import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, Icon, LineBadge } from '@/components';
import { getLine, lineNumber, lineVehicle } from '@/features/lines/use-lines';
import { colors, radius, spacing, typography } from '@/theme/tokens';
import { formatFare } from '@/utils/format';

/** Ficha de una ruta autorizada: empresa, extremos, frecuencia, flota, tarifa y recorrido. */
export default function LineDetailScreen() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { code } = useLocalSearchParams<{ code: string }>();
  const line = getLine(code);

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

        {!line.hasPath && (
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
  source: { ...typography.label, fontSize: 13, color: colors.inkMuted, textAlign: 'center' },
});
