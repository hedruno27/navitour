import type { Coord } from '@/types/geo';
import type { Route } from '@/types/route';

import { MOCK_ORIGIN, mockGeometry } from './mock-geometry';

// DATOS DE EJEMPLO para desarrollo, mientras no exista el servicio de rutas (Dijkstra/A* en backend).
// Las líneas, letreros y tarifas reales salen del mapeo de campo (PostgreSQL), nunca del cliente.
type MockRoute = Omit<Route, 'destinationCoord' | 'geometry'>;

const BASE: Record<string, MockRoute> = {
  'muelle-puno': {
    placeId: 'muelle-puno',
    destination: { es: 'Muelle de Puno', en: 'Puno Pier' },
    line: '15',
    vehicle: 'combi',
    sign: 'MUELLE – SALCEDO',
    fare: 1,
    walkMinutes: 3,
    totalMinutes: 14,
    stopCount: 6,
    boardStop: 'Parque Pino',
    alightStop: 'Muelle',
  },
  'kuntur-wasi': {
    placeId: 'kuntur-wasi',
    destination: { es: 'Mirador Kuntur Wasi', en: 'Kuntur Wasi Lookout' },
    line: '22',
    vehicle: 'combi',
    sign: 'CENTRO – HUAJSAPATA',
    fare: 1,
    walkMinutes: 5,
    totalMinutes: 18,
    stopCount: 7,
    boardStop: 'Parque Pino',
    alightStop: 'Huajsapata',
  },
  'terminal-terrestre': {
    placeId: 'terminal-terrestre',
    destination: { es: 'Terminal Terrestre', en: 'Bus Terminal' },
    line: '7',
    vehicle: 'micro',
    sign: 'TERMINAL – SIMÓN BOLÍVAR',
    fare: 0.8,
    walkMinutes: 2,
    totalMinutes: 9,
    stopCount: 4,
    boardStop: 'Jr. Lima',
    alightStop: 'Terminal',
  },
  'plaza-armas-puno': {
    placeId: 'plaza-armas-puno',
    destination: { es: 'Plaza de Armas', en: 'Main Square' },
    line: '3',
    vehicle: 'combi',
    sign: 'BELLAVISTA – CENTRO',
    fare: 1,
    walkMinutes: 2,
    totalMinutes: 6,
    stopCount: 3,
    boardStop: 'Av. El Sol',
    alightStop: 'Plaza de Armas',
  },
  'arco-deustua': {
    placeId: 'arco-deustua',
    destination: { es: 'Arco Deustua', en: 'Deustua Arch' },
    line: '3',
    vehicle: 'combi',
    sign: 'BELLAVISTA – CENTRO',
    fare: 1,
    walkMinutes: 4,
    totalMinutes: 8,
    stopCount: 3,
    boardStop: 'Av. El Sol',
    alightStop: 'Jr. Independencia',
  },
  'cafe-lago-sagrado': {
    placeId: 'cafe-lago-sagrado',
    destination: { es: 'Café Lago Sagrado', en: 'Café Lago Sagrado' },
    line: '3',
    vehicle: 'combi',
    sign: 'BELLAVISTA – CENTRO',
    fare: 1,
    walkMinutes: 2,
    totalMinutes: 7,
    stopCount: 3,
    boardStop: 'Av. El Sol',
    alightStop: 'Jr. Lima',
  },
  'hostal-winay-puno': {
    placeId: 'hostal-winay-puno',
    destination: { es: 'Hostal Wiñay Puno', en: 'Hostal Wiñay Puno' },
    line: '15',
    vehicle: 'combi',
    sign: 'MUELLE – SALCEDO',
    fare: 1,
    walkMinutes: 3,
    totalMinutes: 10,
    stopCount: 4,
    boardStop: 'Parque Pino',
    alightStop: 'Jr. Puno',
  },
};

const DESTINATIONS: Record<string, Coord> = {
  'muelle-puno': [-70.0166, -15.8362],
  'kuntur-wasi': [-70.0352, -15.8448],
  'terminal-terrestre': [-70.0198, -15.8456],
  'plaza-armas-puno': [-70.0287, -15.8406],
  'arco-deustua': [-70.0294, -15.8379],
  'cafe-lago-sagrado': [-70.0262, -15.8398],
  'hostal-winay-puno': [-70.0236, -15.8419],
};

export const MOCK_ROUTES: Record<string, Route> = Object.fromEntries(
  Object.entries(BASE).map(([id, r]) => [
    id,
    {
      ...r,
      destinationCoord: DESTINATIONS[id],
      geometry: mockGeometry(MOCK_ORIGIN, DESTINATIONS[id], r.stopCount),
    },
  ]),
);
