import { StyleSheet, View } from 'react-native';

import { colors, mapStyle } from '@/theme/tokens';

// PROVISIONAL: fondo que imita el mapa del diseño (manzanas, calles, lago) mientras no hay
// development build con Mapbox. Se reemplaza por el mapa real con la misma posición en pantalla.

const COLS = 5;
const ROWS = 12;
// Algunas manzanas en tono más oscuro y una plaza, como en las vistas previas.
const DARK = new Set([1, 7, 9, 13, 16, 22, 26, 31, 38, 44, 47, 53]);
const PARK = 17;

export function MapPlaceholder({ showUser = true }: { showUser?: boolean }) {
  return (
    <View style={StyleSheet.absoluteFill} aria-hidden pointerEvents="none">
      <View style={styles.grid}>
        {Array.from({ length: COLS * ROWS }, (_, i) => (
          <View
            key={i}
            style={[
              styles.block,
              DARK.has(i) && { backgroundColor: colors.mapBlock },
              i === PARK && { backgroundColor: colors.mapPark },
            ]}
          />
        ))}
      </View>
      <View style={styles.lake} />
      {showUser && (
        <View style={styles.userHalo}>
          <View style={styles.userDot} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    ...StyleSheet.absoluteFill,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignContent: 'flex-start',
    backgroundColor: colors.mapRoad,
    padding: 6,
    gap: 12,
  },
  block: {
    width: `${100 / COLS - 4}%`,
    height: 72,
    backgroundColor: colors.mapLand,
  },
  lake: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: -20,
    width: 72,
    backgroundColor: colors.mapWater,
    transform: [{ skewX: '-4deg' }],
  },
  userHalo: {
    position: 'absolute',
    top: '38%',
    left: '36%',
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: mapStyle.userDot.halo,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 3,
    borderColor: mapStyle.userDot.ring,
    backgroundColor: mapStyle.userDot.color,
  },
});
