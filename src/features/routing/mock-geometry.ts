import type { Coord, RouteGeometry } from '@/types/geo';

// SOLO PARA DATOS DE EJEMPLO: arma una geometría plausible (en «L», como las calles en damero)
// entre un origen y un destino. La geometría real viene del servicio de rutas (PostGIS).

/** Origen de ejemplo cuando no hay GPS: cerca del Parque Pino, Puno. */
export const MOCK_ORIGIN: Coord = [-70.0281, -15.8431];

const lerp = (a: Coord, b: Coord, t: number): Coord => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

export function mockGeometry(origin: Coord, destination: Coord, stopCount: number): RouteGeometry {
  // Paradero de subida a ~150 m del origen; de bajada a ~120 m del destino.
  const board: Coord = [origin[0] - 0.0012, origin[1]];
  const alight: Coord = lerp(destination, board, 0.06);
  const corner: Coord = [board[0], alight[1]];
  const ride: Coord[] = [board, corner, alight];

  // Paraderos repartidos a lo largo del tramo (primero el vertical, luego el horizontal).
  const leg1 = Math.abs(corner[1] - board[1]);
  const leg2 = Math.abs(alight[0] - corner[0]);
  const total = leg1 + leg2 || 1;
  const stops: Coord[] = Array.from({ length: stopCount }, (_, i) => {
    const d = (total * i) / Math.max(stopCount - 1, 1);
    return d <= leg1 ? lerp(board, corner, leg1 ? d / leg1 : 0) : lerp(corner, alight, (d - leg1) / (leg2 || 1));
  });

  return { walkToBoard: [origin, board], ride, walkToDestination: [alight, destination], stops };
}
