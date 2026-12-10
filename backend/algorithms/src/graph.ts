import { type Coord, haversineMeters, isValidCoord, kmhToMetersPerMinute } from './geo.ts';
import { GridIndex } from './spatial-index.ts';
import type { Network } from './types.ts';

/** Parámetros del modelo de costo. Todos los tiempos en minutos. */
export type GraphOptions = {
  /** Velocidad a pie. Puno está a 3 800 m: se camina más lento que al nivel del mar. */
  walkSpeedKmh: number;
  /** Factor calle/línea recta al caminar. */
  walkDetour: number;
  /** Velocidad media de la combi, con paradas incluidas (si la línea no trae `segmentMinutes`). */
  rideSpeedKmh: number;
  /** Factor calle/línea recta entre paraderos consecutivos. */
  rideDetour: number;
  /** Frecuencia por defecto si la línea no trae `headwayMinutes`. */
  defaultHeadwayMinutes: number;
  /** Costo fijo por cada subida: desalienta transbordos (turista con equipaje). */
  boardingPenaltyMinutes: number;
  /** Cuántos minutos «vale» un sol al comparar rutas (0 = solo tiempo). */
  minutesPerSol: number;
  /** Distancia máxima en línea recta para caminar entre paraderos al transbordar. */
  transferRadiusMeters: number;
};

export const DEFAULT_GRAPH_OPTIONS: Readonly<GraphOptions> = {
  walkSpeedKmh: 4,
  walkDetour: 1.3,
  rideSpeedKmh: 18,
  rideDetour: 1.2,
  defaultHeadwayMinutes: 10,
  boardingPenaltyMinutes: 3,
  minutesPerSol: 0,
  transferRadiusMeters: 250,
};

export type EdgeKind = 'walk' | 'board' | 'ride' | 'alight';

export type Edge = {
  to: number;
  kind: EdgeKind;
  /** Tiempo real que se muestra al usuario. */
  minutes: number;
  /** Costo que minimiza la búsqueda (minutos + penalizaciones). Siempre ≥ minutes. */
  cost: number;
  /** Metros recorridos por calle (0 al subir/bajar). */
  meters: number;
};

/**
 * Grafo de transporte. Nodos:
 *  - `0 … stopCount-1`: paraderos físicos.
 *  - `stopCount … nodeCount-1`: «paradero dentro de una línea» (uno por cada aparición en `stopIds`).
 * Aristas: paradero → línea (subir), línea → línea siguiente (viajar),
 * línea → paradero (bajar) y paradero ↔ paradero cercano (caminar al transbordar).
 */
export type TransitGraph = {
  network: Network;
  options: Readonly<GraphOptions>;
  stopCount: number;
  nodeCount: number;
  /** Paradero físico de cada nodo. */
  nodeStop: Int32Array;
  /** Índice de línea de cada nodo, o -1 si es un paradero físico. */
  nodeLine: Int32Array;
  edges: readonly (readonly Edge[])[];
  stopCoords: readonly Coord[];
  stopIndex: GridIndex;
  stopById: ReadonlyMap<string, number>;
  /**
   * Cota superior de metros (en línea recta) avanzados por minuto en cualquier arista.
   * Hace admisible la heurística de A*.
   */
  maxMetersPerMinute: number;
};

export function walkEdge(to: number, straightMeters: number, options: Readonly<GraphOptions>): Edge {
  const meters = straightMeters * options.walkDetour;
  const minutes = meters / kmhToMetersPerMinute(options.walkSpeedKmh);
  return { to, kind: 'walk', minutes, cost: minutes, meters };
}

function validateOptions(o: GraphOptions): void {
  const positive: (keyof GraphOptions)[] = ['walkSpeedKmh', 'rideSpeedKmh', 'defaultHeadwayMinutes'];
  for (const k of positive) if (!(o[k] > 0)) throw new Error(`Opción ${k} debe ser > 0`);
  if (!(o.walkDetour >= 1) || !(o.rideDetour >= 1)) throw new Error('Los factores de desvío deben ser ≥ 1');
  const nonNegative: (keyof GraphOptions)[] = ['boardingPenaltyMinutes', 'minutesPerSol', 'transferRadiusMeters'];
  for (const k of nonNegative) if (!(o[k] >= 0)) throw new Error(`Opción ${k} debe ser ≥ 0`);
}

