-- 001 · Esquema inicial de rutas de transporte (PostgreSQL + PostGIS).
-- Fuente de verdad de ciudades, empresas, rutas, recorridos, paraderos y tarifas.
-- Coordenadas en WGS84 (SRID 4326), el mismo sistema que usan el GPS y Mapbox.

CREATE EXTENSION IF NOT EXISTS postgis;

-- Ciudades cubiertas (Puno y Juliaca; luego Cusco, Arequipa: se agregan con seeds, sin rediseño).
CREATE TABLE cities (
  id          TEXT PRIMARY KEY,                    -- 'puno', 'juliaca'
  name        TEXT NOT NULL,
  center      GEOGRAPHY(POINT, 4326) NOT NULL
);

-- Empresas de transporte que operan las rutas.
CREATE TABLE companies (
  id          SERIAL PRIMARY KEY,
  name        TEXT NOT NULL UNIQUE
);

CREATE TYPE vehicle_type AS ENUM ('combi', 'micro', 'camioneta_rural', 'bus');

-- Ruta autorizada (una línea). Catálogo del Plan Regulador + datos de campo.
CREATE TABLE routes (
  id               SERIAL PRIMARY KEY,
  city_id          TEXT NOT NULL REFERENCES cities(id),
  code             TEXT NOT NULL,                  -- 'RTU-06A', como en el Plan Regulador
  company_id       INTEGER REFERENCES companies(id),
  origin_name      TEXT NOT NULL,                  -- paradero inicial
  destination_name TEXT NOT NULL,                  -- paradero final
  distance_km      NUMERIC(6, 2),                  -- recorrido total (ida y vuelta)
  headway_min      SMALLINT,                       -- cada cuántos minutos pasa
  speed_kmh        SMALLINT,                       -- velocidad promedio
  fleet_size       SMALLINT,                       -- unidades en la flota
  vehicle          vehicle_type NOT NULL,
  fare_soles       NUMERIC(4, 2),                  -- NULL = tarifa sin confirmar en campo
  windshield_sign  TEXT,                           -- texto del letrero del parabrisas
  source           TEXT,                           -- de dónde salió el dato
  verified_at      DATE,                           -- última verificación en campo (ciclo quincenal)
  active           BOOLEAN NOT NULL DEFAULT TRUE,
  UNIQUE (city_id, code)
);

-- Recorrido de una ruta, por sentido. Sale del tracking GPS en campo (PRD §5.6).
CREATE TYPE direction AS ENUM ('ida', 'vuelta');

CREATE TABLE route_paths (
  route_id    INTEGER NOT NULL REFERENCES routes(id) ON DELETE CASCADE,
  direction   direction NOT NULL,
  geom        GEOGRAPHY(LINESTRING, 4326) NOT NULL,
  recorded_at DATE,
  PRIMARY KEY (route_id, direction)
);

-- Paraderos (compartidos entre rutas: son los nodos del grafo para Dijkstra / A*).
CREATE TABLE stops (
  id       SERIAL PRIMARY KEY,
  city_id  TEXT NOT NULL REFERENCES cities(id),
  name     TEXT NOT NULL,
  geom     GEOGRAPHY(POINT, 4326) NOT NULL
);
CREATE INDEX stops_geom_idx ON stops USING GIST (geom);

-- Orden de los paraderos de cada ruta y sentido (las aristas del grafo).
CREATE TABLE route_stops (
  route_id   INTEGER NOT NULL,
  direction  direction NOT NULL,
  seq        SMALLINT NOT NULL,                    -- 1, 2, 3… en el sentido de la ruta
  stop_id    INTEGER NOT NULL REFERENCES stops(id),
  PRIMARY KEY (route_id, direction, seq),
  FOREIGN KEY (route_id) REFERENCES routes(id) ON DELETE CASCADE
);

CREATE INDEX route_paths_geom_idx ON route_paths USING GIST (geom);
CREATE INDEX route_stops_stop_idx ON route_stops (stop_id);

-- Vista de cobertura: qué le falta a cada ruta para poder usarse en la app.
CREATE VIEW route_coverage AS
SELECT
  r.city_id,
  r.code,
  r.fare_soles IS NOT NULL                                            AS has_fare,
  EXISTS (SELECT 1 FROM route_paths p WHERE p.route_id = r.id)        AS has_path,
  (SELECT count(*) FROM route_stops s WHERE s.route_id = r.id)        AS stop_count
FROM routes r
WHERE r.active;
