import type { Coord } from '../../src/geo.ts';
import type { Line, Network, Stop } from '../../src/types.ts';

/*
 * Red de juguete cerca de la Plaza de Armas de Puno (≈ 640 m entre paraderos):
 *
 *                 B4
 *                 B3
 *   A0 — A1 — A2 — A3 — A4      línea A: oeste → este (solo ida)
 *                 B1            línea B: sur → norte, comparte el paradero A2
 *                 B0
 */
export const LAT = -15.84;
export const LNG0 = -70.04;
export const STEP = 0.006;

const a = (i: number): Stop => ({ id: `A${i}`, name: `Jr. A ${i}`, coord: [LNG0 + i * STEP, LAT] });
const b = (i: number): Stop => ({ id: `B${i}`, name: `Av. B ${i}`, coord: [LNG0 + 2 * STEP, LAT + (i - 2) * STEP] });

export const stops: Stop[] = [a(0), a(1), a(2), a(3), a(4), b(0), b(1), b(3), b(4)];

export const lineA: Line = {
  id: 'A:ida',
  code: 'A',
  sign: 'OESTE – ESTE',
  vehicle: 'combi',
  fare: 1,
  stopIds: ['A0', 'A1', 'A2', 'A3', 'A4'],
};

export const lineB: Line = {
  id: 'B:ida',
  code: 'B',
  sign: 'SUR – NORTE',
  vehicle: 'micro',
  fare: 1.5,
  stopIds: ['B0', 'B1', 'A2', 'B3', 'B4'],
};

export const lineAReturn: Line = {
  ...lineA,
  id: 'A:vuelta',
  sign: 'ESTE – OESTE',
  stopIds: [...lineA.stopIds].reverse(),
};

export const toyNetwork: Network = { stops, lines: [lineA, lineB] };

/** Desplaza una coordenada unos metros hacia el norte (para no partir justo del paradero). */
export function offsetNorth(c: Coord, meters: number): Coord {
  return [c[0], c[1] + meters / 110_574];
}

export function coordOf(id: string): Coord {
  const s = stops.find((x) => x.id === id);
  if (!s) throw new Error(`Paradero ${id} no existe en la red de juguete`);
  return s.coord;
}
