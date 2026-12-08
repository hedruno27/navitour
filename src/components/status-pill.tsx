import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radius, shadows, spacing, typography } from '@/theme/tokens';

/** ok: todo bien. warn: funciona con limitaciones (offline). off: requiere acción. */
export type Status = 'ok' | 'warn' | 'off';

const DOT: Record<Status, { fill: string; ring: string }> = {
  ok: { fill: colors.teal400, ring: colors.teal100 },
  warn: { fill: colors.sun400, ring: colors.sun100 },
  off: { fill: colors.red600, ring: colors.red100 },
};

type Props = {
  status: Status;
  /** Siempre dice qué hacer, no solo qué falla. El color nunca va solo. */
  label: string;
  style?: StyleProp<ViewStyle>;
};

/** Estado del GPS y la conexión, flotando bajo el buscador. */
export function StatusPill({ status, label, style }: Props) {
  const dot = DOT[status];
  return (
    <View style={[styles.pill, style]} accessibilityRole="text">
      <View style={[styles.ring, { backgroundColor: dot.ring }]}>
        <View style={[styles.dot, { backgroundColor: dot.fill }]} />
      </View>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 34,
    paddingHorizontal: spacing.s3,
    paddingVertical: spacing.s1,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    ...shadows.float,
  },
  ring: { width: 16, height: 16, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 10, height: 10, borderRadius: 5 },
  label: { ...typography.label, color: colors.ink, flexShrink: 1 },
});
