import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, fonts, radius, spacing, typography } from '@/theme/tokens';
import { formatFare } from '@/utils/format';

type Props = {
  fare: number;
  minutes: number;
  stops: number;
  style?: StyleProp<ViewStyle>;
};

/** Los tres números del viaje. Orden fijo: Tarifa · Tiempo · Paraderos. */
export function StatTiles({ fare, minutes, stops, style }: Props) {
  const { t } = useTranslation();

  return (
    <View style={[styles.row, style]}>
      <Tile label={t('route.fare')} value={formatFare(fare)} />
      <Tile label={t('route.time')} value={String(Math.round(minutes))} unit={t('common.minUnit')} />
      <Tile label={t('route.stops')} value={String(stops)} />
    </View>
  );
}

function Tile({ label, value, unit }: { label: string; value: string; unit?: string }) {
  return (
    <View style={styles.tile} accessible accessibilityLabel={`${label}: ${value}${unit ? ` ${unit}` : ''}`}>
      <Text style={styles.label} numberOfLines={1}>
        {label}
      </Text>
      <Text style={styles.value} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>
        {value}
        {unit && <Text style={styles.unit}> {unit}</Text>}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.s2 },
  tile: {
    flex: 1,
    minWidth: 0,
    padding: spacing.s3,
    borderRadius: radius.sm,
    backgroundColor: colors.surface2,
  },
  label: { ...typography.caption, color: colors.inkMuted },
  // El CSS usa 24px (no los 26 de t-number) para que «S/ 1.00» quepa en un tercio de pantalla.
  value: { ...typography.number, fontSize: 24, marginTop: 2, color: colors.ink },
  unit: { fontFamily: fonts.bold, fontSize: 15 },
});
