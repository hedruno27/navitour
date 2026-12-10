import { useMemo } from 'react';

import { normalize } from '@/features/places/search';
import type { Vehicle } from '@/types/route';
import type { LinePaths, PathStatus, TransitLine } from '@/types/line';

// PROVISIONAL: copia del catálogo de rutas generada por `npm run db:seed:build` desde
// database/seeds (la fuente de verdad es PostgreSQL). No se edita a mano: cuando exista
// la API (src/services/api.ts), este archivo se reemplaza por la consulta al backend.
import data from './data/puno-lines.json';
// Recorridos (también provisional): `npm run db:paths:build`. Hoy son todos DE PRUEBA.
import pathsData from './data/puno-paths.json';

const LINES = data.lines as TransitLine[];
const PATHS = pathsData.lines as unknown as Record<string, LinePaths>;

/** Recorrido de la ruta en el mapa, si existe. */
export function getLinePaths(code: string): LinePaths | null {
  return PATHS[code] ?? null;
}

export function linePathStatus(code: string): PathStatus {
  return PATHS[code]?.status ?? 'none';
}

/** Número visible en la insignia: «RTU-06A» → «06A». */
export function lineNumber(code: string): string {
  return code.replace(/^RTU-/, '');
}

/** Tipo de vehículo para la interfaz. La «camioneta rural» es lo que en Puno se llama combi. */
export function lineVehicle(line: TransitLine): Vehicle {
  return line.vehicle === 'micro' || line.vehicle === 'bus' ? 'micro' : 'combi';
}

/** Busca por código (06A, rtu-06a), empresa o barrio de inicio/fin, sin importar tildes. */
export function searchLines(lines: TransitLine[], query: string): TransitLine[] {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  if (terms.length === 0) return lines;
  return lines.filter((l) => {
    const haystack = normalize(`${l.code} ${lineNumber(l.code)} ${l.company} ${l.origin} ${l.destination}`);
    return terms.every((t) => haystack.includes(t));
  });
}

export function useLines(query = '') {
  const results = useMemo(() => searchLines(LINES, query), [query]);
  return { city: data.city, total: LINES.length, results };
}

export function getLine(code: string | undefined): TransitLine | null {
  return LINES.find((l) => l.code === code) ?? null;
}
