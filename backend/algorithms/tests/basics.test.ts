import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { dijkstra } from '../src/dijkstra.ts';
import { haversineMeters } from '../src/geo.ts';
import { MinHeap } from '../src/heap.ts';
import type { SearchProblem } from '../src/search.ts';
import { GridIndex } from '../src/spatial-index.ts';
import { mulberry32, randomPoint, syntheticCity } from './fixtures/synthetic.ts';

describe('haversineMeters', () => {
  it('mide ~111 m por milésima de grado de latitud', () => {
    const d = haversineMeters([-70.02, -15.84], [-70.02, -15.841]);
    assert.ok(Math.abs(d - 111.2) < 0.5, `${d}`);
  });

  it('es simétrica y vale 0 en el mismo punto', () => {
    const p = [-70.02, -15.84] as const;
    const q = [-70.01, -15.83] as const;
    assert.equal(haversineMeters(p, p), 0);
    assert.equal(haversineMeters(p, q), haversineMeters(q, p));
  });
});

describe('MinHeap', () => {
  it('saca los nodos en orden de prioridad', () => {
    const rand = mulberry32(1);
    const heap = new MinHeap();
    const prios = Array.from({ length: 500 }, () => rand());
    prios.forEach((p, i) => heap.push(i, p));
    const out: number[] = [];
    while (heap.size > 0) out.push(prios[heap.pop()]!);
    assert.deepEqual(out, [...prios].sort((a, b) => a - b));
  });

  it('lanza si está vacío', () => {
    assert.throws(() => new MinHeap().pop());
  });
});

describe('GridIndex', () => {
  it('encuentra exactamente los mismos puntos que una búsqueda lineal', () => {
    const city = syntheticCity({ routes: 0 });
    const coords = city.stops.map((s) => s.coord);
    const index = new GridIndex(coords, 250);
    const rand = mulberry32(3);
    for (let q = 0; q < 50; q++) {
      const center = randomPoint(city.bounds, rand);
      const radius = 100 + rand() * 900;
      const got = index.within(center, radius).map((n) => n.index).sort((a, b) => a - b);
      const want = coords
        .map((c, i) => [i, haversineMeters(center, c)] as const)
        .filter(([, d]) => d <= radius)
        .map(([i]) => i);
      assert.deepEqual(got, want);
    }
  });
});

describe('dijkstra (grafo genérico)', () => {
  // 0 →(4) 1 →(1) 3 ; 0 →(1) 2 →(1) 1 ; 4 aislado
  const adj: [number, number][][] = [[[1, 4], [2, 1]], [[3, 1]], [[1, 1]], [], []];
  const problem: SearchProblem<string> = {
    nodeCount: 5,
    forEachNeighbor(node, visit) {
      for (const [to, cost] of adj[node]!) visit(to, cost, `${node}->${to}`);
    },
  };

  it('encuentra el camino más barato aunque tenga más aristas', () => {
    const r = dijkstra(problem, 0, 3);
    assert.ok(r);
    assert.equal(r.cost, 3);
    assert.deepEqual(r.nodes, [0, 2, 1, 3]);
    assert.deepEqual(r.edges, ['0->2', '2->1', '1->3']);
  });

  it('devuelve null si el destino es inalcanzable', () => {
    assert.equal(dijkstra(problem, 0, 4), null);
  });

  it('el camino de un nodo a sí mismo cuesta 0', () => {
    assert.deepEqual(dijkstra(problem, 2, 2)?.nodes, [2]);
  });

  it('rechaza costos negativos', () => {
    const bad: SearchProblem<null> = { nodeCount: 2, forEachNeighbor: (n, visit) => n === 0 && visit(1, -1, null) };
    assert.throws(() => dijkstra(bad, 0, 1), /Costo inválido/);
  });
});
