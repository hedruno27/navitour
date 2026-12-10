/**
 * Prueba el algoritmo con la red REAL exportada de PostGIS:
 *
 *   npm run db:network                       # (raíz) exporta .cache/puno-network.json
 *   npm run benchmark:real                   # 1000 consultas aleatorias dentro de la ciudad
 */
import { readFileSync } from 'node:fs';
import { performance } from 'node:perf_hooks';

import { networkFromDatabase } from '../src/from-database.ts';
import type { Coord } from '../src/geo.ts';
import { buildGraph } from '../src/graph.ts';
import { planJourney } from '../src/planner.ts';
import { mulberry32 } from '../tests/fixtures/synthetic.ts';

const file = process.argv[2] ?? '.cache/puno-network.json';
const queries = Number(process.argv[3] ?? 1000);
const TARGET_MS = 2000;

const network = networkFromDatabase(JSON.parse(readFileSync(file, 'utf8')));
let t = performance.now();
const graph = buildGraph(network);
console.log(
  `Red ${network.city}: ${network.stops.length} paraderos, ${network.lines.length} sentidos de ruta, ` +
    `${graph.nodeCount} nodos — construida en ${(performance.now() - t).toFixed(1)} ms`,
);

// Consultas entre paraderos al azar (desplazados hasta ~300 m), para que caigan en zonas con calles.
const rand = mulberry32(7);
const jitter = (c: Coord): Coord => [c[0] + (rand() - 0.5) * 0.006, c[1] + (rand() - 0.5) * 0.006];
const pick = () => network.stops[Math.floor(rand() * network.stops.length)]!.coord;

const times: number[] = [];
let found = 0;
let transfers = 0;
let minutes = 0;
for (let q = 0; q < queries; q++) {
  const from = jitter(pick());
  const to = jitter(pick());
  t = performance.now();
  const j = planJourney(graph, from, to);
  times.push(performance.now() - t);
  if (j) {
    found++;
    transfers += j.transfers;
    minutes += j.totalMinutes;
  }
}
times.sort((a, b) => a - b);
const p = (x: number) => times[Math.min(times.length - 1, Math.floor(x * times.length))]!.toFixed(2);
console.log(
  `A*: p50 ${p(0.5)} ms · p95 ${p(0.95)} ms · máx ${times.at(-1)!.toFixed(2)} ms · con ruta ${found}/${queries} · ` +
    `transbordos prom. ${(transfers / Math.max(found, 1)).toFixed(2)} · viaje prom. ${(minutes / Math.max(found, 1)).toFixed(0)} min`,
);

// Ejemplo legible: Plaza de Armas de Puno → Ciudad Universitaria (UNA Puno).
const plaza: Coord = [-70.0287, -15.8406];
const una: Coord = [-70.0165, -15.8237];
const j = planJourney(graph, plaza, una);
const stopName = new Map(network.stops.map((st) => [st.id, st.name]));
console.log('\nEjemplo: Plaza de Armas → Ciudad Universitaria');
if (!j) console.log('  sin ruta');
else {
  for (const leg of j.legs) {
    if (leg.kind === 'walk') console.log(`  🚶 caminar ${Math.round(leg.meters)} m (${leg.minutes.toFixed(1)} min)`);
    else
      console.log(
        `  🚐 ${leg.lineId}: sube en «${stopName.get(leg.boardStopId)}», baja en «${stopName.get(leg.alightStopId)}» · ${leg.stopIds.length - 1} paraderos · ` +
          `espera ${leg.waitMinutes.toFixed(1)} + viaje ${leg.rideMinutes.toFixed(1)} min · S/ ${leg.fare?.toFixed(2) ?? '¿?'}`,
      );
  }
  console.log(`  Total ${j.totalMinutes.toFixed(0)} min · S/ ${j.totalFare?.toFixed(2) ?? '¿?'} · ${j.transfers} transbordo(s)`);
}

const worst = times.at(-1)!;
console.log(`\nMeta PRD (< ${TARGET_MS} ms): ${worst < TARGET_MS ? '✔ cumple' : '✘ NO cumple'} — peor caso ${worst.toFixed(2)} ms`);
process.exitCode = worst < TARGET_MS ? 0 : 1;
