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
};
