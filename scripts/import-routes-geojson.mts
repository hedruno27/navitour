// Importa los recorridos (GeoJSON, un LineString por ruta y sentido) y genera:
//   database/seeds/002_puno_recorridos.sql → recorridos + paraderos sugeridos + orden de paraderos
//   src/features/lines/data/puno-paths.json → recorridos simplificados para la app (mientras no exista la API)
//
// Solo entran las rutas del catálogo del Plan Regulador. Todos los recorridos quedan DE PRUEBA
// (route_paths.verified = false) y nunca pisan uno ya verificado en campo.
//
// El GeoJSON no trae paraderos (en Puno la combi para casi en cualquier esquina). Se sugiere uno
// cada STOP_SPACING_M metros sobre cada recorrido; si ya hay un paradero a menos de MERGE_RADIUS_M
// (de otra ruta o del otro sentido) se reutiliza, así las rutas comparten paraderos y se puede
// transbordar. Los paraderos quedan marcados como 'generated' hasta que el mapeo de campo los valide.
// Los paraderos con nombre (paraderos_puno.geojson) tienen prioridad: si un recorrido pasa a menos de
// NAMED_SNAP_M metros, la ruta para ahí (source 'field').
//
// Uso (desde la raíz, después de db:seed:build):  npm run db:paths:build
// Requiere los códigos del catálogo (src/features/lines/data/puno-lines.json).

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

const GEOJSON_PATH = 'database/seeds/data/puno_rutas_rtu_osm.geojson';
const CATALOG_PATH = 'src/features/lines/data/puno-lines.json';
const NAMED_PATH = 'database/seeds/data/paraderos_puno.geojson';
const SQL_PATH = 'database/seeds/002_puno_recorridos.sql';
const APP_JSON_PATH = 'src/features/lines/data/puno-paths.json';
/** Tolerancia de simplificación para la app (metros): suficiente para dibujar, mucho más liviano. */
const APP_SIMPLIFY_M = 6;
const CITY = 'puno';
const SOURCE = 'osm';
const STOP_SPACING_M = 350;
const MERGE_RADIUS_M = 60;
const NAMED_SNAP_M = 200;
/** Recorte generoso alrededor de Puno: descarta coordenadas fuera de la ciudad (lat/lng invertidos, etc.). */
const BBOX = { west: -70.2, south: -16.05, east: -69.85, north: -15.65 };

type Coord = [number, number];
type Feature = {
  type: 'Feature';
  properties: { route_code?: string; direction?: string; corridor?: string; streets?: string };
  geometry: { type: string; coordinates: unknown };
};

const errors: string[] = [];
const warnings: string[] = [];

function haversine(a: Coord, b: Coord): number {
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b[1] - a[1]);
  const dLng = rad(b[0] - a[0]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[1])) * Math.cos(rad(b[1])) * Math.sin(dLng / 2) ** 2;
  return 2 * 6_371_008.8 * Math.asin(Math.min(1, Math.sqrt(h)));
}

const sql = (v: string | number | null | undefined): string =>
  v === null || v === undefined ? 'NULL' : typeof v === 'number' ? String(v) : `'${v.replace(/'/g, "''")}'`;

const round6 = (n: number) => Math.round(n * 1e6) / 1e6;

// --- Leer y validar ---------------------------------------------------------
const catalog = new Set<string>(
  (JSON.parse(readFileSync(CATALOG_PATH, 'utf8')) as { lines: { code: string }[] }).lines.map((l) => l.code),
);
const collection = JSON.parse(readFileSync(GEOJSON_PATH, 'utf8')) as { features?: Feature[] };
if (!Array.isArray(collection.features)) {
  console.error(`${GEOJSON_PATH} no es un FeatureCollection`);
  process.exit(1);
}

type Path = { code: string; direction: 'ida' | 'vuelta'; corridor?: string; streets?: string; coords: Coord[] };
const paths: Path[] = [];
const notInCatalog = new Set<string>();
const seenPaths = new Set<string>();

