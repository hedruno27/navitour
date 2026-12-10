import { bestFirstSearch, type SearchProblem, type SearchResult } from './search.ts';

/**
 * A*: Dijkstra guiado por `heuristic(node)`, una cota inferior del costo restante.
 * Para que el resultado sea óptimo la heurística debe ser consistente
 * (h(u) ≤ costo(u, v) + h(v)); la del planificador lo es por construcción.
 */
export function astar<E>(
  problem: SearchProblem<E>,
  source: number,
  target: number,
  heuristic: (node: number) => number,
): SearchResult<E> | null {
  return bestFirstSearch(problem, source, target, heuristic);
}
