-- 003 · Recorridos «de prueba» frente a verificados.
-- Un recorrido trazado a partir de una lista de calles (OSM) puede no coincidir con la ruta real:
-- queda como DE PRUEBA (verified = false) hasta que el mapeo de campo (PRD §5.6) lo confirme.
-- La app lo muestra con la insignia «De prueba».

ALTER TABLE route_paths
  ADD COLUMN verified BOOLEAN NOT NULL DEFAULT FALSE;

-- La red para el algoritmo ahora dice, por sentido, si el recorrido está verificado.
CREATE OR REPLACE FUNCTION transit_network(p_city TEXT) RETURNS JSON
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
        'verified',       COALESCE(p.verified, FALSE),
        'stopIds',        json_agg(rs.stop_id::TEXT ORDER BY rs.seq),
        'pathMeters',     json_agg(rs.path_m ORDER BY rs.seq)
      ) AS line,
      r.code || ':' || rs.direction AS id
    FROM routes r
    JOIN route_stops rs ON rs.route_id = r.id
    LEFT JOIN route_paths p ON p.route_id = r.id AND p.direction = rs.direction
    WHERE r.city_id = p_city AND r.active
    GROUP BY r.id, rs.direction, p.verified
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

-- Cobertura: cuántos sentidos tienen recorrido verificado.
CREATE OR REPLACE VIEW route_coverage AS
SELECT
  r.city_id,
  r.code,
  r.fare_soles IS NOT NULL                                                    AS has_fare,
  EXISTS (SELECT 1 FROM route_paths p WHERE p.route_id = r.id)                AS has_path,
  (SELECT count(*) FROM route_stops s WHERE s.route_id = r.id)                AS stop_count,
  (SELECT count(*) FROM route_paths p WHERE p.route_id = r.id)                AS path_directions,
  (SELECT count(*) FROM route_paths p WHERE p.route_id = r.id AND p.verified) AS verified_directions
FROM routes r
WHERE r.active;
