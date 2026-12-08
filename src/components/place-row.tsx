import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '@/theme/tokens';

import { Icon, type IconName } from './icon/icon';

type Props = {
  icon: IconName;
  name: string;
  /** Por qué ir («Botes a las islas Uros · 12 min»), no la dirección. */
  context: string;
  onPress?: () => void;
  /** Sin divisor inferior (última fila de la lista). */
  last?: boolean;
};

/** Fila de lugar sugerido o resultado de búsqueda. 68px de alto mínimo. */
export function PlaceRow({ icon, name, context, onPress, last }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${name}. ${context}`}
      style={({ pressed }) => [styles.row, !last && styles.divider, pressed && styles.pressed]}>
      <View style={styles.tile}>
        <Icon name={icon} color={colors.teal700} />
      </View>
      <View style={styles.text}>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.context}>{context}</Text>
      </View>
      <Icon name="chevR" color={colors.navy500} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    minHeight: 68,
    paddingVertical: spacing.s2,
  },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.line },
  pressed: { opacity: 0.6 },
  tile: {
    width: 44,
    height: 44,
    borderRadius: radius.sm,
    backgroundColor: colors.teal100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, minWidth: 0 },
  name: { ...typography.headline, color: colors.ink },
  context: { ...typography.label, color: colors.inkMuted },
});
