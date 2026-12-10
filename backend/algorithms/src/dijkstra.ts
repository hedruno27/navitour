import { bestFirstSearch, type SearchProblem, type SearchResult } from './search.ts';

/** Dijkstra clásico: explora por costo acumulado, sin heurística. */
export function dijkstra<E>(problem: SearchProblem<E>, source: number, target: number): SearchResult<E> | null {
  return bestFirstSearch(problem, source, target, () => 0);
}
