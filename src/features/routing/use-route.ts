import { useEffect, useState } from 'react';

import { cacheRoute } from '@/features/offline/route-cache';
import type { Route } from '@/types/route';

import { MOCK_ROUTES } from './mock-routes';

/**
 * Ruta hacia un lugar. Toda ruta consultada se guarda en SQLite para usarla sin internet
 * (offline parcial gratuito, PRD §5.1). `saved` indica si quedó guardada.
 * Hoy usa datos de ejemplo; cuando exista la API (src/services/api.ts), solo cambia este hook.
 */
export function useRoute(placeId: string | undefined) {
  const route: Route | null = (placeId && MOCK_ROUTES[placeId]) || null;
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSaved(false);
    if (!route) return;
    let cancelled = false;
    cacheRoute(route)
      .then((ok) => !cancelled && setSaved(ok))
      .catch(() => !cancelled && setSaved(false));
    return () => {
      cancelled = true;
    };
  }, [route]);

  return { route, saved };
}
