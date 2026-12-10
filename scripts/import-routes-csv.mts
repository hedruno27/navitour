// Importa el catálogo de rutas del Plan Regulador (CSV) + tarifas (tarifas_puno.csv) y genera:
//   1. database/seeds/001_puno_plan_regulador.sql  → carga idempotente en PostgreSQL
//   2. src/features/lines/data/puno-lines.json      → copia para la app mientras no exista la API
//
// Uso (desde la raíz):  npm run db:seed:build
// Node 24 ejecuta TypeScript directamente (type stripping), sin dependencias extra.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

const CSV_PATH = 'database/seeds/data/rutas_puno_plan_regulador.csv';
const FARES_PATH = 'database/seeds/data/tarifas_puno.csv';
const SQL_PATH = 'database/seeds/001_puno_plan_regulador.sql';
const JSON_PATH = 'src/features/lines/data/puno-lines.json';
const CITY = { id: 'puno', name: 'Puno', lng: -70.0287, lat: -15.8406 };

const REQUIRED = [
  'codigo', 'empresa', 'distrito_inicial', 'distrito_final', 'distancia_km_total',
  'intervalo_min', 'velocidad_kmh', 'flota_total', 'tipo_unidad', 'tarifa_soles',
  'coordenadas_disponibles', 'fuente',
] as const;
type Column = (typeof REQUIRED)[number];
type Row = Record<Column, string>;

const VEHICLES: Record<string, 'combi' | 'micro' | 'camioneta_rural' | 'bus'> = {
  'camioneta rural': 'camioneta_rural',
  combi: 'combi',
  microbus: 'micro',
  micro: 'micro',
  bus: 'bus',
};

/** CSV según RFC 4180 (comillas dobles, comas y saltos de línea dentro de comillas). */
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let field = '';
  let row: string[] = [];
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); field = '';
      if (row.some((f) => f.trim() !== '')) rows.push(row);
      row = [];
    } else field += c;
  }
  row.push(field);
  if (row.some((f) => f.trim() !== '')) rows.push(row);
  return rows;
}

const errors: string[] = [];

function num(row: Row, col: Column, opts: { int?: boolean; optional?: boolean } = {}): number | null {
  const raw = row[col].trim();
  if (raw === '') {
    if (!opts.optional) errors.push(`${row.codigo}: «${col}» vacío`);
    return null;
  }
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 0 || (opts.int && !Number.isInteger(n))) {
    errors.push(`${row.codigo}: «${col}» no es un número válido («${raw}»)`);
    return null;
  }
  return n;
}

const sql = (v: string | number | null): string =>
  v === null ? 'NULL' : typeof v === 'number' ? String(v) : `'${v.replace(/'/g, "''")}'`;

// --- Leer y validar ---------------------------------------------------------
const [header, ...body] = parseCsv(readFileSync(CSV_PATH, 'utf8').replace(/^﻿/, ''));
const missing = REQUIRED.filter((c) => !header.includes(c));
if (missing.length) {
  console.error(`Faltan columnas en ${CSV_PATH}: ${missing.join(', ')}`);
  process.exit(1);
}

const seen = new Set<string>();
const lines = body.map((cells) => {
  const row = Object.fromEntries(header.map((h, i) => [h, (cells[i] ?? '').trim()])) as Row;
  if (!/^RTU-\d+[A-Z]?$/.test(row.codigo)) errors.push(`código con formato inesperado: «${row.codigo}»`);
  if (seen.has(row.codigo)) errors.push(`${row.codigo}: código repetido`);
  seen.add(row.codigo);
  const vehicle = VEHICLES[row.tipo_unidad.toLowerCase()];
  if (!vehicle) errors.push(`${row.codigo}: tipo de unidad desconocido «${row.tipo_unidad}»`);
  return {
    code: row.codigo,
    company: row.empresa,
    origin: row.distrito_inicial,
    destination: row.distrito_final,
    distanceKm: num(row, 'distancia_km_total'),
    headwayMin: num(row, 'intervalo_min', { int: true }),
    speedKmh: num(row, 'velocidad_kmh', { int: true }),
    fleetSize: num(row, 'flota_total', { int: true }),
    vehicle: vehicle ?? 'combi',
    fareSoles: num(row, 'tarifa_soles', { optional: true }),
    hasPath: row.coordenadas_disponibles.toLowerCase() === 'si' || row.coordenadas_disponibles.toLowerCase() === 'sí',
    // Una fila no indica fuente; todo el archivo viene del Plan Regulador.
    source: row.fuente || 'Plan Regulador de Rutas - Municipalidad Provincial de Puno',
  };
});

