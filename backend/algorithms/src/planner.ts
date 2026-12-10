import { astar } from './astar.ts';
import { dijkstra } from './dijkstra.ts';
import { type Coord, haversineMeters, isValidCoord } from './geo.ts';
import { type Edge, type TransitGraph, walkEdge } from './graph.ts';
import type { SearchProblem, SearchResult } from './search.ts';
import type { Vehicle } from './types.ts';

export type Algorithm = 'astar' | 'dijkstra';

export type PlanOptions = {
  algorithm: Algorithm;
  /** Distancia máxima en línea recta para caminar al primer paradero o desde el último. */
  maxAccessWalkMeters: number;
  /** Distancia máxima en línea recta para ofrecer «ir a pie» sin combi. */
  maxDirectWalkMeters: number;
};

export const DEFAULT_PLAN_OPTIONS: Readonly<PlanOptions> = {
  algorithm: 'astar',
  maxAccessWalkMeters: 800,
  maxDirectWalkMeters: 1500,
};

export type WalkLeg = {
  kind: 'walk';
  from: Coord;
  to: Coord;
  /** Paradero de partida, si el tramo empieza en uno. */
  fromStopId?: string;
  /** Paradero de llegada, si el tramo termina en uno. */
  toStopId?: string;
  meters: number;
  minutes: number;
};

export type RideLeg = {
  kind: 'ride';
  lineId: string;
  lineCode: string;
  sign?: string;
  vehicle: Vehicle;
  fare: number | null;
  /** `false` si el recorrido de esta combi es de prueba (sin verificar en campo). */
  verified: boolean;
  boardStopId: string;
  alightStopId: string;
  /** Paraderos recorridos, incluidos los de subida y bajada. */
  stopIds: string[];
  waitMinutes: number;
  rideMinutes: number;
  meters: number;
};

export type Leg = WalkLeg | RideLeg;

export type Journey = {
  legs: Leg[];
  /** Puerta a puerta: caminatas + esperas + viaje. */
  totalMinutes: number;
  /** Suma de tarifas; `null` si alguna combi del viaje no tiene tarifa confirmada. */
  totalFare: number | null;
  walkMeters: number;
  transfers: number;
  /** `true` solo si todas las combis del viaje tienen recorrido verificado. */
  verified: boolean;
  /** Costo generalizado minimizado (incluye penalizaciones). */
  cost: number;
  algorithm: Algorithm;
  /** Nodos cerrados por la búsqueda. */
  settledNodes: number;
};

/**
 * Calcula el mejor viaje entre dos coordenadas: caminar → combi(s) → caminar,
 * o solo caminar si el destino está cerca. Devuelve `null` si no hay forma de llegar.
 */
export function planJourney(
  graph: TransitGraph,
  from: Coord,
  to: Coord,
  options: Partial<PlanOptions> = {},
): Journey | null {
  const opts: PlanOptions = { ...DEFAULT_PLAN_OPTIONS, ...options };
  if (!isValidCoord(from) || !isValidCoord(to)) throw new Error('Coordenada de origen o destino inválida');

  const origin = graph.nodeCount;
  const destination = origin + 1;
  const walkOptions = graph.options;

  const access = graph.stopIndex
    .within(from, opts.maxAccessWalkMeters)
    .map((near) => walkEdge(near.index, near.meters, walkOptions));
  const egress = new Map<number, Edge>();
  for (const near of graph.stopIndex.within(to, opts.maxAccessWalkMeters)) {
    egress.set(near.index, walkEdge(destination, near.meters, walkOptions));
  }
  const directMeters = haversineMeters(from, to);
  const direct = directMeters <= opts.maxDirectWalkMeters ? walkEdge(destination, directMeters, walkOptions) : null;

  const problem: SearchProblem<Edge> = {
    nodeCount: graph.nodeCount + 2,
    forEachNeighbor(node, visit) {
      if (node === origin) {
        for (const e of access) visit(e.to, e.cost, e);
        if (direct) visit(direct.to, direct.cost, direct);
        return;
      }
      if (node === destination) return;
      for (const e of graph.edges[node]!) visit(e.to, e.cost, e);
      if (node < graph.stopCount) {
        const e = egress.get(node);
        if (e) visit(e.to, e.cost, e);
      }
    },
  };

  const coordOf = (node: number): Coord =>
    node === origin ? from : node === destination ? to : graph.stopCoords[graph.nodeStop[node]!]!;

  const result =
    opts.algorithm === 'astar'
      ? astar(problem, origin, destination, (node) => haversineMeters(coordOf(node), to) / graph.maxMetersPerMinute)
      : dijkstra(problem, origin, destination);

  return result ? toJourney(graph, result, coordOf, opts.algorithm) : null;
}

function toJourney(
  graph: TransitGraph,
  result: SearchResult<Edge>,
  coordOf: (node: number) => Coord,
  algorithm: Algorithm,
): Journey {
  const { stops, lines } = graph.network;
  const stopIdOf = (node: number): string | undefined =>
    node < graph.nodeCount ? stops[graph.nodeStop[node]!]!.id : undefined;

  const legs: Leg[] = [];
  result.edges.forEach((edge, i) => {
    const fromNode = result.nodes[i]!;
    const toNode = result.nodes[i + 1]!;
    const last = legs.at(-1);
    switch (edge.kind) {
      case 'walk': {
        if (last?.kind === 'walk') {
          last.to = coordOf(toNode);
          last.toStopId = stopIdOf(toNode);
          last.meters += edge.meters;
          last.minutes += edge.minutes;
        } else {
          legs.push({
            kind: 'walk',
            from: coordOf(fromNode),
            to: coordOf(toNode),
            fromStopId: stopIdOf(fromNode),
            toStopId: stopIdOf(toNode),
            meters: edge.meters,
            minutes: edge.minutes,
          });
        }
        break;
      }
      case 'board': {
        const line = lines[graph.nodeLine[toNode]!]!;
        const stopId = stopIdOf(toNode)!;
        legs.push({
          kind: 'ride',
          lineId: line.id,
          lineCode: line.code,
          sign: line.sign,
          vehicle: line.vehicle,
          fare: line.fare,
          verified: line.verified ?? false,
          boardStopId: stopId,
          alightStopId: stopId,
          stopIds: [stopId],
          waitMinutes: edge.minutes,
          rideMinutes: 0,
          meters: 0,
        });
        break;
      }
      case 'ride': {
        if (last?.kind !== 'ride') throw new Error('Camino inválido: viaje sin subida');
        const stopId = stopIdOf(toNode)!;
        last.stopIds.push(stopId);
        last.alightStopId = stopId;
        last.rideMinutes += edge.minutes;
        last.meters += edge.meters;
        break;
      }
      case 'alight':
        break;
    }
  });

  let totalMinutes = 0;
  let totalFare: number | null = 0;
  let walkMeters = 0;
  let rides = 0;
  let verified = true;
  for (const leg of legs) {
    if (leg.kind === 'walk') {
      totalMinutes += leg.minutes;
      walkMeters += leg.meters;
    } else {
      totalMinutes += leg.waitMinutes + leg.rideMinutes;
      totalFare = totalFare === null || leg.fare === null ? null : totalFare + leg.fare;
      rides++;
      verified &&= leg.verified;
    }
  }

  return {
    legs,
    totalMinutes,
    totalFare: totalFare === null ? null : Math.round(totalFare * 100) / 100,
    walkMeters,
    transfers: Math.max(0, rides - 1),
    verified,
    cost: result.cost,
    algorithm,
    settledNodes: result.settled,
  };
}
