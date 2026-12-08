import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, fonts, spacing, typography } from '@/theme/tokens';

import { Icon, type IconName } from './icon/icon';

/** walk: caminar (gris). ride: subir a la combi (navy). end: bajar (turquesa). */
export type StepKind = 'walk' | 'ride' | 'end';

export type RouteStep = {
  kind: StepKind;
  /** En imperativo: «Camina 3 min», «Sube a la Línea 15». */
  title: string;
  /** Lo que sabría un local: a quién pagar, qué letrero buscar. */
  detail?: string;
};

const KIND: Record<StepKind, { icon: IconName; bg: string; fg: string }> = {
  walk: { icon: 'walk', bg: colors.surface2, fg: colors.navy900 },
  ride: { icon: 'bus', bg: colors.navy900, fg: colors.onBrand },
  end: { icon: 'flag', bg: colors.teal400, fg: colors.navy900 },
};

const DOT = 32;

/** Lista vertical de pasos de la ruta. Máximo 4 visibles (un transbordo agrega subir/bajar). */
export function RouteSteps({ steps, style }: { steps: RouteStep[]; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={style} accessibilityRole="list">
      {steps.map((step, i) => {
        const k = KIND[step.kind];
        const isLast = i === steps.length - 1;
        return (
          <View key={i} style={[styles.step, !isLast && styles.stepGap]} accessible>
            <View style={styles.rail}>
              <View style={[styles.dot, { backgroundColor: k.bg }]}>
                <Icon name={k.icon} size="sm" color={k.fg} />
              </View>
              {!isLast && <View style={styles.connector} />}
            </View>
            <View style={styles.text}>
              <Text style={styles.title}>{step.title}</Text>
              {step.detail && <Text style={styles.detail}>{step.detail}</Text>}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  step: { flexDirection: 'row', gap: 14 },
  stepGap: { paddingBottom: spacing.s4 },
  rail: { width: DOT, alignItems: 'center' },
  dot: {
    width: DOT,
    height: DOT,
    borderRadius: DOT / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // La línea baja hasta el siguiente paso (cubre el paddingBottom del paso actual).
  connector: { position: 'absolute', top: DOT + 2, bottom: -spacing.s4 + 2, width: 2, backgroundColor: colors.line },
  text: { flex: 1, minWidth: 0, paddingTop: 4 },
  title: { ...typography.headline, color: colors.ink },
  detail: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 20, color: colors.inkMuted },
});