// --- Tarifas confirmadas por el equipo (pisan el vacío del Plan Regulador) ---
// Fila «*» = tarifa general; filas con código = excepciones. Una tarifa del CSV principal tiene prioridad.
const [fareHeader, ...fareRows] = parseCsv(readFileSync(FARES_PATH, 'utf8').replace(/^﻿/, ''));
const fareCol = (name: string) => fareHeader.indexOf(name);
if (fareCol('codigo') < 0 || fareCol('tarifa_soles') < 0) {
  errors.push(`${FARES_PATH}: necesita las columnas «codigo» y «tarifa_soles»`);
}
const fares = new Map<string, number>();
for (const cells of fareRows) {
  const code = (cells[fareCol('codigo')] ?? '').trim();
  const fare = Number((cells[fareCol('tarifa_soles')] ?? '').trim());
  if (!Number.isFinite(fare) || fare <= 0) errors.push(`${FARES_PATH}: tarifa inválida para «${code}»`);
  else if (code !== '*' && !seen.has(code)) errors.push(`${FARES_PATH}: la ruta «${code}» no está en el catálogo`);
  else fares.set(code, fare);
}
for (const line of lines) line.fareSoles ??= fares.get(line.code) ?? fares.get('*') ?? null;

if (errors.length) {
  console.error(`El CSV tiene ${errors.length} problema(s):\n- ${errors.join('\n- ')}`);
  process.exit(1);
}

// --- SQL (idempotente: se puede volver a correr cuando cambie el CSV) -------
const companies = [...new Set(lines.map((l) => l.company))].sort();
const out: string[] = [
  `-- GENERADO por scripts/import-routes-csv.mts desde ${CSV_PATH}. No editar a mano.`,
  `-- ${lines.length} rutas · ${companies.length} empresas.`,
  'BEGIN;',
  '',
  `INSERT INTO cities (id, name, center) VALUES (${sql(CITY.id)}, ${sql(CITY.name)}, ST_MakePoint(${CITY.lng}, ${CITY.lat})::geography)`,
  '  ON CONFLICT (id) DO NOTHING;',
  '',
  'INSERT INTO companies (name) VALUES',
  companies.map((c) => `  (${sql(c)})`).join(',\n'),
  '  ON CONFLICT (name) DO NOTHING;',
  '',
  'INSERT INTO routes (city_id, code, company_id, origin_name, destination_name, distance_km, headway_min, speed_kmh, fleet_size, vehicle, fare_soles, source) VALUES',
  lines
    .map(
      (l) =>
        `  (${sql(CITY.id)}, ${sql(l.code)}, (SELECT id FROM companies WHERE name = ${sql(l.company)}), ${sql(l.origin)}, ${sql(l.destination)}, ${sql(l.distanceKm)}, ${sql(l.headwayMin)}, ${sql(l.speedKmh)}, ${sql(l.fleetSize)}, ${sql(l.vehicle)}, ${sql(l.fareSoles)}, ${sql(l.source)})`,
    )
    .join(',\n'),
  'ON CONFLICT (city_id, code) DO UPDATE SET',
  '  company_id = EXCLUDED.company_id, origin_name = EXCLUDED.origin_name,',
  '  destination_name = EXCLUDED.destination_name, distance_km = EXCLUDED.distance_km,',
  '  headway_min = EXCLUDED.headway_min, speed_kmh = EXCLUDED.speed_kmh,',
  '  fleet_size = EXCLUDED.fleet_size, vehicle = EXCLUDED.vehicle,',
  '  fare_soles = COALESCE(EXCLUDED.fare_soles, routes.fare_soles), source = EXCLUDED.source;',
  '',
  'COMMIT;',
  '',
];
mkdirSync(dirname(SQL_PATH), { recursive: true });
writeFileSync(SQL_PATH, out.join('\n'));

// --- JSON para la app -------------------------------------------------------
mkdirSync(dirname(JSON_PATH), { recursive: true });
writeFileSync(JSON_PATH, JSON.stringify({ city: CITY.id, source: CSV_PATH, lines }, null, 2) + '\n');

const withFare = lines.filter((l) => l.fareSoles !== null).length;
const withPath = lines.filter((l) => l.hasPath).length;
console.log(`✔ ${lines.length} rutas, ${companies.length} empresas`);
console.log(`  con tarifa: ${withFare}/${lines.length} · con recorrido: ${withPath}/${lines.length}`);
console.log(`  → ${SQL_PATH}\n  → ${JSON_PATH}`);