collection.features.forEach((f, i) => {
  const p = f.properties ?? {};
  const where = `feature ${i} (${p.route_code ?? '¿sin código?'} ${p.direction ?? ''})`;
  const code = (p.route_code ?? '').trim();
  const direction = (p.direction ?? '').trim().toLowerCase();
  if (!/^RTU-\d+[A-Z]?$/.test(code)) return void errors.push(`${where}: route_code inválido`);
  if (direction !== 'ida' && direction !== 'vuelta') return void errors.push(`${where}: direction debe ser ida o vuelta`);
  if (f.geometry?.type !== 'LineString' || !Array.isArray(f.geometry.coordinates)) {
    return void errors.push(`${where}: la geometría debe ser LineString`);
  }
  const key = `${code}:${direction}`;
  if (seenPaths.has(key)) return void errors.push(`${where}: recorrido repetido`);
  seenPaths.add(key);

  const coords: Coord[] = [];
  for (const c of f.geometry.coordinates as unknown[]) {
    const [lng, lat] = Array.isArray(c) ? (c as number[]) : [];
    if (!Number.isFinite(lng) || !Number.isFinite(lat)) return void errors.push(`${where}: coordenada inválida`);
    if (lng! < BBOX.west || lng! > BBOX.east || lat! < BBOX.south || lat! > BBOX.north) {
      return void errors.push(`${where}: coordenada fuera de Puno (${lng}, ${lat})`);
    }
    const point: Coord = [round6(lng!), round6(lat!)];
    const last = coords.at(-1);
    if (!last || last[0] !== point[0] || last[1] !== point[1]) coords.push(point); // vértices repetidos
  }
  if (coords.length < 2) return void errors.push(`${where}: necesita al menos 2 puntos distintos`);

  if (!catalog.has(code)) {
    notInCatalog.add(code);
    return;
  }
  paths.push({ code, direction, corridor: p.corridor?.trim(), streets: p.streets?.trim(), coords });
});

