import type { Coord } from '../../src/geo.ts';
import type { Line, Network, Stop } from '../../src/types.ts';

/** PRNG determinista (mulberry32): mismas redes y consultas en cada corrida. */
export function mulberry32(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export type SyntheticOptions = {
  cols: number;
  rows: number;
  spacingMeters: number;
  /** Rutas (cada una genera ida y vuelta). */
  routes: number;
  stopsPerRoute: number;
  seed: number;
};

const PUNO: Coord = [-70.0199, -15.8402];
const DIRS: readonly (readonly [number, number])[] = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];

export type SyntheticCity = Network & {
  /** Esquinas suroeste y noreste, para sortear consultas dentro de la ciudad. */
  bounds: [Coord, Coord];
};

/**
 * Ciudad en cuadrícula con rutas que avanzan por las calles como un paseo
 * aleatorio con inercia (sin repetir esquinas), en ambos sentidos.
 */
export function syntheticCity(partial: Partial<SyntheticOptions> = {}): SyntheticCity {
  const o: SyntheticOptions = { cols: 50, rows: 40, spacingMeters: 150, routes: 60, stopsPerRoute: 40, seed: 7, ...partial };
  const rand = mulberry32(o.seed);
  const dLat = o.spacingMeters / 110_574;
  const dLng = o.spacingMeters / (111_320 * Math.cos((PUNO[1] * Math.PI) / 180));
  const lng0 = PUNO[0] - (o.cols / 2) * dLng;
  const lat0 = PUNO[1] - (o.rows / 2) * dLat;

  const stops: Stop[] = [];
  const idAt = (x: number, y: number) => `S${x}_${y}`;
  for (let x = 0; x < o.cols; x++) {
    for (let y = 0; y < o.rows; y++) {
      stops.push({ id: idAt(x, y), name: `Esquina ${x}-${y}`, coord: [lng0 + x * dLng, lat0 + y * dLat] });
    }
  }

  const lines: Line[] = [];
  for (let r = 0; r < o.routes; r++) {
    let x = Math.floor(rand() * o.cols);
    let y = Math.floor(rand() * o.rows);
    let dir = DIRS[Math.floor(rand() * 4)]!;
    const seen = new Set([idAt(x, y)]);
    const path = [idAt(x, y)];
    while (path.length < o.stopsPerRoute) {
      const options = DIRS.filter(([dx, dy]) => {
        const nx = x + dx;
        const ny = y + dy;
        return nx >= 0 && ny >= 0 && nx < o.cols && ny < o.rows && !seen.has(idAt(nx, ny));
      });
      if (options.length === 0) break;
      const keep = options.includes(dir) && rand() < 0.75;
      dir = keep ? dir : options[Math.floor(rand() * options.length)]!;
      x += dir[0];
      y += dir[1];
      seen.add(idAt(x, y));
      path.push(idAt(x, y));
    }
    if (path.length < 2) continue;
    const fare = rand() < 0.7 ? 1 : 1.5;
    const base = { code: `R${r + 1}`, vehicle: 'combi' as const, fare, headwayMinutes: 6 + Math.floor(rand() * 10) };
    lines.push({ ...base, id: `R${r + 1}:ida`, stopIds: path });
    lines.push({ ...base, id: `R${r + 1}:vuelta`, stopIds: [...path].reverse() });
  }

  return {
    stops,
    lines,
    bounds: [
      [lng0, lat0],
      [lng0 + (o.cols - 1) * dLng, lat0 + (o.rows - 1) * dLat],
    ],
  };
}

export function randomPoint(bounds: [Coord, Coord], rand: () => number): Coord {
  const [[w, s], [e, n]] = bounds;
  return [w + rand() * (e - w), s + rand() * (n - s)];
}
