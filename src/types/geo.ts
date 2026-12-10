/** Coordenada en el orden de GeoJSON / Mapbox: [longitud, latitud]. */
export type Coord = [lng: number, lat: number];

/** Geometría de una ruta para dibujarla en el mapa. */
export type RouteGeometry = {
  /** Del usuario al paradero de subida (punteado). */
  walkToBoard: Coord[];
  /** Tramo en combi, del paradero de subida al de bajada. */
  ride: Coord[];
  /** Del paradero de bajada al destino (punteado). */
  walkToDestination: Coord[];
  /** Todos los paraderos del tramo en combi, incluyendo subida y bajada. */
  stops: Coord[];
};
