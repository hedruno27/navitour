/** Coordenada en el orden de GeoJSON / Mapbox: [longitud, latitud]. */
export type Coord = readonly [lng: number, lat: number];

const EARTH_RADIUS_M = 6_371_008.8;

const toRad = (deg: number): number => (deg * Math.PI) / 180;

/** Distancia en línea recta (gran círculo) entre dos coordenadas, en metros. */
export function haversineMeters(a: Coord, b: Coord): number {
  const dLat = toRad(b[1] - a[1]);
  const dLng = toRad(b[0] - a[0]);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a[1])) * Math.cos(toRad(b[1])) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** km/h → metros por minuto. */
export function kmhToMetersPerMinute(kmh: number): number {
  return (kmh * 1000) / 60;
}

export function isValidCoord(c: Coord): boolean {
  return (
    Number.isFinite(c[0]) && Number.isFinite(c[1]) && Math.abs(c[0]) <= 180 && Math.abs(c[1]) <= 90
  );
}
