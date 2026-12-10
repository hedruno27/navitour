import { type Coord, isValidCoord, kmhToMetersPerMinute } from './geo.ts';
import type { Line, Network, Stop, Vehicle } from './types.ts';

/** Forma del JSON que devuelve `SELECT transit_network('puno')` (migración 002). */
export type DatabaseNetwork = {
  city: string;
  stops: { id: string; name: string; coord: [number, number] }[];
  lines: {
    id: string;
    code: string;
    sign: string | null;
    vehicle: Vehicle;
    fare: number | null;
    headwayMinutes: number | null;
    speedKmh: number | null;
    verified?: boolean;
    stopIds: string[];
    /** Metros desde el inicio del recorrido, por paradero (puede faltar si no hay recorrido). */
    pathMeters: (number | null)[];
  }[];
};

const VEHICLES: readonly Vehicle[] = ['combi', 'micro', 'camioneta_rural', 'bus'];

function fail(msg: string): never {
  throw new Error(`Red inválida: ${msg}`);
}

/**
 * Minutos entre paraderos a partir de la distancia sobre el recorrido y la velocidad media de la ruta.
 * `undefined` si falta algún dato: el grafo los estima por distancia en línea recta.
 */
function segmentMinutes(pathMeters: (number | null)[], speedKmh: number | null): number[] | undefined {
  if (!speedKmh || speedKmh <= 0) return undefined;
  const mpm = kmhToMetersPerMinute(speedKmh);
  const out: number[] = [];
  for (let i = 1; i < pathMeters.length; i++) {
    const a = pathMeters[i - 1];
    const b = pathMeters[i];
    if (a === null || a === undefined || b === null || b === undefined || !(b > a)) return undefined;
    out.push((b - a) / mpm);
  }
  return out;
}

/** Convierte (y valida) la red exportada por PostGIS al formato del algoritmo. */
export function networkFromDatabase(input: unknown): Network & { city: string } {
  const data = input as DatabaseNetwork;
  if (!data || typeof data !== 'object' || !Array.isArray(data.stops) || !Array.isArray(data.lines)) {
    fail('se esperaba { city, stops: [], lines: [] }');
  }

  const stops: Stop[] = data.stops.map((s, i) => {
    const coord = (Array.isArray(s?.coord) ? [Number(s.coord[0]), Number(s.coord[1])] : [Number.NaN, Number.NaN]) as Coord;
    if (typeof s?.id !== 'string' || !isValidCoord(coord)) fail(`paradero ${i} sin id o coordenada`);
    return { id: s.id, name: String(s.name ?? s.id), coord };
  });

  const lines: Line[] = data.lines.map((l, i) => {
    if (typeof l?.id !== 'string' || !Array.isArray(l.stopIds)) fail(`línea ${i} sin id o paraderos`);
    if (!VEHICLES.includes(l.vehicle)) fail(`línea ${l.id}: vehículo desconocido «${l.vehicle}»`);
    const fare = l.fare === null || l.fare === undefined ? null : Number(l.fare);
    return {
      id: l.id,
      code: l.code,
      sign: l.sign ?? undefined,
      vehicle: l.vehicle,
      fare,
      headwayMinutes: l.headwayMinutes ?? undefined,
      verified: l.verified === true,
      stopIds: l.stopIds,
      segmentMinutes: Array.isArray(l.pathMeters) ? segmentMinutes(l.pathMeters, l.speedKmh) : undefined,
    };
  });

  return { city: String(data.city ?? ''), stops, lines };
}
