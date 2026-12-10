/**
 * Verifica la meta del PRD: cálculo de ruta óptima < 2 s.
 * Usa una ciudad sintética MÁS GRANDE que Puno (120 sentidos de ruta frente a ~94
 * de las 47 rutas autorizadas) para tener margen.
 *
 *   npm run benchmark                # 1000 consultas
 *   npm run benchmark -- 5000        # otra cantidad
 */
import { performance } from 'node:perf_hooks';

import { buildGraph } from '../src/graph.ts';
import { type Algorithm, planJourney } from '../src/planner.ts';
import { mulberry32, randomPoint, syntheticCity } from '../tests/fixtures/synthetic.ts';

const TARGET_MS = 2000;
const queries = Number(process.argv[2] ?? 1000);

const city = syntheticCity({ cols: 60, rows: 50, routes: 60, stopsPerRoute: 50, seed: 2026 });
let t = performance.now();
const graph = buildGraph(city);
const buildMs = performance.now() - t;

const edgeCount = graph.edges.reduce((s, e) => s + e.length, 0);
console.log(
  `Red: ${city.stops.length} paraderos, ${city.lines.length} sentidos de ruta, ` +
    `${graph.nodeCount} nodos, ${edgeCount} aristas — construida en ${buildMs.toFixed(1)} ms\n`,
);

const rand = mulberry32(42);
const pairs = Array.from({ length: queries }, () => [randomPoint(city.bounds, rand), randomPoint(city.bounds, rand)] as const);

const pct = (sorted: number[], p: number) => sorted[Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length))]!;

let worst = 0;
for (const algorithm of ['astar', 'dijkstra'] as Algorithm[]) {
  const times: number[] = [];
  let found = 0;
  let settled = 0;
  for (const [from, to] of pairs) {
    t = performance.now();
    const j = planJourney(graph, from, to, { algorithm });
    times.push(performance.now() - t);
    if (j) {
      found++;
      settled += j.settledNodes;
    }
  }
  times.sort((a, b) => a - b);
  worst = Math.max(worst, times.at(-1)!);
  console.log(
    `${algorithm.padEnd(8)} p50 ${pct(times, 50).toFixed(2)} ms · p95 ${pct(times, 95).toFixed(2)} ms · ` +
      `máx ${times.at(-1)!.toFixed(2)} ms · con ruta ${found}/${queries} · nodos cerrados prom. ${Math.round(settled / Math.max(found, 1))}`,
  );
}

const ok = worst < TARGET_MS;
console.log(`\nMeta PRD (< ${TARGET_MS} ms por consulta): ${ok ? '✔ cumple' : '✘ NO cumple'} — peor caso ${worst.toFixed(2)} ms`);
process.exitCode = ok ? 0 : 1;
