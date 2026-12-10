-- 002 · Recorridos importados, paraderos generados y la red para el algoritmo de rutas.

-- De dónde sale cada recorrido y por qué calles pasa (tal como se le explica a un pasajero).
ALTER TABLE route_paths
  ADD COLUMN source   TEXT,                        -- 'osm' (trazado sobre OpenStreetMap), 'gps' (campo)
  ADD COLUMN corridor TEXT,                        -- «Alto Puno - Centro - Salcedo»
  ADD COLUMN streets  TEXT;                        -- itinerario de calles, en orden

-- 'field' = verificado en campo; 'generated' = sugerido cada ~350 m sobre el recorrido,
-- hasta que el mapeo de campo (PRD §5.6) lo reemplace.
ALTER TABLE stops
  ADD COLUMN source TEXT NOT NULL DEFAULT 'field' CHECK (source IN ('field', 'generated'));

-- Metros desde el inicio del recorrido: da el tiempo entre paraderos con la velocidad de la ruta.
ALTER TABLE route_stops
  ADD COLUMN path_m INTEGER CHECK (path_m >= 0);

-- Red completa de una ciudad en el formato de backend/algorithms (Network), en un solo JSON.
-- Cada sentido de una ruta es una línea «RTU-01:ida». Solo rutas activas con paraderos.
CREATE FUNCTION transit_network(p_city TEXT) RETURNS JSON
LANGUAGE sql STABLE AS $$
  WITH lines AS (
    SELECT
      json_build_object(
        'id',             r.code || ':' || rs.direction,
        'code',           r.code,
        'sign',           r.windshield_sign,
        'vehicle',        r.vehicle,
        'fare',           r.fare_soles,
        'headwayMinutes', r.headway_min,
        'speedKmh',       r.speed_kmh,
        'stopIds',        json_agg(rs.stop_id::TEXT ORDER BY rs.seq),
        'pathMeters',     json_agg(rs.path_m ORDER BY rs.seq)
      ) AS line,
      r.code || ':' || rs.direction AS id
    FROM routes r
    JOIN route_stops rs ON rs.route_id = r.id
    WHERE r.city_id = p_city AND r.active
    GROUP BY r.id, rs.direction
  ),
  used_stops AS (
    SELECT DISTINCT s.id, s.name, s.geom
    FROM stops s
    JOIN route_stops rs ON rs.stop_id = s.id
    JOIN routes r ON r.id = rs.route_id
    WHERE r.city_id = p_city AND r.active
  )
  SELECT json_build_object(
    'city',  p_city,
    'stops', COALESCE((
      SELECT json_agg(json_build_object(
               'id',    s.id::TEXT,
               'name',  s.name,
               'coord', json_build_array(round(ST_X(s.geom::geometry)::NUMERIC, 6),
                                         round(ST_Y(s.geom::geometry)::NUMERIC, 6))
             ) ORDER BY s.id)
      FROM used_stops s), '[]'::JSON),
    'lines', COALESCE((SELECT json_agg(line ORDER BY id) FROM lines), '[]'::JSON)
  );
$$;

-- La cobertura ahora también cuenta los sentidos con recorrido.
CREATE OR REPLACE VIEW route_coverage AS
SELECT
  r.city_id,
  r.code,
  r.fare_soles IS NOT NULL                                            AS has_fare,
  EXISTS (SELECT 1 FROM route_paths p WHERE p.route_id = r.id)        AS has_path,
  (SELECT count(*) FROM route_stops s WHERE s.route_id = r.id)        AS stop_count,
  (SELECT count(*) FROM route_paths p WHERE p.route_id = r.id)        AS path_directions
FROM routes r
WHERE r.active;
