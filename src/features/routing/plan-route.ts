import {
  buildGraph,
  haversineMeters,
  type Journey,
  networkFromDatabase,
  planJourney,
  type RideLeg,
  type TransitGraph,
} from '@navitour/algorithms';

import { getLine, getLinePaths, lineNumber, lineVehicle } from '@/features/lines/use-lines';
import type { Coord } from '@/types/geo';
import type { Place } from '@/types/place';
import type { Route, Vehicle } from '@/types/route';

// PROVISIONAL: copia de la red de PostGIS (`npm run db:network:app`). El algoritmo corre en el
// celular, sin internet; cuando exista la API, el cálculo puede pasar al servidor sin cambiar las pantallas.
import networkData from './data/puno-network.json';
import { MOCK_ORIGIN } from './mock-geometry';

/** Centro de Puno: si el GPS está a más de PUNO_RADIUS_M, el viaje sale del Parque Pino (ejemplo). */
const PUNO_CENTER: Coord = [-70.0287, -15.8406];
const PUNO_RADIUS_M = 15_000;
/** Destinos a menos de esto (en línea recta) se sugieren a pie. */
const MAX_DIRECT_WALK_M = 600;

export const FALLBACK_ORIGIN: Coord = MOCK_ORIGIN;

let graph: TransitGraph | null = null;
let stops: Map<string, { name: string; coord: Coord }> | null = null;

function getGraph(): TransitGraph {
  if (!graph) {
    const network = networkFromDatabase(networkData);
    graph = buildGraph(network);
    stops = new Map(network.stops.map((s) => [s.id, { name: s.name, coord: [s.coord[0], s.coord[1]] as Coord }]));
  }
  return graph;
}

export function isInPuno(c: Coord): boolean {
  return haversineMeters(c, PUNO_CENTER) <= PUNO_RADIUS_M;
}

/** «Paradero Cementerio / Alto Puno» → «Cementerio / Alto Puno» (la pantalla ya dice «paradero»). */
function stopLabel(id: string): string {
  return (stops?.get(id)?.name ?? id).replace(/^Paradero\s+/i, '');
}

function stopCoord(id: string): Coord {
  return stops?.get(id)?.coord ?? PUNO_CENTER;
}

/** Tramo del recorrido real entre dos paraderos (para dibujarlo por las calles). */
function rideShape(leg: RideLeg): Coord[] {
  const board = stopCoord(leg.boardStopId);
  const alight = stopCoord(leg.alightStopId);
  const direction = leg.lineId.endsWith(':vuelta') ? 'vuelta' : 'ida';
  const path = getLinePaths(leg.lineCode)?.directions[direction]?.path;
  if (!path || path.length < 2) return leg.stopIds.map(stopCoord);

  const nearest = (c: Coord, from: number) => {
    let best = from;
    let bestD = Infinity;
    for (let i = from; i < path.length; i++) {
      const d = haversineMeters(c, path[i]!);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    }
    return best;
  };
  const i = nearest(board, 0);
  const j = nearest(alight, i);
  return [board, ...path.slice(i, j + 1), alight];
}

function lineInfo(leg: RideLeg): { line: string; lineCode: string; vehicle: Vehicle; sign: string } {
  const catalog = getLine(leg.lineCode);
  return {
    line: lineNumber(leg.lineCode),
    lineCode: leg.lineCode,
    vehicle: catalog ? lineVehicle(catalog) : 'combi',
    sign: catalog ? `${catalog.origin} – ${catalog.destination}`.toUpperCase() : leg.lineCode,
  };
}

function toRoute(place: Place, origin: Coord, journey: Journey, originIsFallback: boolean): Route {
  const destination = place.coordinate;
  const rides = journey.legs.filter((l): l is RideLeg => l.kind === 'ride');
  const firstWalk = journey.legs[0]?.kind === 'walk' ? journey.legs[0].minutes : 0;
  const base = {
    placeId: place.id,
    destination: place.name,
    destinationCoord: destination,
    walkMinutes: Math.max(1, Math.round(firstWalk)),
    totalMinutes: Math.max(1, Math.round(journey.totalMinutes)),
    fare: journey.totalFare ?? 0,
    originIsFallback,
  };

  if (rides.length === 0) {
    return {
      ...base,
      walkOnly: true,
      line: '',
      lineCode: '',
      vehicle: 'combi',
      sign: '',
      stopCount: 1,
      boardStop: '',
      alightStop: '',
      isTest: false,
      geometry: { walkToBoard: [origin, destination], ride: [destination, destination], walkToDestination: [], stops: [] },
    };
  }

  const first = rides[0]!;
  const last = rides[rides.length - 1]!;
  const second = rides[1];
  const info = lineInfo(first);
  const rideCoords = rides.flatMap(rideShape);
  const stopCoords = rides.flatMap((r, k) => (k === 0 ? r.stopIds : r.stopIds.slice(1)).map(stopCoord));

  return {
    ...base,
    ...info,
    stopCount: rides.reduce((n, r) => n + r.stopIds.length - 1, 0) + 1,
    boardStop: stopLabel(first.boardStopId),
    alightStop: stopLabel(last.alightStopId),
    isTest: !journey.verified,
    transfer: second
      ? { ...lineInfo(second), boardStop: stopLabel(second.boardStopId), fare: second.fare }
      : undefined,
    geometry: {
      walkToBoard: [origin, stopCoord(first.boardStopId)],
      ride: rideCoords,
      walkToDestination: [stopCoord(last.alightStopId), destination],
      stops: stopCoords,
    },
  };
}

/**
 * Calcula la mejor ruta en combi (A*) hasta un lugar desde `origin`.
 * Si `origin` no está en Puno (o no hay GPS), sale del Parque Pino y lo marca en la ruta.
 */
export function planRouteToPlace(place: Place, origin: Coord | null): Route | null {
  const useFallback = !origin || !isInPuno(origin);
  const from = useFallback ? FALLBACK_ORIGIN : origin;
  const journey = planJourney(getGraph(), from, place.coordinate, { maxDirectWalkMeters: MAX_DIRECT_WALK_M });
  return journey ? toRoute(place, from, journey, useFallback) : null;
}
