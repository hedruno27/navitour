import type { ReactNode } from 'react';
import { StyleSheet, View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, radius, shadows, spacing } from '@/theme/tokens';

type Props = {
  children: ReactNode;
  /** Botón que flota sobre el mapa justo encima de la hoja (p. ej. «centrar en mi ubicación»). */
  floating?: ReactNode;
  /** Avisa el alto de la hoja (para que el mapa deje ese espacio libre). */
  onHeight?: (height: number) => void;
  /** false dentro de pestañas: la barra inferior ya respeta el área segura. */
  safeBottom?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * Hoja inferior fija sobre el mapa: información y acción de la pantalla.
 * Por ahora no se arrastra; el asa es visual. Si hace falta arrastrar, se cambia
 * la implementación aquí sin tocar las pantallas.
 */
export function BottomSheet({ children, floating, onHeight, safeBottom = true, style }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View
      onLayout={onHeight && ((e: LayoutChangeEvent) => onHeight(e.nativeEvent.layout.height))}
      style={[styles.sheet, { paddingBottom: (safeBottom ? insets.bottom : 0) + (safeBottom ? 28 : spacing.s4) }, style]}>
      {floating && <View style={styles.floating}>{floating}</View>}
      <View style={styles.handle} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: 10,
    paddingHorizontal: spacing.s5,
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    ...shadows.sheet,
  },
  floating: { position: 'absolute', right: spacing.s4, bottom: '100%', marginBottom: spacing.s4 },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 5,
    borderRadius: 3,
    marginBottom: spacing.s4,
    backgroundColor: colors.line,
  },
});
