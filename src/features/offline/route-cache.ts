import { getDb } from '@/services/sqlite';
import type { Route } from '@/types/route';

/** Guarda (o actualiza) una ruta consultada. Devuelve true si quedó guardada. */
export async function cacheRoute(route: Route): Promise<boolean> {
  const db = await getDb();
  await db.runAsync(
    'INSERT OR REPLACE INTO cached_routes (place_id, data, cached_at) VALUES (?, ?, ?)',
    route.placeId,
    JSON.stringify(route),
    Date.now(),
  );
  return true;
}

/** Ruta guardada hacia un lugar, si existe (para usar sin señal). */
export async function getCachedRoute(placeId: string): Promise<Route | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ data: string }>(
    'SELECT data FROM cached_routes WHERE place_id = ?',
    placeId,
  );
  return row ? (JSON.parse(row.data) as Route) : null;
}
