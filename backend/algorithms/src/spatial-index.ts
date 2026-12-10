import { type Coord, haversineMeters } from './geo.ts';

/** Metros por grado de latitud (aprox.). */
const METERS_PER_DEGREE = 111_320;
/** Margen para compensar la proyección plana frente a la distancia real. */
const PROJECTION_SLACK = 1.02;

export type Nearby = { index: number; meters: number };

/**
 * Índice de rejilla para encontrar puntos cercanos (paraderos a distancia caminable)
 * sin recorrer todos. Pensado para una ciudad: proyección equirectangular local.
 */
export class GridIndex {
  readonly #coords: readonly Coord[];
  readonly #cellMeters: number;
  readonly #cosRef: number;
  readonly #cells = new Map<string, number[]>();

  constructor(coords: readonly Coord[], cellMeters: number) {
    if (!(cellMeters > 0)) throw new Error('cellMeters debe ser > 0');
    this.#coords = coords;
    this.#cellMeters = cellMeters;
    const meanLat = coords.length ? coords.reduce((s, c) => s + c[1], 0) / coords.length : 0;
    this.#cosRef = Math.cos((meanLat * Math.PI) / 180);
    coords.forEach((c, i) => {
      const [cx, cy] = this.#cellOf(c);
      const key = `${cx}:${cy}`;
      const bucket = this.#cells.get(key);
      if (bucket) bucket.push(i);
      else this.#cells.set(key, [i]);
    });
  }

  #cellOf(c: Coord): [number, number] {
    const x = c[0] * this.#cosRef * METERS_PER_DEGREE;
    const y = c[1] * METERS_PER_DEGREE;
    return [Math.floor(x / this.#cellMeters), Math.floor(y / this.#cellMeters)];
  }

  /** Puntos a `radiusMeters` o menos (en línea recta) de `center`, sin orden garantizado. */
  within(center: Coord, radiusMeters: number): Nearby[] {
    const out: Nearby[] = [];
    if (!(radiusMeters >= 0)) return out;
    const [cx, cy] = this.#cellOf(center);
    const r = Math.ceil((radiusMeters * PROJECTION_SLACK) / this.#cellMeters);
    for (let dx = -r; dx <= r; dx++) {
      for (let dy = -r; dy <= r; dy++) {
        const bucket = this.#cells.get(`${cx + dx}:${cy + dy}`);
        if (!bucket) continue;
        for (const index of bucket) {
          const meters = haversineMeters(center, this.#coords[index]!);
          if (meters <= radiusMeters) out.push({ index, meters });
        }
      }
    }
    return out;
  }
}
