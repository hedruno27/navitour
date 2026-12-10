import type { Coord, RouteGeometry } from './geo';
import type { Localized } from './place';

export type Vehicle = 'combi' | 'micro';

/** Ruta de transporte desde la ubicación actual hasta un lugar: un tramo a pie + un tramo en combi. */
export type Route = {
  /** Lugar de destino (id de Place). */
  placeId: string;
  destination: Localized;
  /** Número de línea, como aparece en la combi: «15». */
  line: string;
  vehicle: Vehicle;
  /** Texto del letrero del parabrisas: «MUELLE – SALCEDO». */
  sign: string;
  /** Tarifa en soles. */
  fare: number;
  /** Minutos caminando hasta el paradero de subida. */
  walkMinutes: number;
  /** Tiempo total puerta a puerta, en minutos. */
  totalMinutes: number;
  /** Paraderos del tramo en combi, incluyendo subida y bajada. */
  stopCount: number;
  boardStop: string;
  alightStop: string;
  destinationCoord: Coord;
  geometry: RouteGeometry;
  /** Código oficial de la línea: «RTU-01» (`line` es lo que va en la insignia: «01»). */
  lineCode?: string;
  /** El recorrido de alguna combi del viaje es de prueba (sin verificar en campo). */
  isTest?: boolean;
  /** Segunda combi, si hay que transbordar. */
  transfer?: { line: string; lineCode: string; vehicle: Vehicle; boardStop: string; fare: number | null };
  /** El destino está cerca: mejor ir a pie, sin combi. */
  walkOnly?: boolean;
  /** No había GPS en Puno: el viaje sale de un punto de ejemplo (Parque Pino). */
  originIsFallback?: boolean;
};
