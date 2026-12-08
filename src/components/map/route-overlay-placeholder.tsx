import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path, Polyline } from 'react-native-svg';

import { colors, mapStyle } from '@/theme/tokens';

// PROVISIONAL: dibujo esquemático de la ruta sobre MapPlaceholder, con los estilos de capa
// de `mapStyle` (los mismos que usará Mapbox). No representa la geometría real.

const W = 360;
const H = 240;
const BOARD = { x: 100, y: 200 };
const ALIGHT = { x: 260, y: 110 };
const USER = { x: 140, y: 200 };
const DEST = { x: 300, y: 90 };
const RIDE = `${BOARD.x},${BOARD.y} ${BOARD.x},${ALIGHT.y} ${ALIGHT.x},${ALIGHT.y}`;

type Props = {
  /** Paraderos del tramo en combi, incluyendo subida y bajada. */
  stopCount: number;
};

export function RouteOverlayPlaceholder({ stopCount }: Props) {
  // Paraderos intermedios repartidos en el tramo horizontal.
  const middle = Math.max(stopCount - 2, 0);
  const mids = Array.from({ length: middle }, (_, i) => ({
    x: BOARD.x + ((ALIGHT.x - BOARD.x) * (i + 1)) / (middle + 1),
    y: ALIGHT.y,
  }));
  const dash = mapStyle.walk.dash.map((d) => d * mapStyle.walk.width).join(' ');

  return (
    <View style={styles.wrap} aria-hidden pointerEvents="none">
      <Svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`}>
        {/* A pie: punteado */}
        <Path
          d={`M${USER.x} ${USER.y} H${BOARD.x}`}
          stroke={mapStyle.walk.color}
          strokeWidth={mapStyle.walk.width}
          strokeDasharray={dash}
          strokeLinecap="round"
        />
        <Path
          d={`M${ALIGHT.x} ${ALIGHT.y} L${DEST.x} ${DEST.y + 14}`}
          stroke={mapStyle.walk.color}
          strokeWidth={mapStyle.walk.width}
          strokeDasharray={dash}
          strokeLinecap="round"
        />
        {/* En combi: borde blanco + línea turquesa */}
        <Polyline
          points={RIDE}
          fill="none"
          stroke={mapStyle.rideLine.casingColor}
          strokeWidth={mapStyle.rideLine.casingWidth}
          strokeLinejoin="round"
        />
        <Polyline
          points={RIDE}
          fill="none"
          stroke={mapStyle.rideLine.color}
          strokeWidth={mapStyle.rideLine.width}
          strokeLinejoin="round"
        />
        {/* Paraderos intermedios (pequeños) */}
        {mids.map((p, i) => (
          <Circle key={i} cx={p.x} cy={p.y} r={5} fill={colors.surface} stroke={colors.navy900} strokeWidth={2.5} />
        ))}
        {/* Subida y bajada (grandes) */}
        {[BOARD, ALIGHT].map((p, i) => (
          <Circle key={i} cx={p.x} cy={p.y} r={8} fill={colors.surface} stroke={colors.navy900} strokeWidth={4} />
        ))}
        {/* Destino: pin turquesa */}
        <Path
          d={`M${DEST.x} ${DEST.y + 16} c-9 -10 -14 -17 -14 -24 a14 14 0 0 1 28 0 c0 7 -5 14 -14 24z`}
          fill={colors.teal400}
          stroke={colors.navy900}
          strokeWidth={2}
        />
        <Circle cx={DEST.x} cy={DEST.y - 8} r={4.5} fill={colors.navy900} />
        {/* Usuario */}
        <Circle cx={USER.x} cy={USER.y} r={14} fill={mapStyle.userDot.halo} />
        <Circle cx={USER.x} cy={USER.y} r={8} fill={mapStyle.userDot.color} stroke={mapStyle.userDot.ring} strokeWidth={3} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, top: 70 },
});