/** Construye el grafo una sola vez (al arrancar el servicio); luego se consulta muchas veces. */
export function buildGraph(network: Network, options: Partial<GraphOptions> = {}): TransitGraph {
  const opts: GraphOptions = { ...DEFAULT_GRAPH_OPTIONS, ...options };
  validateOptions(opts);

  const stopById = new Map<string, number>();
  const stopCoords: Coord[] = [];
  network.stops.forEach((stop, i) => {
    if (stopById.has(stop.id)) throw new Error(`Paradero duplicado: ${stop.id}`);
    if (!isValidCoord(stop.coord)) throw new Error(`Coordenada inválida en el paradero ${stop.id}`);
    stopById.set(stop.id, i);
    stopCoords.push(stop.coord);
  });

  const stopCount = network.stops.length;
  const lineStopCount = network.lines.reduce((sum, l) => sum + l.stopIds.length, 0);
  const nodeCount = stopCount + lineStopCount;
  const nodeStop = new Int32Array(nodeCount);
  const nodeLine = new Int32Array(nodeCount).fill(-1);
  const edges: Edge[][] = Array.from({ length: nodeCount }, () => []);
  for (let s = 0; s < stopCount; s++) nodeStop[s] = s;

  const walkMpm = kmhToMetersPerMinute(opts.walkSpeedKmh);
  const rideMpm = kmhToMetersPerMinute(opts.rideSpeedKmh);
  let maxMetersPerMinute = walkMpm;

  const lineIds = new Set<string>();
  let node = stopCount;
  network.lines.forEach((line, li) => {
    if (lineIds.has(line.id)) throw new Error(`Línea duplicada: ${line.id}`);
    lineIds.add(line.id);
    const n = line.stopIds.length;
    if (n < 2) throw new Error(`La línea ${line.id} necesita al menos 2 paraderos`);
    if (line.fare !== null && (!(line.fare >= 0) || !Number.isFinite(line.fare))) throw new Error(`Tarifa inválida en ${line.id}`);
    if (line.headwayMinutes !== undefined && !(line.headwayMinutes > 0)) {
      throw new Error(`Frecuencia inválida en ${line.id}`);
    }
    if (line.segmentMinutes && line.segmentMinutes.length !== n - 1) {
      throw new Error(`segmentMinutes de ${line.id} debe tener ${n - 1} valores`);
    }

    const wait = (line.headwayMinutes ?? opts.defaultHeadwayMinutes) / 2;
    const boardCost = wait + opts.boardingPenaltyMinutes + (line.fare ?? 0) * opts.minutesPerSol;
    const first = node;

    for (let i = 0; i < n; i++) {
      const stopId = line.stopIds[i]!;
      const s = stopById.get(stopId);
      if (s === undefined) throw new Error(`La línea ${line.id} usa el paradero desconocido ${stopId}`);
      nodeStop[node] = s;
      nodeLine[node] = li;
      // No tiene sentido subir en el último paradero ni bajar en el primero.
      if (i < n - 1) edges[s]!.push({ to: node, kind: 'board', minutes: wait, cost: boardCost, meters: 0 });
      if (i > 0) edges[node]!.push({ to: s, kind: 'alight', minutes: 0, cost: 0, meters: 0 });
      node++;
    }

    for (let i = 0; i < n - 1; i++) {
      const a = first + i;
      const straight = haversineMeters(stopCoords[nodeStop[a]!]!, stopCoords[nodeStop[a + 1]!]!);
      const meters = straight * opts.rideDetour;
      const minutes = line.segmentMinutes?.[i] ?? meters / rideMpm;
      if (!(minutes > 0)) throw new Error(`Tramo ${i} de ${line.id}: el tiempo debe ser > 0`);
      edges[a]!.push({ to: a + 1, kind: 'ride', minutes, cost: minutes, meters });
      maxMetersPerMinute = Math.max(maxMetersPerMinute, straight / minutes);
    }
  });

  const stopIndex = new GridIndex(stopCoords, Math.max(opts.transferRadiusMeters, 100));
  if (opts.transferRadiusMeters > 0) {
    for (let s = 0; s < stopCount; s++) {
      for (const near of stopIndex.within(stopCoords[s]!, opts.transferRadiusMeters)) {
        if (near.index !== s) edges[s]!.push(walkEdge(near.index, near.meters, opts));
      }
    }
  }

  return {
    network,
    options: opts,
    stopCount,
    nodeCount,
    nodeStop,
    nodeLine,
    edges,
    stopCoords,
    stopIndex,
    stopById,
    // Pequeño margen para que el redondeo no rompa la admisibilidad.
    maxMetersPerMinute: maxMetersPerMinute * (1 + 1e-9),
  };
}
