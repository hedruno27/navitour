import { Fragment } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, fonts, spacing } from '@/theme/tokens';

type Props = {
  /** Total de paraderos del tramo en combi, incluyendo el de subida y el de bajada. */
  stopCount: number;
  /** Índice (desde 0) del próximo paradero. El último índice es la meta. */
  nextIndex: number;
  /** Nombre del paradero de subida. */
  from: string;
  /** Nombre del paradero de bajada. */
  to: string;
  style?: StyleProp<ViewStyle>;
};

type StopState = 'done' | 'pending' | 'next' | 'goal';

/**
 * Barra de paraderos del viaje activo. La forma y el tamaño distinguen los estados,
 * no solo el color: recorridos (navy), próximo (sun, más grande), meta (turquesa con borde).
 */
export function StopProgress({ stopCount, nextIndex, from, to, style }: Props) {
  const { t } = useTranslation();
  const goal = stopCount - 1;
  const left = Math.max(goal - nextIndex, 0);
  const leftLabel = t('trip.stopsLeft', { count: left });

  const stateOf = (i: number): StopState => {
    if (i === goal) return 'goal';
    if (i < nextIndex) return 'done';
    if (i === nextIndex) return 'next';
    return 'pending';
  };

  return (
    <View style={style} accessible accessibilityLabel={`${from} → ${to}. ${leftLabel}`}>
      <View style={styles.track}>
        {Array.from({ length: stopCount }, (_, i) => (
          <Fragment key={i}>
            {i > 0 && <View style={[styles.segment, i < nextIndex && styles.segmentDone]} />}
            <Stop state={stateOf(i)} />
          </Fragment>
        ))}
      </View>
      <View style={styles.labels}>
        <Text style={styles.label} numberOfLines={2}>
          {from}
        </Text>
        <Text style={[styles.label, styles.labelCenter]}>{leftLabel}</Text>
        <Text style={[styles.label, styles.labelEnd]} numberOfLines={2}>
          {to}
        </Text>
      </View>
    </View>
  );
}

function Stop({ state }: { state: StopState }) {
  if (state === 'next') {
    return (
      <View style={styles.nextRing}>
        <View style={styles.next} />
      </View>
    );
  }
  return <View style={styles[state]} />;
}

const SMALL = 14;
const BIG = 22;

const styles = StyleSheet.create({
  track: { flexDirection: 'row', alignItems: 'center', height: BIG + 8 },
  segment: { flex: 1, height: 4, backgroundColor: colors.line },
  segmentDone: { backgroundColor: colors.navy700 },
  pending: {
    width: SMALL,
    height: SMALL,
    borderRadius: SMALL / 2,
    backgroundColor: colors.surface,
    borderWidth: 3,
    borderColor: colors.line,
  },
  done: { width: SMALL, height: SMALL, borderRadius: SMALL / 2, backgroundColor: colors.navy700 },
  nextRing: {
    width: BIG + 8,
    height: BIG + 8,
    borderRadius: (BIG + 8) / 2,
    backgroundColor: colors.sun100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  next: { width: BIG, height: BIG, borderRadius: BIG / 2, backgroundColor: colors.sun400 },
  goal: {
    width: BIG,
    height: BIG,
    borderRadius: BIG / 2,
    backgroundColor: colors.teal400,
    borderWidth: 4,
    borderColor: colors.navy900,
  },
  labels: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.s2, marginTop: spacing.s2 },
  label: { flex: 1, fontFamily: fonts.semibold, fontSize: 13, lineHeight: 16, color: colors.inkMuted },
  labelCenter: { flex: 1.4, textAlign: 'center', fontFamily: fonts.bold, color: colors.ink },
  labelEnd: { textAlign: 'right' },
});
