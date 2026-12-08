import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, mapStyle } from '@/theme/tokens';

import { Icon, type IconName } from '../icon/icon';

type Props = {
  icon: IconName;
  /** Nombre del negocio, para el lector de pantalla. */
  label: string;
  /** Seleccionado: más grande y con halo turquesa. */
  selected?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
};

/** Pin de negocio: navy con ícono blanco. Nunca más llamativo que el punto del usuario. */
export function BusinessPin({ icon, label, selected, onPress, style }: Props) {
  const size = selected ? 44 : 32;
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={selected ? 0 : 8}
      style={[styles.wrap, style]}>
      {selected && <View style={styles.halo} />}
      <View style={[styles.pin, { width: size, height: size, borderRadius: size / 2 }]}>
        <Icon name={icon} size={selected ? 'md' : 'sm'} color={colors.onBrand} />
      </View>
      <View style={styles.tail} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', alignItems: 'center' },
  halo: {
    position: 'absolute',
    top: -12,
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: mapStyle.userDot.halo,
  },
  pin: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.navy900,
    borderWidth: 2,
    borderColor: colors.surface,
  },
  tail: {
    width: 0,
    height: 0,
    marginTop: -1,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 7,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: colors.navy900,
  },
});
