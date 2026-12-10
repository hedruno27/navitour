import type { Coord } from './geo.ts';

/** Igual que el enum vehicle_type de PostGIS. */
export type Vehicle = 'combi' | 'micro' | 'camioneta_rural' | 'bus';

/** Paradero físico (route_stops / stops en PostGIS). */
export type Stop = {
  id: string;
  name: string;
  coord: Coord;
};

/**
 * Un SENTIDO de una ruta autorizada (ida o vuelta). Una ruta de ida y vuelta
 * entra como dos líneas, p. ej. `RTU-06A:ida` y `RTU-06A:vuelta`.
 */
export type Line = {
  id: string;
  /** Código visible: «RTU-06A» o el número pintado en la combi. */
  code: string;
  /** Letrero del parabrisas: «MUELLE – SALCEDO». */
  sign?: string;
  vehicle: Vehicle;
  /** Tarifa en soles (adulto); `null` si aún no está confirmada. */
  fare: number | null;
  /** `false` = recorrido DE PRUEBA (trazado sin verificar en campo). Si falta, se asume de prueba. */
  verified?: boolean;
  /** Minutos entre combis; la espera esperada es la mitad. */
  headwayMinutes?: number;
  /** Paraderos en orden de recorrido (al menos 2). */
  stopIds: readonly string[];
  /** Minutos entre paraderos consecutivos (longitud = stopIds.length − 1). Si falta, se estima por distancia. */
  segmentMinutes?: readonly number[];
};

export type Network = {
  stops: readonly Stop[];
  lines: readonly Line[];
};
