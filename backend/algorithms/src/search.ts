import { MinHeap } from './heap.ts';

/** Problema de camino mínimo genérico: el grafo se recorre por callback (admite nodos virtuales). */
export type SearchProblem<E> = {
  nodeCount: number;
  forEachNeighbor(node: number, visit: (to: number, cost: number, edge: E) => void): void;
};

export type SearchResult<E> = {
  cost: number;
  /** Nodos desde el origen hasta el destino, ambos incluidos. */
  nodes: number[];
  /** `edges[i]` une `nodes[i]` con `nodes[i + 1]`. */
  edges: E[];
  /** Nodos cerrados durante la búsqueda (mide el trabajo hecho). */
  settled: number;
};

/**
 * Búsqueda del mejor primero. Con heurística 0 es Dijkstra; con una heurística
 * consistente es A*. Los costos deben ser ≥ 0.
 */
export function bestFirstSearch<E>(
  problem: SearchProblem<E>,
  source: number,
  target: number,
  heuristic: (node: number) => number,
): SearchResult<E> | null {
  const n = problem.nodeCount;
  if (source < 0 || source >= n || target < 0 || target >= n) throw new RangeError('Nodo fuera de rango');

  const g = new Float64Array(n).fill(Number.POSITIVE_INFINITY);
  const prev = new Int32Array(n).fill(-1);
  const prevEdge: (E | undefined)[] = new Array(n);
  const closed = new Uint8Array(n);
  const heap = new MinHeap();
  let settled = 0;

  g[source] = 0;
  heap.push(source, heuristic(source));

  let current = 0;
  const relax = (to: number, cost: number, edge: E): void => {
    if (!(cost >= 0)) throw new Error(`Costo inválido (${cost}) en la arista ${current} → ${to}`);
    if (closed[to]) return;
    const alt = g[current]! + cost;
    if (alt < g[to]!) {
      g[to] = alt;
      prev[to] = current;
      prevEdge[to] = edge;
      heap.push(to, alt + heuristic(to));
    }
  };

  while (heap.size > 0) {
    current = heap.pop();
    if (closed[current]) continue; // entrada obsoleta
    closed[current] = 1;
    settled++;
    if (current === target) break;
    problem.forEachNeighbor(current, relax);
  }

  if (!closed[target]) return null;

  const nodes: number[] = [];
  const edges: E[] = [];
  for (let v = target; v !== source; v = prev[v]!) {
    nodes.push(v);
    edges.push(prevEdge[v]!);
  }
  nodes.push(source);
  nodes.reverse();
  edges.reverse();
  return { cost: g[target]!, nodes, edges, settled };
}