if (errors.length) {
  console.error(`El GeoJSON tiene ${errors.length} problema(s):\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
if (notInCatalog.size) {
  warnings.push(
    `${notInCatalog.size} código(s) del GeoJSON no están en el catálogo del Plan Regulador y se omiten: ${[...notInCatalog].sort().join(', ')}`,
  );
}
const withoutPath = [...catalog].filter((c) => !paths.some((p) => p.code === c));
if (withoutPath.length) warnings.push(`${withoutPath.length} ruta(s) del catálogo siguen sin recorrido: ${withoutPath.sort().join(', ')}`);

// --- Paraderos sugeridos -----------------------------------------------------
type GenStop = { k: number; coord: Coord; name: string | null; source: 'generated' | 'field' };
const stops: GenStop[] = [];
const grid = new Map<string, GenStop[]>();
const CELL_DEG = 0.001; // ~110 m, mayor que MERGE_RADIUS_M
const cellKey = (c: Coord, dx = 0, dy = 0) =>
  `${Math.floor(c[0] / CELL_DEG) + dx}:${Math.floor(c[1] / CELL_DEG) + dy}`;

function nearestStop(c: Coord): GenStop | null {
  let best: GenStop | null = null;
  let bestD = MERGE_RADIUS_M;
  for (let dx = -1; dx <= 1; dx++) {
    for (let dy = -1; dy <= 1; dy++) {
      for (const s of grid.get(cellKey(c, dx, dy)) ?? []) {
        const d = haversine(c, s.coord);
        if (d <= bestD) {
          best = s;
          bestD = d;
        }
      }
    }
  }
  return best;
}

function addStop(c: Coord, name: string | null = null): GenStop {
  const s: GenStop = { k: stops.length + 1, coord: c, name, source: name ? 'field' : 'generated' };
  stops.push(s);
  const key = cellKey(c);
  const bucket = grid.get(key);
  if (bucket) bucket.push(s);
  else grid.set(key, [s]);
  return s;
}

/** Puntos cada `spacing` metros sobre la línea (incluye inicio y fin), con su distancia desde el inicio. */
function sample(coords: Coord[], spacing: number): { coord: Coord; at: number }[] {
  const cum = [0];
  for (let i = 1; i < coords.length; i++) cum.push(cum[i - 1]! + haversine(coords[i - 1]!, coords[i]!));
  const total = cum.at(-1)!;
  const marks: number[] = [];
  for (let d = 0; d < total - spacing / 2; d += spacing) marks.push(d);
  marks.push(total);
  let seg = 0;
  return marks.map((at) => {
    while (seg < coords.length - 2 && cum[seg + 1]! < at) seg++;
    const len = cum[seg + 1]! - cum[seg]!;
    const t = len > 0 ? (at - cum[seg]!) / len : 0;
    const a = coords[seg]!;
    const b = coords[seg + 1]!;
    return { coord: [round6(a[0] + (b[0] - a[0]) * t), round6(a[1] + (b[1] - a[1]) * t)] as Coord, at };
  });
}

// --- Paraderos con nombre ----------------------------------------------------
const named: GenStop[] = [];
{
  const fc = JSON.parse(readFileSync(NAMED_PATH, 'utf8')) as { features?: Feature[] };
  const names = new Set<string>();
  (fc.features ?? []).forEach((f, i) => {
    const props = f.properties as { name?: string };
    const name = props?.name?.trim();
    const [lng, lat] = (f.geometry?.type === 'Point' ? f.geometry.coordinates : []) as number[];
    if (!name) return void errors.push(`${NAMED_PATH} feature ${i}: falta «name»`);
    if (names.has(name)) return void errors.push(`${NAMED_PATH}: nombre repetido «${name}»`);
    if (!Number.isFinite(lng) || !Number.isFinite(lat) || lng! < BBOX.west || lng! > BBOX.east || lat! < BBOX.south || lat! > BBOX.north) {
      return void errors.push(`${NAMED_PATH} «${name}»: debe ser un Point dentro de Puno`);
    }
    names.add(name);
    named.push(addStop([round6(lng!), round6(lat!)], name));
  });
  if (errors.length) {
    console.error(`Problemas en los paraderos:\n- ${errors.join('\n- ')}`);
    process.exit(1);
  }
}

/** Punto del recorrido más cercano a `p`: distancia al recorrido y metros desde el inicio. */
function project(coords: Coord[], p: Coord): { meters: number; at: number; coord: Coord } {
  const kx = 111_320 * Math.cos((p[1] * Math.PI) / 180);
  const ky = 110_574;
  let best = { meters: Infinity, at: 0, coord: coords[0]! };
  let walked = 0;
  for (let i = 0; i < coords.length - 1; i++) {
    const a = coords[i]!;
    const b = coords[i + 1]!;
    const ax = (a[0] - p[0]) * kx, ay = (a[1] - p[1]) * ky;
    const bx = (b[0] - p[0]) * kx, by = (b[1] - p[1]) * ky;
    const dx = bx - ax, dy = by - ay;
    const len2 = dx * dx + dy * dy;
    const t = len2 > 0 ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / len2)) : 0;
    const meters = Math.hypot(ax + t * dx, ay + t * dy);
    const segLen = haversine(a, b);
    if (meters < best.meters) {
      best = { meters, at: walked + t * segLen, coord: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t] };
    }
    walked += segLen;
  }
  return best;
}

type RouteStop = { code: string; direction: string; seq: number; k: number; pathM: number };
const routeStops: RouteStop[] = [];
let reused = 0;
const namedUsed = new Set<number>();

for (const path of [...paths].sort((a, b) => `${a.code}:${a.direction}`.localeCompare(`${b.code}:${b.direction}`))) {
  let prev: GenStop | null = null;
  let seq = 0;
  let lastM = -1;
  // Paraderos con nombre cerca del recorrido; los sugeridos se apartan para no quedar pegados a ellos.
  const anchors = named
    .map((stop) => ({ stop, ...project(path.coords, stop.coord) }))
    .filter((a) => a.meters <= NAMED_SNAP_M);
  for (const a of anchors) namedUsed.add(a.stop.k);
  const entries = [
    ...anchors.map((a) => ({ coord: a.coord, at: a.at, stop: a.stop as GenStop | null })),
    ...sample(path.coords, STOP_SPACING_M)
      .filter((s) => anchors.every((a) => Math.abs(a.at - s.at) > NAMED_SNAP_M))
      .map((s) => ({ ...s, stop: null as GenStop | null })),
  ].sort((x, y) => x.at - y.at);

  for (const { coord, at, stop: anchor } of entries) {
    const pathM = Math.round(at);
    if (pathM <= lastM) continue;
    const near = anchor ?? nearestStop(coord);
    let stop: GenStop;
    if (anchor && anchor !== prev) {
      stop = anchor;
    } else if (near && near !== prev) {
      stop = near;
      reused++;
    } else {
      stop = addStop(coord);
    }
    routeStops.push({ code: path.code, direction: path.direction, seq: ++seq, k: stop.k, pathM });
    prev = stop;
    lastM = pathM;
  }
}

// --- SQL (idempotente: reemplaza los recorridos y paraderos generados) -------
const codes = [...new Set(paths.map((p) => p.code))].sort();
const inCodes = codes.map(sql).join(', ');
const stopName = (s: GenStop) => s.name ?? `Paradero sugerido ${String(s.k).padStart(4, '0')}`;
const unusedNamed = named.filter((s) => !namedUsed.has(s.k));
if (unusedNamed.length) {
  warnings.push(`${unusedNamed.length} paradero(s) con nombre a más de ${NAMED_SNAP_M} m de todo recorrido: ${unusedNamed.map((s) => s.name).join('; ')}`);
}

const out: string[] = [
  `-- GENERADO por scripts/import-routes-geojson.mts desde ${GEOJSON_PATH}. No editar a mano.`,
  `-- ${paths.length} recorridos (${codes.length} rutas) · ${named.length} paraderos con nombre (${NAMED_PATH})`,
  `-- + ${stops.length - named.length} paraderos sugeridos cada ~${STOP_SPACING_M} m`,
  `-- (reutilizados a menos de ${MERGE_RADIUS_M} m: ${reused}).`,
  'BEGIN;',
  '',
  `DELETE FROM route_stops WHERE route_id IN (SELECT id FROM routes WHERE city_id = ${sql(CITY)} AND code IN (${inCodes}));`,
  `DELETE FROM stops s WHERE s.city_id = ${sql(CITY)} AND s.source = 'generated'`,
  '  AND NOT EXISTS (SELECT 1 FROM route_stops rs WHERE rs.stop_id = s.id);',
  '',
  'INSERT INTO route_paths (route_id, direction, geom, source, corridor, streets, recorded_at)',
  'SELECT r.id, v.direction::direction, ST_GeomFromGeoJSON(v.geojson)::geography, v.source, v.corridor, v.streets, NULL',
  `FROM routes r JOIN (VALUES`,
  paths
    .map(
      (p) =>
        `  (${sql(p.code)}, ${sql(p.direction)}, ${sql(JSON.stringify({ type: 'LineString', coordinates: p.coords }))}, ${sql(SOURCE)}, ${sql(p.corridor)}, ${sql(p.streets)})`,
    )
    .join(',\n'),
  `) AS v(code, direction, geojson, source, corridor, streets) ON r.code = v.code AND r.city_id = ${sql(CITY)}`,
  'ON CONFLICT (route_id, direction) DO UPDATE SET',
  '  geom = EXCLUDED.geom, source = EXCLUDED.source, corridor = EXCLUDED.corridor, streets = EXCLUDED.streets',
  '  WHERE NOT route_paths.verified; -- un recorrido verificado en campo no se reemplaza',
  '',
  'CREATE TEMP TABLE gen_stops (k INTEGER PRIMARY KEY, name TEXT NOT NULL, source TEXT NOT NULL, lng FLOAT8, lat FLOAT8, id INTEGER) ON COMMIT DROP;',
  'INSERT INTO gen_stops (k, name, source, lng, lat) VALUES',
  stops.map((s) => `  (${s.k}, ${sql(stopName(s))}, ${sql(s.source)}, ${s.coord[0]}, ${s.coord[1]})`).join(',\n') + ';',
  '',
  'INSERT INTO stops (city_id, name, geom, source)',
  `SELECT ${sql(CITY)}, g.name, ST_MakePoint(g.lng, g.lat)::geography, g.source FROM gen_stops g`,
  `WHERE NOT EXISTS (SELECT 1 FROM stops s WHERE s.city_id = ${sql(CITY)} AND s.source = g.source AND s.name = g.name)`,
  'ORDER BY g.k;',
  `UPDATE stops s SET geom = ST_MakePoint(g.lng, g.lat)::geography FROM gen_stops g`,
  `  WHERE s.city_id = ${sql(CITY)} AND s.source = g.source AND s.name = g.name;`,
  `UPDATE gen_stops g SET id = s.id FROM stops s WHERE s.city_id = ${sql(CITY)} AND s.source = g.source AND s.name = g.name;`,
  '',
  'INSERT INTO route_stops (route_id, direction, seq, stop_id, path_m)',
  'SELECT r.id, v.direction::direction, v.seq, g.id, v.path_m',
  'FROM (VALUES',
  routeStops.map((rs) => `  (${sql(rs.code)}, ${sql(rs.direction)}, ${rs.seq}, ${rs.k}, ${rs.pathM})`).join(',\n'),
  `) AS v(code, direction, seq, k, path_m)`,
  `JOIN routes r ON r.code = v.code AND r.city_id = ${sql(CITY)}`,
  'JOIN gen_stops g ON g.k = v.k;',
  '',
  `DELETE FROM stops s WHERE s.city_id = ${sql(CITY)} AND s.source = 'generated'`,
  '  AND NOT EXISTS (SELECT 1 FROM route_stops rs WHERE rs.stop_id = s.id);',
  '',
  'COMMIT;',
  '',
];
mkdirSync(dirname(SQL_PATH), { recursive: true });
writeFileSync(SQL_PATH, out.join('\n'));

// --- JSON para la app ---------------------------------------------------------
/** Douglas-Peucker en metros (proyección local). */
function simplify(coords: Coord[], tolerance: number): Coord[] {
  if (coords.length <= 2) return coords;
  const kx = 111_320 * Math.cos((coords[0]![1] * Math.PI) / 180);
  const ky = 110_574;
  const keep = new Uint8Array(coords.length);
  keep[0] = keep[coords.length - 1] = 1;
  const stack: [number, number][] = [[0, coords.length - 1]];
  while (stack.length) {
    const [i, j] = stack.pop()!;
    const ax = coords[i]![0] * kx, ay = coords[i]![1] * ky;
    const dx = coords[j]![0] * kx - ax, dy = coords[j]![1] * ky - ay;
    const len = Math.hypot(dx, dy);
    let worst = -1;
    let worstD = tolerance;
    for (let k = i + 1; k < j; k++) {
      const px = coords[k]![0] * kx - ax, py = coords[k]![1] * ky - ay;
      const d = len > 0 ? Math.abs(dx * py - dy * px) / len : Math.hypot(px, py);
      if (d > worstD) { worst = k; worstD = d; }
    }
    if (worst >= 0) {
      keep[worst] = 1;
      stack.push([i, worst], [worst, j]);
    }
  }
  return coords.filter((_, k) => keep[k]).map(([lng, lat]) => [Math.round(lng * 1e5) / 1e5, Math.round(lat * 1e5) / 1e5]);
}

const stopByK = new Map(stops.map((st) => [st.k, st]));
const appLines: Record<string, { status: 'test'; corridor?: string; streets?: string; directions: Record<string, { path: Coord[]; mainStops: { name: string; coord: Coord }[] }> }> = {};
for (const path of [...paths].sort((a, b) => a.code.localeCompare(b.code))) {
  const entry = (appLines[path.code] ??= { status: 'test', directions: {} });
  if (path.direction === 'ida') {
    entry.corridor = path.corridor;
    entry.streets = path.streets;
  }
  const mainStops = routeStops
    .filter((rs) => rs.code === path.code && rs.direction === path.direction)
    .map((rs) => stopByK.get(rs.k)!)
    .filter((st) => st.name !== null)
    .map((st) => ({ name: st.name!, coord: st.coord }));
  entry.directions[path.direction] = { path: simplify(path.coords, APP_SIMPLIFY_M), mainStops };
}
mkdirSync(dirname(APP_JSON_PATH), { recursive: true });
writeFileSync(
  APP_JSON_PATH,
  JSON.stringify({ city: CITY, source: GEOJSON_PATH, status: 'test', lines: appLines }) + '\n',
);
const appPoints = Object.values(appLines).flatMap((l) => Object.values(l.directions)).reduce((n, d) => n + d.path.length, 0);

console.log(`✔ ${paths.length} recorridos de ${codes.length} rutas (DE PRUEBA)`);
console.log(`  ${named.length} paraderos con nombre (${namedUsed.size} sobre algún recorrido)`);
console.log(`  ${stops.length - named.length} paraderos sugeridos · ${routeStops.length} paradas en total (${reused} compartidas)`);
for (const w of warnings) console.log(`  ⚠ ${w}`);
console.log(`  → ${SQL_PATH}`);
console.log(`  → ${APP_JSON_PATH} (${appPoints} puntos, simplificado a ${APP_SIMPLIFY_M} m)`);
