import type { Coord } from './geo';

/** Ruta autorizada de transporte (una línea), tal como está en la base de datos de rutas. */
export type TransitLine = {
  /** Código oficial del Plan Regulador: «RTU-06A». */
  code: string;
  company: string;
  /** Paradero inicial y final. */
  origin: string;
  destination: string;
  distanceKm: number | null;
  /** Cada cuántos minutos pasa una unidad. */
  headwayMin: number | null;
  speedKmh: number | null;
  fleetSize: number | null;
  vehicle: 'combi' | 'micro' | 'camioneta_rural' | 'bus';
  /** null = tarifa aún no confirmada en campo. */
  fareSoles: number | null;
  /** Si ya tenemos el recorrido mapeado (GPS de campo). */
  hasPath: boolean;
  source: string;
};

/** Estado del recorrido en el mapa: sin recorrido, de prueba (trazado sin verificar) o verificado en campo. */
export type PathStatus = 'none' | 'test' | 'verified';

export type LineDirection = 'ida' | 'vuelta';

/** Recorrido de una ruta en un sentido, con sus paraderos principales. */
export type LineDirectionPath = {
  path: Coord[];
  mainStops: { name: string; coord: Coord }[];
};

export type LinePaths = {
  status: Exclude<PathStatus, 'none'>;
  /** Corredor resumido: «Alto Puno - Centro - Salcedo». */
  corridor?: string;
  /** Itinerario de calles (sentido ida). */
  streets?: string;
  directions: Partial<Record<LineDirection, LineDirectionPath>>;
};
